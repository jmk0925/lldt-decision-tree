# 분석 계획 (실험 2, 최종 비교)

작성 2026-12-07, **실험 실행 전에 고정**. 결과를 본 뒤에는 이 문서를 고치지 않는다. 바꿔야 할 일이 생기면 아래 "변경 기록"에 날짜와 이유를 남기고, 원래 계획의 결과도 함께 보고한다.

## 공통
- 단위: 데이터셋. 데이터셋별로 15회 실행(5-fold × seed 3개)의 평균을 하나의 관측치로 쓴다. fold를 독립 관측으로 취급하지 않는다.
- 주 지표: 시험 Macro-F1. 안정성 지표는 seed별 평균의 표준편차(std_seed).
- 검정: 데이터셋 10종에 대한 양측 Wilcoxon 부호 순위 검정. 유의수준 0.05.
  - 보정 전 p값과, 아래에 미리 정한 비교 묶음 안에서 Holm 보정한 p값을 **둘 다** 보고한다.
- 다섯 모델 이상 비교에는 Friedman 검정을 쓴다. Random Forest는 참고 모델이라 순위와 검정에서 뺀다.
- 효과 크기: 평균 차이와, 더 나은 데이터셋 수(예: 7/10)를 함께 보고한다.
- 단측 검정, 데이터셋 제외, 지표 변경은 하지 않는다.

## 실험 2 (`configs/exp2_matched.yaml`)
질문: Adaptive SPT가 SPT보다 안정적이었던 것은 노드별 배분 덕분인가, 탐색량이 줄어서인가?

- 주 비교 (2개, Holm 묶음): Adaptive SPT vs Matched SPT의 (1) Macro-F1, (2) std_seed
- 해석 규칙
  - Adaptive가 Matched보다 std_seed가 유의하게 작다 → 노드별 배분 효과가 있다.
  - 유의한 차이가 없다 → 실험 1의 안정성 차이는 탐색량 감소로 설명된다. 노드별 배분 효과는 확인되지 않았다고 쓴다.
- 보조: Matched SPT vs SPT(p=0.2)의 std_seed. 탐색량만 줄여도 안정성이 바뀌는지 확인한다.
- 하이퍼파라미터는 고정값(깊이 5, 최소 잎 2, p_max 0.3)이다. 결과는 이 조건에 한정된다고 밝힌다.

## 최종 비교 (`configs/exp_final.yaml`)
질문: 제안 요소(Adaptive, Selective, 결합, Look-ahead)가 CART보다 나은가? 각 요소는 무엇을 더하는가?

- 전체: 단일 트리 8종(표 3-1의 7종 + sklearn CART)의 Friedman 검정
- CART 대비 비교 (5개, Holm 묶음): Adaptive, Selective, ASPT, LLDT, ASPT_LLDT 각각의 Macro-F1
- 요소별 기여 (4개, Holm 묶음)
  - ASPT vs Adaptive (Selective 후보 제한을 더한 효과)
  - ASPT vs Selective (Adaptive 확률을 더한 효과)
  - ASPT_LLDT vs ASPT (Look-ahead를 더한 효과)
  - ASPT_LLDT vs LLDT (확률적 분할을 더한 효과)
- 계산 비용 (RQ4): CART 대비 학습 시간, 분할 평가 횟수 비율의 데이터셋별 중앙값. 검정 없이 기술 통계로 보고한다.
- 설계 데이터 중복
  - LLDT 설정(K=3, α=1.0)은 10종 전체에서, ASPT와 결합 모델은 Breast Cancer에서 예비 실험을 보고 정했다.
  - 그래서 Breast Cancer를 뺀 9종 결과를 보조로 함께 보고한다.
  - LLDT의 설계 중복은 한계로 적는다.

## τ 진단 실험 (`configs/tau_select.yaml` → `configs/tau_diagnostic.yaml`) — 2026-12-08 추가, 실행 전 고정
질문: 실험 2에서 노드별 배분 효과가 없었던 것이 확률식의 민감도 문제(가능성 1)인가, m 신호 자체의 한계(가능성 2)인가?
새 제안 모델이 아니라 진단 실험이다.

- 모델: StepAdaptiveSPT. m < τ 이면 p_max, m ≥ τ 이면 0 (`src/aspt/diagnostic.py`).
- **1단계: τ 선정**
  - 대상: 설계용 3종(Wine Quality, Breast Cancer, SECOM)의 **내부 검증 Macro-F1만** 쓴다. 시험 데이터는 보지 않는다.
  - 후보: τ ∈ {0.05, 0.1, 0.2, 0.3}. 나머지는 고정(깊이 5, 최소 잎 2, p_max 0.3).
  - 규칙: 데이터셋별 평균을 구한 뒤 3종을 같은 가중으로 평균해, 가장 높은 τ 하나를 고른다. 동점이면 작은 τ를 고른다.
  - 선정 스크립트: `scripts/select_tau.py`
- **2단계: 10종 평가** (τ 고정, 실험 2와 같은 조건)
  - 주 비교(예산을 맞춘 비교, 2개, Holm 묶음): StepAdaptive vs 같은 평균 확률의 Matched SPT의 Macro-F1과 std_seed
  - 보조 비교: StepAdaptive vs 기존 Adaptive (같은 p_max)
  - 보고: 10종 전체 + 설계에 안 쓴 7종
- **해석 규칙**
  - 주 비교에서 StepAdaptive가 Matched SPT보다 유의하게 나으면(Holm 보정 p < 0.05) → 확률식 민감도 문제(가능성 1). 같은 m으로도 배분 효과를 낼 수 있다.
  - 아니면 → m 신호 자체의 한계(가능성 2)를 지지한다. 고운 노드 분석(Relative Gap AUC)과 함께 보고한다.

## LLDT v2 채택 여부 (`configs/exp_final.yaml` 에 lldt_v2 추가, :resume) — 2026-12-09 추가, 실행 전 고정
질문: 고정 조건(깊이 5)에서 보인 v2의 개선(평균 +1.1%p, Steel +10.4%p)이 하이퍼파라미터를 탐색하는 공통 조건에서도 유지되는가?

