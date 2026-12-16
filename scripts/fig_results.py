"""논문 결과 그림 3종 (그림 3∼5).

그림 3 (RQ1): 데이터셋별 CART vs LLDT 시험 Macro-F1 (탐색 조건 / 깊이 5 고정)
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
    "font.family": ["AppleGothic", "NanumGothic", "Malgun Gothic", "DejaVu Sans"],
    "axes.unicode_minus": False, "font.size": 8, "axes.titlesize": 8.5,
    "axes.labelsize": 8, "xtick.labelsize": 7, "ytick.labelsize": 7,
    "savefig.dpi": 300, "savefig.bbox": "tight",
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

# ---------------- 그림 3: 데이터셋별 산점도 ----------------
fig, axes = plt.subplots(1, 2, figsize=(3.5, 1.9))
for ax, T, title in [(axes[0], P, "깊이 탐색 조건"), (axes[1], Q, "깊이 5 고정")]:
    d = T.lldt - T.cart
    w, l = int((d > 0).sum()), int((d < 0).sum())
    lo = min(T.cart.min(), T.lldt.min()) - 0.03
    ax.plot([lo, 1.0], [lo, 1.0], color=GRAY, lw=0.8, zorder=1)
    ax.scatter(T.cart, T.lldt, s=10, c=[GREEN if v > 0 else RED for v in d], zorder=2, linewidths=0)
    ax.set_xlim(lo, 1.0); ax.set_ylim(lo, 1.0); ax.set_aspect("equal")
    ax.set_xticks([0.4, 0.6, 0.8, 1.0]); ax.set_yticks([0.4, 0.6, 0.8, 1.0])
    ax.set_title(f"{title}\n{w}승 {l}패, 평균 {d.mean()*100:+.2f}%p")
    ax.set_xlabel("CART Macro-F1")
    ax.spines[["top", "right"]].set_visible(False)
axes[0].set_ylabel("LLDT Macro-F1")
fig.tight_layout(w_pad=1.0)
fig.savefig(os.path.join(OUT, "fig3_rq1_scatter.png"))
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
fig, ax = plt.subplots(figsize=(3.5, 2.5))
ax.axhline(0, color=GRAY, lw=0.6); ax.axvline(1, color=GRAY, lw=0.6)
offs = {"lldt": (5, 2, "left"), "aspt_lldt": (5, -7, "left"), "rbc_la": (5, 2, "left"), "rbc_la_reg": (5, 2, "left"),
        "cart": (5, -7, "left"), "lldt_v2": (5, 2, "left"), "spt": (5, 1, "left"), "adaptive_spt": (-5, -6, "right"),
        "rbc_sla_reg": (-5, -9, "right"), "cart_reg": (5, 2, "left"), "gini_la_reg": (-5, 1, "right"),
        "rbc_cart_reg": (5, -6, "left"), "aspt": (-5, 3, "right"), "selective_spt": (5, -3, "left"),
        "shrink_cart": (-5, -6, "right"), "rbc_cart": (5, -6, "left"), "reg_cart": (5, 2, "left")}
for m in P.columns:
    sig = m != "cart" and pval[m] < 0.05
    ax.scatter(leaf[m], delta[m], s=26 if m in ("lldt", "rbc_la_reg") else 14, color=color[group[m]],
               edgecolors="black" if sig else "none", linewidths=0.6, zorder=3)
    dx, dy, ha = offs.get(m, (5, 2, "left"))
    ax.annotate(names[m], (leaf[m], delta[m]), xytext=(dx, dy), textcoords="offset points", fontsize=6, ha=ha,
                fontweight="bold" if m in ("lldt", "rbc_la_reg") else "normal")
ax.set_xlabel("잎 수 (CART 대비, 데이터셋별 중앙값)")
ax.set_ylabel("Macro-F1 차이 (CART 대비, %p)")
ax.set_xlim(0.25, 1.3)
ax.spines[["top", "right"]].set_visible(False)
from matplotlib.lines import Line2D
handles = [Line2D([], [], marker="o", ls="", color=GREEN, label="제안·대안"),
           Line2D([], [], marker="o", ls="", color=ORANGE, label="확률적 분할"),
           Line2D([], [], marker="o", ls="", color=GRAY, label="기존·기타"),
           Line2D([], [], marker="o", ls="", color="white", markeredgecolor="black", label="보정 전 p 0.05 미만")]
ax.legend(handles=handles, fontsize=6, frameon=False, loc="upper left")
fig.savefig(os.path.join(OUT, "fig4_rq2_tradeoff.png"))
plt.close(fig)

# ---------------- 그림 5: 절제 forest plot ----------------
pairs = [("lldt", "aspt", "자식 이득으로 선택 (LLDT − ASPT)"),
         ("aspt_lldt", "lldt", "무작위 분할 추가 (ASPT_LLDT − LLDT)"),
         ("rbc_la", "rbc_cart", "하위 트리 평가 (RBC_LA − RBC-CART)"),
         ("aspt", "adaptive_spt", "탐색 후보 제한 (ASPT − Adaptive)"),
         ("selective_spt", "spt", "탐색 후보 제한 (Selective − SPT)"),
         ("adaptive_spt", "spt", "노드별 탐색 확률 (Adaptive − SPT)"),
         ("rbc_la_reg", "rbc_la", "잎 수 벌점 (RBC_LA_Reg − RBC_LA)"),
         ("rbc_la_reg", "rbc_cart_reg", "벌점을 Look-ahead에 반영 (RBC_LA_Reg − RBC_CART_Reg)"),
         ("rbc_sla_reg", "rbc_la_reg", "변수 선별 (RBC_SLA_Reg − RBC_LA_Reg)")]
rng = np.random.default_rng(0)
rows = []
for a, b, lab in pairs:
    d = (P[a] - P[b]).values * 100
    bs = np.array([rng.choice(d, len(d)).mean() for _ in range(10000)])
    rows.append((lab, d.mean(), *np.percentile(bs, [2.5, 97.5]), wilcoxon(P[a], P[b]).pvalue))
fig, ax = plt.subplots(figsize=(3.5, 2.6))
y = np.arange(len(rows))[::-1]
for yi, (lab, m, lo, hi, p) in zip(y, rows):
    c = GREEN if lo > 0 else RED if hi < 0 else GRAY
    ax.plot([lo, hi], [yi, yi], color=c, lw=1.4)
    ax.scatter([m], [yi], color=c, s=14, zorder=3)
    ax.text(1.75, yi, f"{m:+.2f} (p = {p:.3f})" if p >= 0.001 else f"{m:+.2f} (p < 0.001)", va="center", fontsize=6,
            fontfamily="DejaVu Sans")
ax.axvline(0, color="black", lw=0.6)
ax.set_yticks(y); ax.set_yticklabels([r[0] for r in rows], fontsize=6)
ax.set_xlim(-1.5, 1.7)
ax.set_xlabel("Macro-F1 차이 (%p), 95% bootstrap 신뢰구간")
ax.spines[["top", "right"]].set_visible(False)
fig.savefig(os.path.join(OUT, "fig5_rq3_ablation.png"))
plt.close(fig)

for lab, m, lo, hi, p in rows:
    print(f"{lab}: {m:+.2f} [{lo:+.2f}, {hi:+.2f}] p={p:.4f}")
print("saved to", OUT)
