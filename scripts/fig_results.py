"""논문 결과 그림 3종 (그림 3∼5).

그림 3 (RQ1): 데이터셋별 CART Macro-F1 vs LLDT − CART 차이 (탐색 조건, 이진/다중 클래스 구분)\n그림 4·5는 최종 논문에서 뺐지만 참고용으로 계속 만든다.
그림 4 (RQ2): 17개 모델의 잎 수 비 (CART 대비 중앙값) vs Macro-F1 차이
그림 5 (RQ3): 절제 비교의 평균 차이와 데이터셋 bootstrap 95% 신뢰구간 (독립 26종)

사용: python scripts/fig_results.py <DB 폴더> [출력 폴더]
DB 폴더에는 exp_all_search_ind_a∼f.sqlite, exp_all_fixed_ind.sqlite(또는 fixed_ind.sqlite)가 있어야 한다.
"""
import glob
import os
import sqlite3
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy.stats import wilcoxon

DB_DIR = sys.argv[1] if len(sys.argv) > 1 else "results"
OUT = sys.argv[2] if len(sys.argv) > 2 else "docs/analysis/figures"
os.makedirs(OUT, exist_ok=True)

plt.rcParams.update({
    "font.family": ["Apple SD Gothic Neo", "NanumGothic", "Malgun Gothic", "DejaVu Sans"],
    "axes.unicode_minus": True, "font.size": 8, "axes.titlesize": 8,
    "axes.labelsize": 7.5, "xtick.labelsize": 7, "ytick.labelsize": 7,
    "axes.linewidth": 0.6, "xtick.major.width": 0.6, "ytick.major.width": 0.6,
    "xtick.major.size": 2.5, "ytick.major.size": 2.5,
    "savefig.dpi": 300, "savefig.bbox": "tight", "savefig.pad_inches": 0.03,
})
GREEN, ORANGE, GRAY, RED = "#2F6B45", "#D9822B", "#8A958F", "#A23B3B"


def f1(db):
    q = """select r.dataset, r.model, r.seed, r.fold, m.value f1 from model_runs r join metrics m using(run_id)
           where m.split='test' and m.metric='macro_f1' and m.scenario='clean' and r.status='done'"""
    return pd.read_sql(q, sqlite3.connect(db))


def res(db):
    q = "select r.dataset, r.model, s.n_leaves from model_runs r join resources s using(run_id)"
    return pd.read_sql(q, sqlite3.connect(db))


dbs = sorted(glob.glob(os.path.join(DB_DIR, "exp_all_search_ind_?.sqlite")))
assert len(dbs) == 6, dbs
f = pd.concat([f1(d) for d in dbs])
lv = pd.concat([res(d) for d in dbs])
P = f.groupby(["dataset", "model"]).f1.mean().unstack()
fixed_db = next(p for p in [os.path.join(DB_DIR, "exp_all_fixed_ind.sqlite"), os.path.join(DB_DIR, "fixed_ind.sqlite")]
                if os.path.exists(p))
Q = f1(fixed_db).groupby(["dataset", "model"]).f1.mean().unstack()

# ---------------- 그림 3: 데이터셋별 차이 (CART 수준 vs 차이, 이진/다중 클래스) ----------------
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
from aspt_bench.datasets import load_dataset  # noqa: E402

C_UP, C_DN = "#009E73", "#D55E00"
d = (P.lldt - P.cart) * 100
base = P.cart * 100
ncls = pd.Series({ds: load_dataset(ds).n_classes for ds in d.index})
w, l = int((d > 0).sum()), int((d < 0).sum())
fig, ax = plt.subplots(figsize=(3.4, 2.35))
for multi, mk in [(False, "o"), (True, "^")]:
    sel = (ncls > 2) == multi
    ax.scatter(base[sel], d[sel], marker=mk, s=16, linewidths=0,
               c=[C_UP if v > 0 else C_DN for v in d[sel]], zorder=3)
ax.axhline(0, color="black", lw=0.6)
ax.axhline(d.mean(), color="#555", lw=0.8, ls="--")
ax.text(0.98, 0.97, f"LLDT가 높음  {w}/26", transform=ax.transAxes, ha="right", va="top",
        color=C_UP, fontweight="bold", fontsize=7)
ax.text(0.98, 0.87, f"CART가 높음  {l}/26", transform=ax.transAxes, ha="right", va="top",
        color=C_DN, fontweight="bold", fontsize=7)
ax.text(0.98, 0.77, f"평균 차이 {d.mean():+.2f}%p (점선)", transform=ax.transAxes, ha="right", va="top",
        color="#555", fontsize=6.5)