- 조건: 최종 비교와 같다(깊이 {3,5,8} × 최소 잎 {2,5,10}을 학습 fold 내부 검증으로 선택). v2 내부 설정은 고운이 동결한 값.
- 주 비교 (2개, Holm 묶음): Macro-F1 기준 LLDT v2 vs LLDT v1(같은 엔진, `lldt_v1_nb`), LLDT v2 vs CART
- 재현 확인: 고정 조건(`configs/lldt_v2_check.yaml`)에서 v1 0.720522, v2 0.731351로 고운 보고서와 10종 모두 일치
- 보조 보고: Steel을 뺀 9종, 설계에 쓰지 않은 7종(Wine·BC·SECOM 제외), 계산 비용(CART·v1 대비)
- 판단 규칙
  - v2가 v1보다 유의하게 높으면(Holm p < 0.05) → v2 채택
  - 유의하지 않고 평균도 v1 이하이거나, 개선이 Steel 하나에서만 나오면 → v1 유지, v2는 "깊이 제약 아래의 개선"으로 보고
  - 그 사이(유의하지 않지만 Steel 외에서도 평균 개선) → 비용 증가 대비 이득을 보고 팀이 결정

## v2 최종 비교 (`configs/exp_v2_final.yaml`) — 2026-12-10 추가, 실행 전 고정
질문: 고운 보고서(STEP 33, 하이퍼파라미터 고정)에서 본 ASPT v2의 개선이 최종 비교와 같은 조건(내부 검증으로 하이퍼파라미터 선택)에서도 유지되는가?

- 모델과 코드 (고운 STEP 30∼33, 파일은 수정 없이 가져옴)
  - Adaptive SPS v2 = `adaptive_v2:AdaptiveSPTv2(method="cv_clip", top_ratio=0.3)`. m = 상위 30%(최소 2개) 변수별 최고 이득의 변동계수를 [0,1]로 자른 값. 확률식 p = p_max(1 − m)은 그대로.
  - ASPT v2 = `adaptive_v3:QualityAdaptiveSPT(quality_mode="threshold", quality_alpha=0.7)`. CV-Clip 확률 + 무작위 분할 때 이득이 0.7·G_best 이상인 후보만 선택. 후보 선택 규칙은 기존 Selective·ASPT와 같고, 다른 점은 m 신호와 α(0.8 → 0.7)이다.
  - SHA256: adaptive_v2.py 7ff1e426…, adaptive_v3.py 4cf7be05…, matched_v3.py 5891752b…
  - 재현 확인: Mac에서 고운의 고정 조건(Ionosphere, Sonar 각 15회)을 다시 돌려 시험 Macro-F1이 모두 같았다.
- 조건: 최종 비교와 같다(분할, 전처리, 깊이 {3,5,8} × 최소 잎 {2,5,10} × p_max {0.1,0.2,0.3}). CART와 SPT를 같은 DB에서 다시 돌려 exp_final과 값이 같은지 확인한다.
- 평가 범위: 주 평가는 v2 설계에 쓰지 않은 7종(Wine Quality, Breast Cancer, SECOM 제외). 10종 전체는 함께 보고한다.
- 주 비교 (2개, Holm 묶음, 데이터셋 평균 Macro-F1의 양측 Wilcoxon): ASPT v2 vs CART, ASPT v2 vs SPT
- 보조 비교 (보정 없이 보고)
  - Adaptive SPS v2 vs CART, SPT
  - v2 vs v1: Adaptive v2 vs Adaptive SPT, ASPT v2 vs ASPT (v1 값은 exp_final 인용. 같은 분할·seed라 짝 비교 가능)
  - 요소 분리 (ASPT v2 = CV-Clip 신호 + 품질 제한 α 0.7)
    - 품질 제한의 효과: ASPT v2 vs Adaptive v2 (같은 신호, 품질 제한 유무)
    - 신호의 효과: ASPT v2 vs Selective SPT α 0.7 (같은 품질 제한, CV-Clip 확률 vs 고정 확률). Selective α 0.7은 `alpha_sensitivity` 결과를 인용한다(같은 분할·seed·탐색 예산이라 새로 돌리지 않는다).
  - std_seed: 기술 통계만. 성능이 개선되지 않으면 안정성을 주된 결과로 내세우지 않는다(12/9 미팅).
  - 계산 비용: CART 대비 학습 시간, 분할 평가 횟수 비율의 데이터셋별 중앙값
- 판단 규칙
  - ASPT v2가 CART보다 유의하게 높으면(Holm p < 0.05) → 제안 방법의 성능 개선으로 보고
  - CART와 유의한 차이가 없고 SPT보다 유의하게 높으면 → "확률적 분할의 성능 저하를 줄였지만 CART를 넘지는 못함"으로 보고
  - 둘 다 아니면 → 고정 조건의 개선은 하이퍼파라미터를 고정한 조건에서만 나타난 것으로 보고한다. 고정 조건 결과는 진단 결과로 남긴다.
- 한계로 적을 것: 주 평가 7종은 v2 후보 선정에 쓰지 않았지만, 기존 모델의 결과는 설계 전에 알려져 있었다.

## 정규화 이득 (`configs/reg_select.yaml` → 2단계 config) — 2026-12-11 추가, 실행 전 고정
질문: XGBoost·LightGBM식 정규화를 분할 점수에 넣으면 단일 트리의 일반화 성능이 나아지는가? SPS가 무작위성으로 하려던 정규화를 명시적 정규화로 대신할 수 있는가? (12/2, 12/9 미팅 권고, 해결 방안 B)

- 모델: `src/aspt/regularized.py`. 클래스별 잔차(루트 클래스 비율 기준, 헤시안 1)로 XGBoost 분할 점수를 계산한다.
  - λ (L2): 작은 자식 노드의 이득을 줄인다. α (L1): 작은 잔차를 무시한다. γ: 총 이득이 γ 이하인 분할을 막는다(사전 가지치기).
  - λ = α = γ = 0이면 기존 모델과 결과가 완전히 같다(CART, SPT, ASPT v2에서 확인). 잎 예측값은 기존과 같이 클래스 비율이다.
