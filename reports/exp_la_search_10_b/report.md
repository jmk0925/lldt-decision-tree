# 실험 결과 요약 — exp_la_search_10_b.sqlite

## breast_cancer

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| gini_la_reg | 0.9218 ± 0.0086 | 0.0292 | 0.1096 | 0.8740 | 0.0516 | 0.013 | 13 |
| rbc_la_reg | 0.9234 ± 0.0079 | 0.0211 | 0.1019 | 0.8829 | 0.0550 | 0.017 | 14 |

## diabetic_retinopathy

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| gini_la_reg | 0.6312 ± 0.0056 | 0.0359 | 0.4415 | 0.6955 | 0.1251 | 0.034 | 55 |
| rbc_la_reg | 0.6341 ± 0.0050 | 0.0324 | 0.4426 | 0.7012 | 0.1137 | 0.033 | 50 |

## hydraulic

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| gini_la_reg | 0.9690 ± 0.0010 | 0.0117 | 0.0269 | 0.9676 | 0.0174 | 0.251 | 37 |
| rbc_la_reg | 0.9672 ± 0.0009 | 0.0110 | 0.0281 | 0.9643 | 0.0188 | 0.266 | 37 |

## ionosphere

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| gini_la_reg | 0.8927 ± 0.0057 | 0.0288 | 0.1455 | 0.8607 | 0.0461 | 0.011 | 15 |
| rbc_la_reg | 0.8917 ± 0.0011 | 0.0283 | 0.1482 | 0.8538 | 0.0572 | 0.016 | 18 |

## qsar_biodeg

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| gini_la_reg | 0.8077 ± 0.0119 | 0.0223 | 0.2500 | 0.7246 | 0.0909 | 0.057 | 50 |
| rbc_la_reg | 0.8020 ± 0.0129 | 0.0264 | 0.2613 | 0.7258 | 0.1007 | 0.062 | 55 |

## secom

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| gini_la_reg | 0.5073 ± 0.0000 | 0.0480 | 0.9418 | 0.0694 | 0.2572 | 0.293 | 16 |
| rbc_la_reg | 0.5222 ± 0.0000 | 0.0493 | 0.8903 | 0.0883 | 0.2627 | 0.378 | 20 |

## seismic_bumps

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| gini_la_reg | 0.5078 ± 0.0112 | 0.0318 | 0.9706 | 0.0955 | 0.0273 | 0.028 | 6 |
| rbc_la_reg | 0.5061 ± 0.0087 | 0.0325 | 0.9725 | 0.0931 | 0.0171 | 0.026 | 5 |

## sonar

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| gini_la_reg | 0.7491 ± 0.0132 | 0.0638 | 0.2754 | 0.7155 | 0.1798 | 0.021 | 17 |
| rbc_la_reg | 0.7411 ± 0.0271 | 0.0622 | 0.2753 | 0.6990 | 0.1964 | 0.031 | 19 |

## steel

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| gini_la_reg | 0.7312 ± 0.0097 | 0.0295 | — | 0.6901 | 0.0756 | 0.079 | 77 |
| rbc_la_reg | 0.7300 ± 0.0101 | 0.0326 | — | 0.6874 | 0.0779 | 0.082 | 77 |

## wine_quality

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| gini_la_reg | 0.7149 ± 0.0030 | 0.0139 | 0.3872 | 0.6333 | 0.0455 | 0.083 | 54 |
| rbc_la_reg | 0.7144 ± 0.0021 | 0.0143 | 0.3902 | 0.6350 | 0.0450 | 0.084 | 53 |

## 데이터셋별 Macro-F1 순위 (1=최고, 단일 트리만)



| dataset              |   gini_la_reg |   rbc_la_reg |
|:---------------------|--------------:|-------------:|
| breast_cancer        |             2 |            1 |
| diabetic_retinopathy |             2 |            1 |
| hydraulic            |             1 |            2 |
| ionosphere           |             1 |            2 |
| qsar_biodeg          |             1 |            2 |
| secom                |             2 |            1 |
| seismic_bumps        |             1 |            2 |
| sonar                |             1 |            2 |
| steel                |             1 |            2 |
| wine_quality         |             1 |            2 |

평균 순위: {'gini_la_reg': 1.3, 'rbc_la_reg': 1.7}

Friedman: 데이터셋·모델이 각각 3개 이상일 때 계산

## 단일 트리 쌍별 비교 (Wilcoxon 부호 순위 검정, 데이터셋 단위, 다중 비교 보정 전)

a_higher: A의 Macro-F1이 더 높은 데이터셋 수 / a_lower_std: A의 seed 간 편차가 더 작은 데이터셋 수

| model_a     | model_b    |   n_datasets |   a_higher |   mean_diff |   p_mean |   a_lower_std |   p_std_seed |
|:------------|:-----------|-------------:|-----------:|------------:|---------:|--------------:|-------------:|
| gini_la_reg | rbc_la_reg |           10 |          7 |           0 |   0.5566 |             3 |       0.5703 |