ax.set_xlabel("CART의 Macro-F1 (%)")
ax.set_ylabel("LLDT − CART (%p)")
ax.set_ylim(d.min() - 0.6, d.max() + 1.6)
ax.spines[["top", "right"]].set_visible(False)
h = [plt.Line2D([], [], marker=m, ls="", color="#666", markersize=4.5, label=t)
     for m, t in [("o", f"이진 분류 ({int((ncls == 2).sum())}종)"), ("^", f"다중 클래스 ({int((ncls > 2).sum())}종)")]]
ax.legend(handles=h, loc="upper center", bbox_to_anchor=(0.5, -0.22), ncol=2, frameon=False, fontsize=6.5)
fig.savefig(os.path.join(OUT, "fig3_rq1_by_dataset.png"))
plt.close(fig)

# ---------------- 그림 4: 정확도-복잡도 ----------------
names = {"cart": "CART", "spt": "SPT", "adaptive_spt": "Adaptive", "selective_spt": "Selective", "aspt": "ASPT",
         "lldt": "LLDT", "aspt_lldt": "ASPT_LLDT", "reg_cart": "λ-정규화", "shrink_cart": "축소 이득",
         "rbc_cart": "RBC-CART", "cart_reg": "CART_Reg", "rbc_cart_reg": "RBC_CART_Reg", "gini_la_reg": "Gini_LA_Reg",
         "rbc_la": "RBC_LA", "rbc_la_reg": "RBC_LA_Reg", "rbc_sla_reg": "RBC_SLA_Reg", "lldt_v2": "LLDT v2"}
L = lv.groupby(["dataset", "model"]).n_leaves.mean().unstack()
leaf = L.div(L.cart, axis=0).median()
delta = (P.sub(P.cart, axis=0)).mean() * 100
pval = {m: wilcoxon(P[m], P.cart).pvalue for m in P.columns if m != "cart"}
group = {m: ("prop" if m in ("lldt", "rbc_la", "rbc_la_reg") else
             "rand" if m in ("spt", "adaptive_spt", "selective_spt", "aspt", "aspt_lldt") else "base") for m in P.columns}
color = {"prop": GREEN, "rand": ORANGE, "base": GRAY}
shown = {"lldt", "aspt_lldt", "rbc_la", "rbc_la_reg", "cart", "spt", "adaptive_spt", "selective_spt", "aspt",
         "shrink_cart", "rbc_cart", "cart_reg", "rbc_sla_reg"}
fig, ax = plt.subplots(figsize=(3.5, 2.4))
ax.axhline(0, color="#BBBBBB", lw=0.6, zorder=1); ax.axvline(1, color="#BBBBBB", lw=0.6, zorder=1)
offs = {"lldt": (-6, 0, "right", "center"), "aspt_lldt": (-6, 0, "right", "center"),
        "rbc_la": (6, 0, "left", "center"), "rbc_la_reg": (6, 0, "left", "center"),
        "cart": (6, -1, "left", "top"), "spt": (6, 0, "left", "center"),
        "adaptive_spt": (-6, 0, "right", "center"), "selective_spt": (6, -2, "left", "top"),
        "aspt": (-6, 0, "right", "center"), "cart_reg": (6, 0, "left", "center"),
}
leader = {"rbc_sla_reg": (0.34, -0.68), "selective_spt": (1.17, 0.27), "rbc_cart": (1.19, 0.03), "shrink_cart": (0.92, 0.09)}
for m in P.columns:
    sig = m != "cart" and pval[m] < 0.05
    if m not in shown:
        ax.scatter(leaf[m], delta[m], s=10, facecolors="none", edgecolors="#AAAAAA", linewidths=0.6, zorder=2)
        continue
    big = m in ("lldt", "rbc_la_reg")
    ax.scatter(leaf[m], delta[m], s=30 if big else 16, color=color[group[m]],
               edgecolors="black" if sig else "white", linewidths=0.7 if sig else 0.4, zorder=3)
    if m in leader:
        tx, ty = leader[m]
        ax.annotate(names[m], (leaf[m], delta[m]), xytext=(tx, ty), textcoords="data", fontsize=6.3,
                    ha="left" if tx > leaf[m] else "right", va="center", color="#222",
                    arrowprops=dict(arrowstyle="-", color="#999999", lw=0.5, shrinkA=1, shrinkB=3))
        continue
    dx, dy, ha, va = offs[m]
    ax.annotate(names[m], (leaf[m], delta[m]), xytext=(dx, dy), textcoords="offset points", fontsize=6.3,
                ha=ha, va=va, fontweight="bold" if big else "normal", color="#222")