- **1단계: 변형 선정** (`configs/reg_select.yaml`)
  - 대상: 설계용 3종(Wine Quality, Breast Cancer, SECOM)의 **내부 검증 Macro-F1만** 쓴다. 시험 데이터는 보지 않는다.
  - 후보: λ {0, 1, 5}, γ {0, 0.5, 2}, α {0, 1, 3}(λ = 1 고정). 모두 깊이 3 × 최소 잎 3 × 정규화 3 = 27개 조합.
  - 규칙: 데이터셋별 평균을 3종 같은 가중으로 평균해 가장 높은 변형 하나를 고른다. 차이가 0.001 이하이면 λ → γ → α 순으로 고른다(단순한 쪽).
  - 1단계는 자체 구현 모델만 써서 실행 환경과 관계없이 결과가 같다(실험 1에서 확인).
- **2단계: 10종 평가** (선정한 변형과 값 범위 고정, 최종 비교와 같은 조건)
  - 주 비교 (1개): 정규화 CART vs CART, 평가 7종(설계 3종 제외)의 데이터셋 평균 Macro-F1, 양측 Wilcoxon
  - 보조 비교 (보정 없이 보고): 10종 전체, 정규화 SPT vs SPT, 정규화 ASPT v2 vs ASPT v2, 정규화 CART vs SPT(명시적 정규화 vs 무작위 정규화)
  - 탐색 예산: 정규화 모델은 27개, CART는 9개다. 정규화 값 0을 포함하므로 정규화 CART는 CART를 포함한다. 예산 차이는 한계로 보고한다.
- 판단 규칙
  - 주 비교가 유의하면(p < 0.05) → 정규화 이득을 제안 요소로 채택하고, 확률적 모델과의 결합 결과를 함께 보고한다.
  - 유의하지 않으면 → "정규화 항은 깊이·최소 잎 탐색과 역할이 겹쳐 추가 효과가 없었다"로 보고한다. 평균 차이와 승패를 함께 적는다.

## 팀원 축소 이득 (`configs/exp_shrink_final.yaml`) — 2026-12-11 추가, 실행 전 고정
질문: 팀원 Selective v2 보고서(깊이 5 고정)에서 CART보다 +0.61%p였던 Regularized CART와, v1보다 +0.31%p였던 Selective v2 B가 공통 조건에서도 유지되는가?

- 모델: `regularized:ShrinkCART`, `regularized:ShrinkSelectiveSPT`. 이득 G × R, R = (n_R/n)·n_L/(n_L+γ) + (n_L/n)·n_R/(n_R+γ) (보고서 식). γ = 0이면 기존과 같다(확인함). 노트북 원본이 저장소에 없어 보고서 식으로 구현했다 → 팀원에게 노트북을 받아 수치를 대조한다.
- 조건: 최종 비교와 같다. γ ∈ {0, 1, 5}(팀원 값 5 포함)를 깊이·최소 잎(·p)과 함께 내부 검증으로 고른다. ShrinkCART 27개, ShrinkSelective 81개 조합.
- 주 비교 (1개): ShrinkCART vs CART, 평가 7종 데이터셋 평균 Macro-F1, 양측 Wilcoxon
- 보조 비교 (보정 없이 보고): 10종 전체, ShrinkSelective vs Selective SPT(exp_final 인용), ShrinkCART vs 정규화 CART(XGBoost식, exp_reg_final)
- 판단 규칙: 정규화 이득 절과 같다(유의하면 채택, 아니면 "깊이·최소 잎 탐색과 역할이 겹친다"로 보고).

## Hydraulic 임계값 수정 확인 (`configs/hydraulic_fix_check.yaml`) — 2026-12-11
- 발견: 인접 값의 중간값이 반올림으로 왼쪽 값과 같아지면 X < t 분할이 계산과 달라진다(팀원 Selective v2 보고서). Hydraulic에만 319곳, 나머지 9종은 0곳.
- 수정: 그 경우에만 오른쪽 값을 임계값으로 쓴다(`spt.py`, `regularized.py`). 나머지 9종은 결과가 바뀌지 않는다.
- 확인: 최종 비교·v2 최종 비교의 단일 트리 9종을 Hydraulic에서 다시 돌려 수정 전 결과와 run 단위로 비교한다.
- 판단: 모든 모델의 Hydraulic 평균 Macro-F1 변화가 0.001 이하이고 순위가 같으면 → 기존 결과를 유지하고 논문에 "수정했고 결론에 영향 없음"으로 적는다. 그보다 크면 → 수정한 코드로 나온 Hydraulic 결과로 표를 바꾸고 통계를 다시 계산한다.

## VTE: 검증 기반 상위 탐색 (`configs/vte_select.yaml` → 2단계 config) — 2026-12-11 추가, 실행 전 고정
질문: 위쪽에서만 무작위 탐색을 하고, 끝까지 키운 트리를 검증 데이터로 확인해 좋은 경우만 받아들이면 CART보다 나아지는가? (근거: docs/analysis/tree_compare, 설계: docs/design/validated_top_exploration.md)

- 모델: `src/aspt/vte.py`. 후보 0 = CART, 후보 1∼K = 깊이 < d_top에서만 확률 0.5로 Selective(α 0.8) 무작위 분할. 학습 fold 안에서 다시 80/20으로 나눠 검증 Macro-F1이 CART보다 높은 후보만 받아들임(δ = 0). CART를 고르면 결과가 CART와 같음(확인함).
- **1단계: 변형 선정**
  - 대상: 설계용 3종의 **내부 검증 Macro-F1만**. 시험 데이터는 보지 않음.
  - 후보: d_top {1, 2} × K {5, 10} = 4개. 모두 깊이 3 × 최소 잎 3 = 9개 조합(CART와 같은 예산).
  - 규칙: 3종 같은 가중 평균이 가장 높은 변형. 차이가 0.001 이하이면 비용이 작은 쪽(d_top 1 → 2, K 5 → 10 순).
