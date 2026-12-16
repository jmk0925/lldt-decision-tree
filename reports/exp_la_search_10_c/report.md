# 실험 결과 요약 — exp_la_search_10_c.sqlite

## breast_cancer

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| rbc_sla_reg | 0.9181 ± 0.0092 | 0.0247 | 0.1240 | 0.8801 | 0.0576 | 0.016 | 14 |

## diabetic_retinopathy

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| rbc_sla_reg | 0.6286 ± 0.0013 | 0.0291 | 0.4290 | 0.6959 | 0.1154 | 0.039 | 48 |

## hydraulic

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| rbc_sla_reg | 0.9685 ± 0.0018 | 0.0113 | 0.0284 | 0.9666 | 0.0186 | 0.192 | 38 |

## ionosphere

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| rbc_sla_reg | 0.8885 ± 0.0023 | 0.0327 | 0.1560 | 0.8450 | 0.0583 | 0.013 | 16 |

## qsar_biodeg

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| rbc_sla_reg | 0.8080 ± 0.0164 | 0.0251 | 0.2565 | 0.7143 | 0.0951 | 0.063 | 55 |

## secom

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| rbc_sla_reg | 0.5098 ± 0.0000 | 0.0455 | 0.9145 | 0.0696 | 0.2641 | 0.195 | 17 |

## seismic_bumps

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| rbc_sla_reg | 0.4830 ± 0.0001 | 0.0001 | 1.0000 | 0.0679 | 0.0047 | 0.013 | 1 |

## sonar

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| rbc_sla_reg | 0.7365 ± 0.0320 | 0.0611 | 0.2749 | 0.6899 | 0.1985 | 0.025 | 20 |

## steel

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| rbc_sla_reg | 0.7296 ± 0.0087 | 0.0328 | — | 0.6880 | 0.0761 | 0.092 | 75 |

## wine_quality

| 모델 | Macro-F1 (±std_seed) | 성능 편차(std_runs) | FNR | PR-AUC | Train-Test Gap | 학습시간(s) | 노드 수 |
|---|---|---|---|---|---|---|---|
| rbc_sla_reg | 0.7140 ± 0.0013 | 0.0157 | 0.3900 | 0.6351 | 0.0408 | 0.100 | 49 |

## 데이터셋별 Macro-F1 순위 (1=최고, 단일 트리만)



| dataset              |   rbc_sla_reg |
|:---------------------|--------------:|
| breast_cancer        |             1 |
| diabetic_retinopathy |             1 |
| hydraulic            |             1 |
| ionosphere           |             1 |
| qsar_biodeg          |             1 |
| secom                |             1 |
| seismic_bumps        |             1 |
| sonar                |             1 |
| steel                |             1 |
| wine_quality         |             1 |

평균 순위: {'rbc_sla_reg': 1.0}

Friedman: 데이터셋·모델이 각각 3개 이상일 때 계산