ax.set_xlabel("잎 수 (CART 대비 배수, 데이터셋별 중앙값)")
ax.set_ylabel("Macro-F1 차이 (CART 대비, %p)")
ax.set_xlim(0.3, 1.35); ax.set_ylim(-0.95, 1.05)
ax.set_xticks([0.4, 0.6, 0.8, 1.0, 1.2])
ax.spines[["top", "right"]].set_visible(False)
from matplotlib.lines import Line2D
handles = [Line2D([], [], marker="o", ls="", color=GREEN, ms=4, label="Look-ahead (제안·대안)"),
           Line2D([], [], marker="o", ls="", color=ORANGE, ms=4, label="확률적 분할"),
           Line2D([], [], marker="o", ls="", color=GRAY, ms=4, label="기존·대조"),
           Line2D([], [], marker="o", ls="", color="white", markeredgecolor="black", ms=4, label="CART와 차이 p < 0.05"),
           Line2D([], [], marker="o", ls="", color="white", markeredgecolor="#AAAAAA", ms=3.5, label="표 4 생략 모델")]
ax.legend(handles=handles, fontsize=5.8, frameon=False, loc="upper left", bbox_to_anchor=(0.0, 1.0),
          handletextpad=0.2, labelspacing=0.35)
fig.savefig(os.path.join(OUT, "fig4_rq2_tradeoff.png"))
plt.close(fig)

# ---------------- 그림 5: 절제 forest plot ----------------
pairs = [("lldt", "aspt", "자식 이득으로 선택", "LLDT − ASPT"),
         ("aspt_lldt", "lldt", "무작위 분할 추가", "ASPT_LLDT − LLDT"),
         ("rbc_la", "rbc_cart", "하위 트리 평가", "RBC_LA − RBC-CART"),
         ("aspt", "adaptive_spt", "탐색 후보 제한", "ASPT − Adaptive"),
         ("selective_spt", "spt", "탐색 후보 제한", "Selective − SPT"),
         ("adaptive_spt", "spt", "노드별 탐색 확률", "Adaptive − SPT"),
         ("rbc_la_reg", "rbc_la", "잎 수 벌점", "RBC_LA_Reg − RBC_LA"),
         ("rbc_la_reg", "rbc_cart_reg", "벌점을 성장 중에 반영", "RBC_LA_Reg − RBC_CART_Reg"),
         ("rbc_sla_reg", "rbc_la_reg", "변수 선별", "RBC_SLA_Reg − RBC_LA_Reg")]
rng = np.random.default_rng(0)
rows = []
for a, b, lab, cmp_ in pairs:
    d = (P[a] - P[b]).values * 100
    bs = np.array([rng.choice(d, len(d)).mean() for _ in range(10000)])
    rows.append((f"{lab}  ({cmp_})", d.mean(), *np.percentile(bs, [2.5, 97.5]), wilcoxon(P[a], P[b]).pvalue))
fig, ax = plt.subplots(figsize=(3.5, 2.7))
y = np.arange(len(rows))[::-1]
for yi in y[::2]:
    ax.axhspan(yi - 0.5, yi + 0.5, color="#F3F3F3", lw=0, zorder=0)
for yi, (lab, m, lo, hi, p) in zip(y, rows):
    c = GREEN if lo > 0 else RED if hi < 0 else GRAY
    ax.plot([lo, hi], [yi, yi], color=c, lw=1.6, solid_capstyle="butt", zorder=2)
    ax.scatter([m], [yi], color=c, s=16, zorder=3, edgecolors="white", linewidths=0.4)
    ptxt = "p < 0.001" if p < 0.001 else f"p = {p:.3f}"
    ax.text(1.92, yi, f"{m:+.2f}".replace("-", "−"), va="center", ha="right", fontsize=6.3)
    ax.text(2.0, yi, ptxt, va="center", ha="left", fontsize=6.3, color="#444")
ax.axvline(0, color="black", lw=0.6, zorder=1)
ax.set_yticks(y); ax.set_yticklabels([r[0] for r in rows], fontsize=6.3)
ax.tick_params(axis="y", length=0)
ax.set_xlim(-1.2, 2.75); ax.set_ylim(-0.6, len(rows) - 0.4)
ax.set_xticks([-1, -0.5, 0, 0.5, 1, 1.5])
ax.set_xlabel("Macro-F1 차이 (%p)와 95% 신뢰구간")
ax.text(1.92, len(rows) - 0.45, "차이", ha="right", va="bottom", fontsize=6.3, fontweight="bold")
ax.text(2.0, len(rows) - 0.45, "Wilcoxon", ha="left", va="bottom", fontsize=6.3, fontweight="bold")
ax.spines[["top", "right", "left"]].set_visible(False)
ax.spines["bottom"].set_bounds(-1.2, 1.5)
fig.savefig(os.path.join(OUT, "fig5_rq3_ablation.png"))
plt.close(fig)

for lab, m, lo, hi, p in rows:
    print(f"{lab}: {m:+.2f} [{lo:+.2f}, {hi:+.2f}] p={p:.4f}")
print("saved to", OUT)