- **1단계 추가 (2026-12-11, 결과 보기 전): Top-k 변형** (`configs/vte_topk_select.yaml`, `vte:TopKVTE`)
  - 위쪽(깊이 < d_top) 노드마다 이득 상위 k개 변수의 분할 조합을 모두 후보로 둠(Blanc et al., NeurIPS 2023의 Top-k를 위쪽에만 적용). 선택 규칙은 VTE와 같음. k = 1이면 CART와 같음(확인함).
  - 후보: (d_top, k) ∈ {(1, 3), (1, 5), (2, 3)}. 규칙은 무작위 VTE와 같음(비용이 작은 순서: (1, 3) → (1, 5) → (2, 3)).
- **2단계: 10종 평가** (각각 선정한 무작위 VTE와 Top-k VTE를 고정, 최종 비교와 같은 조건)
  - 주 비교 (2개, Holm 묶음): 무작위 VTE vs CART, Top-k VTE vs CART. 평가 7종 데이터셋 평균 Macro-F1, 양측 Wilcoxon
  - 보조: 무작위 VTE vs Top-k VTE (탐색을 무작위로 할지 체계적으로 할지)
  - 보조 비교 (보정 없이 보고): 10종 전체, VTE vs SPT, VTE vs 축소 이득 CART(표 14-1), 탐색 후보가 선택된 비율, 탐색 후보를 골랐을 때 검증 이득과 시험 이득(같은 fold CART 대비)의 관계
  - 계산 비용: 후보 학습을 포함한 분할 평가 횟수와 학습 시간의 CART 대비 비율
- 판단 규칙: 주 비교가 유의하면(p < 0.05) 제안 모델로 채택. 아니면 평균 차이와 승패, 진단(검증 선택이 시험에서도 유지되는지)을 함께 보고.

## 깊이를 맞춘 정규화 비교 (`scripts/depth_matched.py`) — 2026-12-11 추가, 실행 전 고정
질문: 정규화 CART·축소 CART의 개선(표 14, 14-1) 중 정규화 항 자체의 효과는 얼마인가? (트리 비교에서 일부 차이가 내부 검증이 다른 깊이를 고른 데서 온 것으로 보임)

- 방법: fold마다 최종 비교의 CART가 고른 깊이·최소 잎을 그대로 쓰고 정규화 값만 바꿈. 정규화 값은 러너와 같은 내부 검증 분할로 고름(γ, λ ∈ {0, 1, 5}). 보조로 값을 5로 고정한 경우도 봄.
- 주 비교 (1개): 깊이를 맞춘 축소 CART(γ 선택) vs CART, 평가 7종 데이터셋 평균 Macro-F1, 양측 Wilcoxon
- 보조: 정규화 CART(λ 선택), 고정값 두 가지, 10종 전체, run 단위로 바뀐 비율·좋아진 비율
- 해석: 깊이를 맞춘 차이가 표 14-1의 차이(+0.34%p)와 비슷하면 정규화 항 자체의 효과, 크게 줄면 깊이 선택이 바뀐 효과로 봄.

## RBC-CART (`configs/exp_rbc_final.yaml`, 깊이 맞춤 `scripts/depth_matched.py`) — 2026-12-11 추가, 실행 전 고정
질문: 팀원의 RBC-CART(축소 이득 × R_γ − 편향 보정 B, 보고서는 깊이 5 고정 조건)가 공통 조건에서도 CART·축소 CART보다 나은가?

- 모델: `src/aspt/rbc.py` (팀원 노트북 셀 7·9·10을 `scripts/build_rbc.py`로 원문 그대로 조립). 공통 조건용 `RBCCARTTunable`은 기본값에서 팀원 `RBCCART`와 같고, γ = η = 0이면 CART와 같음(확인함).
- 재현 확인: 고정 조건(`configs/rbc_reproduce.yaml`)에서 팀원 보고서 STEP 5-4의 데이터셋별 CART·RBC_G5 값과 비교.
- **설계 중복**: RBC는 10종 전체를 보고 설계됨(팀원 보고서 STEP 5-3∼5-4). 따라서 이 10종 결과는 독립 평가가 아니며 보조 근거로만 씀. 독립 근거는 팀원의 OpenML 26종 평가.
- 조건: 최종 비교와 같음. 깊이 {3,5,8} × 최소 잎 {2,5,10} × γ {0, 1, 5} = 27개 조합. η = 1, β = 0 고정(팀원 최종 설정).
- 비교 (10종, 보정 없이 보고): RBC vs CART, RBC vs 축소 CART(exp_shrink_final 인용). 승패, 평균 차이, 양측 Wilcoxon p.
- 깊이 맞춤: `scripts/depth_matched.py`에 RBC(γ 선택, η = 1) 추가. CART가 고른 깊이·최소 잎에서 RBC vs CART.
- 해석: 탐색 조건과 깊이 맞춤에서 축소 CART보다 일관되게 높으면, 편향 보정이 축소 이득에 더하는 효과가 있다고 보고 26종 독립 평가의 주 모델로 추천.

## RBC 재선정 (`configs/rbc_select.yaml` → 평가 7종) — 2026-12-11 추가, 실행 전 고정
문제: 팀원은 RBC를 10종 전체의 시험 성능으로 골랐음(STEP 5-4, 18개 모델 중 최고). 다른 모델은 설계 3종 내부 검증으로 골랐으므로 같은 조건이 아님.
목적: RBC 후보군을 다른 모델과 같은 규칙으로 다시 골라, 평가 7종에서 공정하게 비교할 수 있게 함.

- 후보: 팀원 STEP 5-4의 결합 모델 6개 그대로. (γ, η, β) = (2, 1, 0), (5, 1, 0), (5, 0.5, 0), (2, 1, 0.5), (5, 1, 0.5), (5, 0.5, 0.5). 모두 깊이 3 × 최소 잎 3 = 9개 조합.
- 대상: 설계용 3종(Wine Quality, Breast Cancer, SECOM)의 **내부 검증 Macro-F1만**. 시험 데이터는 보지 않음.
- 규칙: 3종 같은 가중 평균이 가장 높은 후보. 차이가 0.001 이하이면 단순한 쪽(β = 0 → η = 1 → γ 작은 순).
- 2단계: 선정한 후보 하나를 고정하고 γ만 그 값으로 둔 채 최종 비교와 같은 조건(깊이·최소 잎 탐색)으로 10종에서 돌려, **평가 7종**에서 CART·축소 CART와 비교(양측 Wilcoxon, 보정 없이 보고). `configs/exp_rbc_final.yaml`의 γ 탐색 실행은 보조 자료로만 씀.
- 한계로 적을 것: 후보군 자체는 팀원이 10종 시험 결과를 보며 만들었으므로, 재선정으로도 설계 중복이 완전히 없어지지는 않음. 최종 판정은 26종 독립 평가에서 함.

