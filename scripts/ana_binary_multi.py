"""독립 26종 이진·다중 분류 재분석(서버 결과만 사용, 새 실행 없음).

입력: results 브랜치 reports/exp_all_search_ind_a(cart), _c(lldt) 의 macro_f1_by_dataset.csv 와
summary_resources.csv, exp_all_search_ind_a.sqlite.gz 의 datasets 표(표본·변수·클래스별 표본 수).

    python scripts/ana_binary_multi.py [--ref origin/results]

집단별: 데이터셋 수, CART 대비 Macro-F1 차이 평균·중앙값·95% bootstrap CI(10,000회, seed 0), 승-패,
학습 시간 비율(LLDT/CART) 중앙값. 집단 간: 평균 차이와 bootstrap CI, Mann-Whitney U p.
교란 요인: 표본 수, 변수 수, 최소/최대 클래스 비율. 모두 탐색적 분석이다.
"""

import argparse, gzip, io, json, sqlite3, subprocess, tempfile

import numpy as np
import pandas as pd
from scipy import stats


def show(ref, path, binary=False):
    out = subprocess.run(["git", "show", f"{ref}:{path}"], capture_output=True)
    out.check_returncode()
    return out.stdout if binary else out.stdout.decode()


def boot_ci(x, rng, B=10000):
    m = rng.choice(x, size=(B, len(x)), replace=True).mean(axis=1)
    return np.percentile(m, [2.5, 97.5])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--ref", default="origin/results"); r = ap.parse_args().ref
    f1a = pd.read_csv(io.StringIO(show(r, "reports/exp_all_search_ind_a/macro_f1_by_dataset.csv"))).set_index("dataset")
    f1c = pd.read_csv(io.StringIO(show(r, "reports/exp_all_search_ind_c/macro_f1_by_dataset.csv"))).set_index("dataset")
    ra = pd.read_csv(io.StringIO(show(r, "reports/exp_all_search_ind_a/summary_resources.csv")))
    rc = pd.read_csv(io.StringIO(show(r, "reports/exp_all_search_ind_c/summary_resources.csv")))
    with tempfile.NamedTemporaryFile(suffix=".sqlite") as tmp:
        tmp.write(gzip.decompress(show(r, "reports/exp_all_search_ind_a/exp_all_search_ind_a.sqlite.gz", binary=True)))
        tmp.flush()
        meta = pd.read_sql("select name as dataset, n_samples as n, n_features as p, n_classes as k, class_counts "
                           "from datasets", sqlite3.connect(tmp.name)).set_index("dataset")
    cc = meta.class_counts.map(lambda s: list(json.loads(s).values()))
    meta["min_max_ratio"] = cc.map(lambda v: min(v) / max(v))
    d = meta.drop(columns="class_counts").loc[f1a.index]
    d["diff"] = (f1c["lldt"] - f1a["cart"]) * 100
    t = lambda df, m: df[df.model == m].set_index("dataset")["fit_wall_s"]
    d["time_ratio"] = t(rc, "lldt") / t(ra, "cart")
    d["group"] = np.where(d.k == 2, "이진", "다중")
    rng = np.random.default_rng(0)

    print(f"전체 26종: 평균 {d['diff'].mean():+.2f}%p, 시간 비율 중앙값 {d.time_ratio.median():.2f}배\n")
    print("| 집단 | 데이터셋 | 평균(%p) | 95% CI | 중앙값 | 승-패 | Wilcoxon p | 시간 비율 중앙값 |\n|---|---|---|---|---|---|---|---|")
    for g in ("이진", "다중"):
        x = d[d.group == g]
        lo, hi = boot_ci(x["diff"].values, rng)
        p = stats.wilcoxon(x["diff"][x["diff"] != 0]).pvalue
        print(f"| {g} | {len(x)} | {x['diff'].mean():+.2f} | [{lo:+.2f}, {hi:+.2f}] | {x['diff'].median():+.2f} | "
              f"{(x['diff'] > 0).sum()}-{(x['diff'] < 0).sum()} | {p:.3f} | {x.time_ratio.median():.2f}배 |")

    a, b = d[d.group == "다중"]["diff"].values, d[d.group == "이진"]["diff"].values
    diffs = rng.choice(a, (10000, len(a))).mean(1) - rng.choice(b, (10000, len(b))).mean(1)
    lo, hi = np.percentile(diffs, [2.5, 97.5])
    print(f"\n집단 간 직접 비교(다중 − 이진): 평균 차이 {a.mean() - b.mean():+.2f}%p, 95% CI [{lo:+.2f}, {hi:+.2f}], "
          f"Mann-Whitney p = {stats.mannwhitneyu(a, b).pvalue:.3f}")

    print("\n교란 요인(집단별 중앙값): ")
    print(d.groupby("group")[["n", "p", "min_max_ratio"]].median().round(3).to_string())
    print("\n개선 폭과의 Spearman 상관(26종):")
    for c in ("n", "p", "k", "min_max_ratio"):
        rho, p = stats.spearmanr(d["diff"], d[c]); print(f"  {c}: rho = {rho:+.2f}, p = {p:.3f}")
    print("\n집단 × 변수 수(30개 기준):")
    for (g, w), x in d.groupby(["group", d.p >= 30]):
        print(f"  {g}, 변수 {'30개 이상' if w else '30개 미만'}: {len(x)}종, 평균 {x['diff'].mean():+.2f}%p, "
              f"승-패 {(x['diff'] > 0).sum()}-{(x['diff'] < 0).sum()}")


if __name__ == "__main__":
    main()