## 독립 평가 (`configs/exp_independent.yaml`, 보조 `configs/exp_independent_fixed.yaml`) — 2026-12-11 팀 합의로 확정, 실행 전 고정
질문: 분할 점수의 정규화(축소 이득, RBC-CART)가 설계에 쓰지 않은 데이터셋에서도 CART보다 나은가?

- 데이터: 팀원 Selective v2.5 STEP 6-1∼6-2B의 OpenML-CC18 26종. 성능을 보지 않고 선정했고 기존 10종과 겹치지 않음. 모든 모델이 처음 보는 데이터.
  - 로더: `aspt_bench.datasets` 의 `oml_<id>`(sklearn `fetch_openml`, 수치형만, 결측 유지, 클래스는 원래 레이블의 문자열 정렬 순서). 데이터 지문은 `docs/analysis/independent/dataset_manifest.json`(팀원 노트북과 같은 계산식) → 팀원 manifest와 대조.
  - 분할: `group_auto`. 특성 벡터가 같은 행을 묶은 StratifiedGroupKFold(5, shuffle, seed), 중복이 없으면 StratifiedKFold(팀원과 같은 규칙). 그룹 분할 16종, 학습·시험 간 중복 0(확인함). 내부 검증도 그룹 단위.
- 모델 (하이퍼파라미터는 최종 비교와 같은 탐색 조건): CART, SPT, 축소 이득 CART(γ 선택), RBC-CART(RBC_G5: γ 5, η 1 고정, 재선정 결과)
- 주 비교 (2개, Holm 묶음, α = 0.05): RBC-CART vs CART, 축소 이득 CART vs CART. 26종 데이터셋 평균 Macro-F1(같은 가중), 양측 Wilcoxon.
- 보조: RBC vs 축소 CART(편향 보정의 추가 효과), 각 모델 vs SPT, 효과 크기(rank-biserial), 데이터셋 bootstrap 95% CI, 한 데이터셋씩 빼기(LODO), NASA 계열 6종(kc1, kc2, pc1, pc3, pc4, jm1) 제외 민감도, 학습 시간 비율.
- 판단: 주 비교가 Holm 보정 후 유의하면 "정규화된 분할 점수가 CART보다 낫다"를 주장. 아니면 효과 크기와 CI로 "작은 경향"으로 보고.
- 팀원 동결 계획에서 바꾼 점(2026-12-11 팀 합의): (1) 탐색 조건을 주 조건으로, 깊이 5 고정 조건은 보조(`exp_independent_fixed`), (2) 주 비교 3개 → 2개, (3) 비교 모델에 축소 CART 추가·Validation 계열 제외, (4) 실행은 공통 서버.
- 데이터 확인: 26종 데이터 지문이 팀원 캐시와 모두 일치(`docs/analysis/independent/dataset_manifest.json`). 그룹 분할 16종, 학습·시험 간 중복 0.
- 결과가 나온 뒤에는 모델, 데이터 선정, 주 비교를 바꾸지 않음.

## 강건성에 정규화 모델 추가 (`configs/exp3_robustness.yaml` 에 shrink_cart·rbc_g5 추가, :resume) — 2026-12-15 추가, 실행 전 고정
질문: 분할 점수 정규화(축소 이득 CART, RBC-CART)가 시험 데이터 결손과 학습 불균형에서 CART보다 덜 무너지는가?

- 모델 정의: `exp_independent.yaml` 과 같음(축소 CART는 γ ∈ {0, 1, 5} 탐색, RBC_G5는 γ 5·η 1·β 0 고정). 깊이·최소 잎 탐색 범위는 기존 모델과 같음.
- 데이터·분할·결손 마스크·불균형 조건: 기존 exp3 실행과 같음(같은 seed·fold에서 같은 마스크를 받는지 해시로 확인). 기존 모델 실행은 다시 돌리지 않음.
- 지표: 논문 표 13·14와 같음. 결손 유형별 Macro-F1 변화량(결손 없음 대비, 데이터셋·비율 평균), 불균형 8개 조건의 Macro-F1·FNR·PR-AUC.
- 비교: 축소 CART vs CART, RBC vs CART. 결손은 데이터셋별 평균 하락 폭(5종, 양측 Wilcoxon, 최소 p 0.0625이므로 방향과 승패만 보고), 불균형은 8개 조건 부호·Wilcoxon. Holm 묶음은 2개 비교. 10개 단일 트리 Friedman은 보조.
- 판단: 하락 폭이 CART와 같거나 작으면 "정규화가 강건성을 해치지 않는다"로 보고. 유의성 주장은 하지 않음(데이터셋 5종).
- 결과가 나온 뒤에는 모델과 비교를 바꾸지 않음.

## H4: 제한적 Look-ahead vs 무작위 Look-ahead (`configs/exp_h4.yaml`) — 2026-12-15 추가, 실행 전 고정
질문(H4): 같은 추가 탐색 예산에서, 이득 순위로 탐색 대상을 고르는 제한적 Look-ahead(LLDT)가 무작위로 고르는 Look-ahead보다 나은가?

- 모델: `lldt` = `aspt.spt:ASPT_LLDT`(p_max 0, parent_k 3, lldt_alpha 1.0, 최종 비교와 같음). `random_la` = `aspt.lookahead_random:RandomLookahead`. 부모 후보 수와 가상 자식 변수 수가 LLDT와 같고, 1순위(탐욕적) 분할은 둘 다 항상 후보 0. 차이는 나머지 부모 후보 2개와 자식 변수 q개를 이득 순위로 고르는지(LLDT), 무작위로 고르는지(random_la)뿐임.
- 구현 확인(실행 전): 후보와 자식 변수를 모두 보면 LLDT와 같은 트리, parent_k 1이면 CART와 같은 트리, Look-ahead 노드마다 평가 후보 3개(`tests/test_lookahead_random.py`).
- 조건: 최종 비교와 같음(데이터셋 10종, 층화 5-fold × seed 3개, SECOM 전진 분할, 깊이 3 × 최소 잎 3 = 9개 조합 내부 검증 선택). CART와 LLDT도 같은 실행에서 다시 돌려 최종 비교와 같은지 확인함.
- 주 비교 (1개, 보정 없음): LLDT vs random_la. 평가 7종(LLDT 설계에 쓴 Wine Quality·Breast Cancer·SECOM 제외)의 데이터셋별 평균 Macro-F1, 양측 Wilcoxon. 7종이면 최소 p는 0.0156.
- 보조 (보정 없이 보고): 10종 전체, 각 모델 vs CART, 추가 분할 평가 횟수와 학습 시간의 비율(예산이 같은지 확인, 데이터셋별 중앙값), Look-ahead가 분할을 바꾼 노드 비율.
- 판단 규칙: 주 비교에서 LLDT가 높고 p < 0.05이면 H4 지지. 아니면 H4 기각으로 보고하고, 평균 차이와 승패를 함께 적음.
- 실행 점검: 설정 확인을 위해 Sonar·seed 42로 1회 실행함(15회). 이 결과는 분석에 쓰지 않음.
- 결과가 나온 뒤에는 모델과 비교를 바꾸지 않음.

## 합성 데이터 (`configs/exp_synthetic.yaml`) — 2026-12-15 추가, 실행 전 고정
질문: (1) 탐욕적 분할이 불리한 XOR 구조에서 무작위 탐색(SPT 계열, LLDT)이나 분할 점수 정규화가 CART보다 나은가? (2) SECOM에서 단일 트리가 불량을 거의 잡지 못한 원인은 불균형인가, 고차원인가, 둘의 결합인가?

- 데이터: `aspt_bench.datasets.make_synthetic_xor`, seed 0으로 고정 생성. x0, x1 ~ U(−1, 1), y = (x0 > 0) XOR (x1 > 0), n = 2000. 정답 레이블로 양성 비율을 맞춰 뽑은 뒤, 양성의 10%와 같은 개수의 음성을 서로 바꿔 레이블 잡음을 넣음(관측 양성 비율 유지, XOR 영역의 양성 비율 0.90).
- 조건 4개: `syn_base`(양성 50%, 무관 변수 1개), `syn_imbalanced`(6.6%), `syn_highdim`(50%, 무관 201개), `syn_secom_like`(6.6%, 무관 201개). 6.6%는 SECOM 불량 비율. 무관 변수 수는 SECOM(590개)보다 적지만 실행 시간을 고려해 정함.
- 모델·탐색 범위·검증: 최종 비교와 같은 11종(표 6의 7종, 축소 이득 CART, RBC-CART, sklearn CART, Random Forest), 층화 5-fold × seed 3개, 내부 검증 20%.
- 분석 (1) 효과 확인: `syn_base`에서 각 모델 vs CART의 평균 Macro-F1 차이와 15 run 승패. 주 관심은 SPT, LLDT, 축소 이득 CART, RBC-CART. 데이터셋이 하나이므로 15 run 쌍 Wilcoxon은 기술 통계로만 보고(run이 서로 독립이 아님). `syn_highdim`에서도 같은 비교를 보조로 보고.
- 분석 (2) SECOM 실패 분해: CART와 축소 이득 CART의 네 조건 Macro-F1, FNR, PR-AUC. 기본 임계값에서 FNR ≥ 0.9(SECOM 수준)이면 "무너짐"으로 보고, 불균형만·고차원만·둘 다 중 어느 조건에서 무너지는지 정리. 참고선은 모두 음성 기준선의 Macro-F1과, 정답 구조로 예측하는 Bayes 분류기의 성능.
- 판단: 조건마다 데이터셋이 하나이므로 유의성 주장은 하지 않고, 방향과 크기만 보고.
- 실행 점검: 실행 시간 확인을 위해 `syn_secom_like`·seed 42에서 CART·LLDT로 10회 실행함. 이 결과는 분석에 쓰지 않음.
- 결과가 나온 뒤에는 생성 규칙, 조건, 모델, 비교를 바꾸지 않음.

## 탐색 확률 0.5 이상 (`configs/exp_highp.yaml`) — 2026-12-15 추가, 실행 전 고정
질문: 기존 실험의 탐색 확률(0.1·0.2·0.3 중 검증 선택)이 너무 낮아 CART와 예측이 비슷했던 것인가? 확률을 0.5 이상으로 고정하면 CART와의 차이(성능, 예측 일치)가 어떻게 달라지는가? (12/15 지도교수 미팅 지적)

- 모델: CART, 고정 확률 SPT(p 0.5·0.7·1.0, 전체 후보), Selective(p 0.5·0.7·1.0, 최고 이득의 0.8배 이상 후보만), Adaptive와 ASPT(p_max 0.7). 확률은 모델마다 고정하고 깊이와 최소 잎만 검증으로 고름.
- 조건: 최종 비교와 같음(데이터셋 10종, 층화 5-fold × seed 3개, SECOM 전진 분할).
- 주 분석(기술 통계): 확률별 CART 대비 평균 Macro-F1 차이와 승패(평가 7종, 10종 함께 보고), 실제 무작위 분할 노드 비율, 루트가 무작위인 트리 비율. (실행기가 예측값을 저장하지 않아 CART와의 예측 일치율은 이 실험에서 보고하지 않음.)
- 보조 검정: 각 모델 vs CART, 평가 7종 양측 Wilcoxon, 8개 비교에 Holm 보정.
- 판단 규칙: 어떤 모델이든 Holm 보정 후 CART보다 높고 p < 0.05이면 "확률을 높이면 개선"으로 보고. 아니면 "확률을 높여도 개선되지 않음"으로 보고하고 확률에 따른 차이의 방향을 함께 적음.
- 실행 점검: Breast Cancer 앞 400개로 모델별 1회 학습 확인. 분석에 쓰지 않음.
- 결과가 나온 뒤에는 모델과 비교를 바꾸지 않음.

## 탐색 확률 하한 0.5 (`configs/exp_floor.yaml`) — 2026-12-16 추가, 실행 전 고정
질문: 노드별 탐색 확률에 하한 0.5를 두면(모든 노드에서 최소 50% 확률로 무작위 분할) CART보다 나아지는가? (12/15 지도교수 미팅 제안. exp_highp는 고정 확률과 상한 0.7만 보았고 하한은 보지 않았음.)

- 확률식: p_node = p_min + (p_max − p_min)(1 − m), p_min = 0.5 고정. p_min = 0이면 기존 Adaptive 식과 같음(기존 구현과 예측이 같음을 30개 조합에서 확인).
- 모델: CART, adaptive_floor05(전체 후보에서 무작위), aspt_floor05(최고 이득의 0.8배 이상 후보에서 무작위). p_max는 {0.6, 0.7, 0.8} 중 내부 검증으로 선택하여 다른 확률적 모델과 같은 27개 조합 예산을 씀. p_max = 1.0은 m이 대부분 0 근처라 거의 모든 노드가 무작위가 되므로(exp_highp의 확률 1.0과 사실상 같음) 넣지 않음.
- 교수님 안의 "상위 30% 후보"는 구현하지 않고, 기존 후보 제한(최고 이득의 0.8배 이상)을 그대로 씀. 차이는 결과 보고 시 밝힘.
- 조건: 최종 비교와 같음(데이터셋 10종, 층화 5-fold × seed 3개, SECOM 전진 분할).
- 주 분석(기술 통계): CART 대비 평균 Macro-F1 차이와 승패(평가 7종, 10종 함께 보고), 실제 무작위 분할 노드 비율, 루트가 무작위인 트리 비율, 선택된 p_max 분포.
- 보조 검정: 각 모델 vs CART, 평가 7종 양측 Wilcoxon, 2개 비교에 Holm 보정. 7종이면 최소 p가 0.016이므로 방향과 승패를 함께 봄.
- 판단 규칙: 어느 모델이든 Holm 보정 후 CART보다 높고 p < 0.05이면 "하한을 두면 개선"으로 보고. 아니면 "하한을 두어도 개선되지 않음"으로 보고하고 차이의 방향을 함께 적음.
- 결과가 나온 뒤에는 모델과 비교를 바꾸지 않음.

## RBC Look-ahead 독립 평가 (`configs/exp_rbc_la_independent.yaml`) — 2026-12-16 추가, 실행 전 고정

- 목적: 팀원 동결 모델 RBC_SLA_Reg(06_RBC_Lookahead.ipynb, 평가 7종 결과 확인 후에도 재선정하지 않은 모델)를 설계·평가에 쓰지 않은 OpenML 26종에서 평가함.
- 모델 코드: `scripts/build_rbc_la.py`가 노트북 정의를 원문 그대로 옮긴 `src/aspt/rbc_la.py`. 이식 확인은 `configs/exp_rbc_la_repro.yaml`(평가 7종)로, 팀원 보고서의 데이터셋별 CART 대비 차이와 비교함.
- 조건: 동결 설정 그대로(깊이 5·최소 잎 2 고정, K=2, D=2, λ=0.001, 하이퍼파라미터 탐색 없음). 분할·전처리는 `exp_independent_fixed`와 같음.
- 모델 8개: CART, CART_Reg(사후 가지치기), RBC_CART, RBC_CART_Reg, Gini_LA_Reg, RBC_LA, RBC_LA_Reg, RBC_SLA_Reg.
- 주 비교 (Macro-F1, 데이터셋 단위 양측 Wilcoxon, Holm 보정 2개):
  1. RBC_SLA_Reg vs CART
  2. RBC_SLA_Reg vs CART_Reg (Look-ahead가 같은 리프 벌점의 사후 가지치기보다 나은가)
- 함께 보고(기술 통계): 리프 수·평균 경로 길이의 CART 대비 비율(데이터셋별 중앙값), 학습 시간 비율, 승패, 95% bootstrap 신뢰구간.
- 보조(보정 전 p, 기술): 구성 요소 비교 — RBC 순위(RBC_LA_Reg vs Gini_LA_Reg), 리프 벌점(RBC_LA_Reg vs RBC_LA), 변수 선별(RBC_SLA_Reg vs RBC_LA_Reg), Look-ahead(RBC_LA_Reg vs RBC_CART_Reg).
- 판단 규칙: 주 비교 1이 Holm 후 유의하게 높으면 "독립 데이터에서 성능 개선". 유의하지 않으면 차이의 방향·크기와 리프 감소를 보고하고 "성능은 CART와 구별되지 않음"으로 씀. 주 비교 2가 유의하지 않으면 리프 감소는 사후 가지치기로 설명 가능한 것으로 해석함. 결과를 본 뒤 모델·설정을 바꾸지 않음.

## Look-ahead 확인 실험 (`configs/exp_la_search_ind.yaml`) — 2026-12-16 추가, 실행 전 고정

- 배경: 깊이 5·최소 잎 2 고정 조건의 독립 26종 순위(로컬 `exp_all_fixed_ind`, 사전 계획 밖의 탐색적 비교)에서 LLDT +2.59%p(23승 3패), RBC_LA +0.64%p(18승 7패)로 CART보다 높았음. 데이터셋 10종의 탐색 조건에서는 LLDT −0.12%p였으므로, 효과가 깊이 제한 때문인지 확인함.
- 조건: 독립 26종, `exp_independent`와 같은 분할·전처리·내부 검증. 세 모델 모두 깊이 {3, 5, 8} × 최소 잎 {2, 5, 10} 9개 조합에서 고름. LLDT는 기존 정의(K_c=3, β=1), RBC_LA는 팀원 동결 구성에서 리프 벌점만 뺀 것(K=2, D=2, λ=0, `RBCLATunable`).
- 주 비교 (Macro-F1, 데이터셋 단위 양측 Wilcoxon, Holm 보정 2개): ① LLDT vs CART ② RBC_LA vs CART.
- 함께 보고: 승패, 95% bootstrap 신뢰구간, 다클래스 3종(oml_14, oml_28, oml_40499)을 뺀 민감도, 선택된 깊이 분포, 학습 시간 비율.
- 판단 규칙: Holm 후 유의하게 높으면 "탐색 조건의 독립 데이터에서도 개선". 유의하지 않고 깊이 고정 조건에서만 높으면 "Look-ahead의 효과는 깊이 제한이 있을 때 나타남"으로 보고함. 결과를 본 뒤 모델·비교를 바꾸지 않음.
- 결과(2026-12-16, 서버 1170회): ① LLDT vs CART +0.87%p, 19승 7패, p = 0.0009, Holm p = 0.0019, 95% CI [+0.42, +1.32] ② RBC_LA vs CART +0.35%p, 19승 6패, p = 0.083, Holm p = 0.083, CI [+0.03, +0.69]. 다클래스 3종 제외 시 LLDT +0.72%p(16-7, Holm p = 0.013), RBC_LA +0.26%p(16-6, Holm p = 0.24). 선택 깊이 8 비율 CART 74%, LLDT 69%, RBC_LA 73%. 학습 시간 비(중앙값) LLDT 1.74, RBC_LA 1.33. CART는 `exp_independent`와 390/390 일치. 판단: LLDT는 "탐색 조건의 독립 데이터에서도 개선", RBC_LA는 "깊이 제한이 있을 때 나타남". 단, 가설이 깊이 고정 조건의 탐색적 순위에서 나왔음을 함께 밝힘.

## 모든 모델 탐색 조건 순위 (`configs/exp_all_search_ind_a∼f.yaml`) — 2026-12-16 추가, 탐색적 비교
- 목적: 깊이 고정 조건 순위(`exp_all_fixed_*`)가 깊이 제한 때문인지 보기 위해, 17개 모델을 독립 26종 탐색 조건에서 같은 분할로 다시 순위 매김. 사전 계획 밖의 보조 자료이며 주 비교·판단 규칙은 두지 않음.
- 조건: `exp_independent`와 같은 분할·전처리·내부 검증. 모든 모델이 깊이 {3, 5, 8} × 최소 잎 {2, 5, 10}에서 고름. 확률(p, p_max ∈ {0.1, 0.2, 0.3})과 λ·γ ∈ {0, 1, 5}는 최종 비교(10종)와 같은 범위로 함께 고름. RBC Look-ahead 계열과 사후 가지치기 모델은 리프 벌점 λ = 0.001(팀원 동결 값)을 두고 깊이·최소 잎만 고름(`*Tunable` 클래스, 기본값이면 원 클래스와 예측이 같음을 확인).
- 보고: 데이터셋별 평균 순위, CART 대비 차이·승패·p(미보정), 잎 수와 학습 시간 비, 다클래스 3종 제외 결과.
- 보완(2026-12-16, `configs/exp_la_search_10_a∼c.yaml`): 논문 표 3(데이터셋 10종)과 표 4(독립 26종)의 모델 구성이 달라, Look-ahead·잎 벌점 계열 6개(RBC_LA, RBC_LA_Reg, Gini_LA_Reg, RBC_SLA_Reg, CART_Reg, RBC_CART_Reg)를 10종 탐색 조건(`exp_final`과 같은 분할·검증·탐색 범위)으로 추가 실행함. 주 비교·판단 규칙 없이 표 3에 함께 보고함. CART는 `exp_final`과 일치 확인용.
- 결과(2026-12-16, 서버 1050회): CART는 `exp_final`과 150/150 일치. 17개 모델 Friedman p = 0.113, CART 대비 유의한 모델 없음. RBC_LA +0.44%p(5-5, p = 0.322), RBC_LA_Reg +0.29%p(7-3, p = 0.275, 잎 0.73배), RBC_SLA_Reg −0.18%p, CART_Reg −0.28%p.

## 변경 기록
- 2026-12-09: LLDT v2는 개발 단계의 변형으로 채택하지 않기로 팀이 결정. 깊이를 탐색하는 공통 조건에서 v1과 차이가 없었다(v2 vs v1 p = 0.922). 논문 비교 모델에서 제외하고, 위 'LLDT v2 채택 여부' 절은 기록으로만 남긴다.
- 2026-12-11: 정규화 1단계 결과(설계 3종 내부 검증 평균) λ 0.7449, α 0.7450, γ 0.7362, CART 0.7357. λ와 α의 차이가 0.001 이하라 규칙대로 λ를 선정. γ는 대부분 0이 선택됨. 2단계는 `configs/exp_reg_final.yaml` (보조 비교의 확률적 모델은 확률 3 × λ 3 = 81개 조합으로 예산이 커짐을 한계로 보고).
- 2026-12-11: VTE 1단계 결과(설계 3종 내부 검증 평균). 무작위 VTE: d2_k10 0.7513, d2_k5 0.7506, d1_k10 0.7424, d1_k5 0.7402, CART 0.7357 → d2_k10과 d2_k5의 차이가 0.001 이하라 규칙대로 비용이 작은 d2_k5 선정. Top-k VTE: d2_k3 0.7574, d1_k5 0.7423, d1_k3 0.7421 → d2_k3 선정. 2단계: `configs/exp_vte_final.yaml`.
- 2026-12-11: RBC 재선정 1단계 결과(설계 3종 내부 검증 평균). RUP_G5_HALF_B05 0.735245, RBC_G5 0.734877(차이 0.0004 ≤ 0.001 → 규칙상 β = 0인 RBC_G5 선정), RBC_G5_HALF 0.734182, RUP_G5_B05 0.733508, RBC_G2 0.731367, RUP_G2_B05 0.730339, 참고 CART 0.735720. 2단계는 `configs/exp_rbc_final.yaml`의 `rbc_g5`(γ 5 고정, 깊이·최소 잎 탐색).
