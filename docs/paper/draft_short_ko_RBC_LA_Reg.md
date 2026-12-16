# 단일 의사결정나무에서 적응형 확률 분할의 한계와 분할 점수 정규화

**Revisiting Probabilistic Splits for Single Decision Trees: From Node-Adaptive Exploration to Split-Score Regularization**

김유진, 한지빈, 정고운 (가천대학교 스마트팩토리전공)

YUJIN KIM, JIVIN HAN, AND GOUN JEONG (Smart Factory Major, Gachon University, Seongnam, Republic of Korea)

> 축약본 v1.0 (2026-12-16). 더블 칼럼 7∼8쪽 분량 기준. 세부 결과는 전체본(draft_ko.md)에 있다.

---

> 수정 초안 v2: I–IV장은 RBC-LA-Reg 잠정 설계를 반영하였다. 제목·초록 및 V–VII장의 기존 연구 결과는 보존하였으며 V장에 신규 검증 예정 절을 추가하였다. 기존 결과는, 신규 모델 결과 확정 후 정합성을 재검토해야 한다.

## 초록 (ABSTRACT)

Sparse Probabilistic Split(SPS)은 고정 확률로 무작위 분할을 섞어 탐욕적 분할의 근시안성을 완화하지만, 단일 트리에서는 효과가 일관되지 않았다. 본 연구는 단일 트리의 분할 선택을 개선하는 두 방향을 제안한다. 하나는 노드별 탐색(이득 격차로 탐색 확률을 정하는 Adaptive SPS, 상위 후보만 탐색하는 Selective SPS, 둘의 결합 ASPT, 제한적 Look-ahead)이고, 다른 하나는 작은 자식 노드의 지니 이득을 줄이는 분할 점수 정규화(축소 이득, RBC-CART)이다. 데이터셋 10종과 설계에 쓰지 않은 OpenML 데이터셋 26종에서 평가한 결과, 노드별 탐색은 CART와 유의한 차이가 없었고 탐색 확률을 0.5 이상으로 높이면 성능이 낮아졌다. 무작위 분할의 약 65%는 깊이 4 이상에서 일어나 예측을 거의 바꾸지 않았고, 루트 근처의 무작위 분할은 평균적으로 해로웠다. 독립 평가에서 고정 확률 SPS는 CART보다 0.70%p 낮았고(6승 20패), 축소 이득 CART는 거의 같은 크기의 트리로 0.12%p 높았다(17승 9패, Holm p = 0.134). 단일 트리에서는 탐색의 양보다 루트 근처의 분할 선택과 작은 노드의 점수 추정 오차를 다루는 것이 더 유망하다.

**INDEX TERMS** 의사결정나무, 확률적 분할, 적응형 탐색, 분할 점수 정규화, 제조 품질관리

**ABSTRACT (English)** Sparse Probabilistic Split (SPS) mixes random splits into greedy tree growth with a fixed probability, but its benefit for single trees has been inconsistent. We study two ways to improve split selection in single trees: node-wise exploration (Adaptive SPS, which sets the random-split probability from the gain gap of the top two features; Selective SPS, which draws random splits only from near-best candidates; their combination ASPT; and a limited look-ahead) and split-score regularization (a shrinkage gain and a bias-corrected score, RBC-CART, that discount the Gini gain of small children). On ten datasets and 26 OpenML datasets unused in design, node-wise exploration did not differ significantly from CART, and raising the exploration probability to 0.5 or more lowered performance. About 65% of random splits occurred at depth four or deeper, where they barely changed predictions, while random splits near the root were harmful on average. On the independent datasets, fixed-probability SPS was 0.70 pp below CART (6 wins, 20 losses), whereas the shrinkage gain was 0.12 pp above CART with trees of almost the same size (17 wins, 9 losses; Holm p = 0.134). For single trees, choosing splits near the root and correcting split-score error in small nodes appear more promising than tuning random exploration.

**INDEX TERMS** Decision trees, probabilistic splitting, adaptive exploration, split-score regularization, manufacturing quality control

---

## I. 서론 (INTRODUCTION)

정형 데이터에서는 여전히 트리 기반 모델이 딥러닝과 대등하거나 더 나은 성능을 보인다 [1], [2]. 그 가운데 단일 의사결정나무는 예측 근거를 분할 규칙의 경로로 보여 주고 추론 비용이 작아, 불량 판정의 근거를 엔지니어가 확인해야 하는 제조 품질관리에 적합하다 [3], [4]. 그러나 CART [4]는 각 노드에서 불순도를 가장 많이 줄이는 분할을 고르는 탐욕적 알고리즘이므로, 국소적으로 최적인 분할이 트리 전체에서는 최적이 아닐 수 있다. 최적 트리를 찾는 문제는 NP-Hard이다 [5].

Choi et al. [6]은 이를 완화하려고 각 노드에서 확률 $p$로 무작위 분할을 하는 Sparse Probabilistic Split(SPS)을 제안하였다. SPS의 앙상블(SPET)은 고차원·불균형 제조 데이터에서 경쟁력 있는 성능을 보였지만, 단일 트리(SPT)는 세 데이터셋 중 한 곳에서만 CART보다 나았다 [6].

기존의 확률적 분할 방식은 탐욕적 분할 이외의 후보를 탐색함으로써 CART의 국소적 분할 선택을 보완한다. 그러나 단일 의사결정나무에서 무작위 탐색의 증가가 반드시 일반화 성능 향상으로 이어지는 것은 아니다. 따라서 분할 후보의 품질과 해당 분할이 하위 트리에 미치는 영향을 함께 고려할 필요가 있다. 또한 작은 자식 노드에서는 분할 이득의 추정이 불안정할 수 있으며, 학습 오차만을 기준으로 트리를 성장시키면 구조적 복잡도가 증가할 수 있다. 이에 본 연구는 분할 후보의 품질 통제, 제한적 하위 트리 탐색 및 구조적 복잡도 정규화를 검토한다.

기존 실험(V-A–E)에서 무작위 분할의 약 65%는 깊이 4 이상에서 발생하였고 예측에 미치는 영향은 제한적이었다. 반면 루트 및 깊이 1의 무작위 분할은 평균적으로 성능을 낮추었다. 이러한 관찰을 근거로 상위 두 레벨에 후보 평가를 집중하는 D=2를 잠정 설정한다. 이는 최적 깊이에 대한 인과적 검증이 아니라 설계 동기이다.

연구질문은 다음과 같다(잠정).

- **Main RQ**: 분할 후보 품질 통제와 제한적 하위 트리 탐색을 통해 예측 성능을 유지하거나 개선하면서 트리 복잡도를 감소시킬 수 있는가?
- **RQ2**: 각 구성 요소가 예측 성능과 구조적 복잡도에 미치는 영향은 무엇인가?
- **RQ3**: 다양한 데이터셋 및 불균형 환경에서 일반화 성능을 유지하는가?
- **RQ4**: 추가 계산 비용은 얼마이며 이를 효과적으로 통제할 수 있는가?

주요 기여는 기존 실험에서 관찰한 분할 위치의 영향을 설계 근거로 삼아 분할 후보 품질 통제와 제한적 Lookahead를 결합한 학습 방법의 제안, 기존 CART의 cost-complexity 기준을 성장 중 후보 평가에 적용하는 방식, 공통 평가 환경에서의 성능·비용 비교 및 절제 연구를 통한 구성 요소별 효과 검증으로 설정한다. 신규 모델의 개선 효과는 최종 평가 이후 판단한다.

---

## II. 관련 연구 (RELATED WORK)

**무작위화와 SPS.** Random Forest [7]와 Extra Trees [8]는 무작위성을 앙상블의 다양성에 활용한다. SPS [6]는 확률 $p$로 무작위 분할을, 나머지 경우 탐욕적 분할을 수행한다. 단일 트리에서는 무작위 탐색이 일관된 성능 향상을 보장하지 않으므로 후보 품질과 추가 탐색 효과를 함께 고려할 필요가 있다.

**Look-ahead와 최적 트리.** Lookahead는 현재 분할뿐 아니라 후속 분할 결과를 고려한다. 한 단계 추가 탐색이 항상 더 좋은 트리를 생성하지는 않으며 [9], 후보 수와 탐색 깊이가 증가할수록 계산 비용이 증가한다. 계산 예산에 따라 탐색 범위를 조절하는 방법 [10]과 상위 영역을 집중 탐색하는 SPLIT [11]이 제안되었다. 혼합정수계획 [12] 및 분기한정·동적계획법 [13], [14]을 이용한 최적 트리 탐색과 달리, 본 연구는 제한된 상위 후보에 대해 하위 트리를 평가하는 방향을 검토한다.

**분할 점수의 편향.** 지니 이득은 자식 노드의 클래스 비율을 표본으로 추정하므로, 자식이 작을수록 이득이 과대추정된다 [15], [16]. 이를 통계 검정이나 보정으로 줄이는 방법 [15], [17]이 있고, XGBoost [18]와 LightGBM [19]은 이득을 표본 수와 L2 계수의 합으로 나누어 작은 노드의 이득을 줄인다. 단일 CART의 분할 점수에는 이런 정규화가 없다.

이러한 접근을 바탕으로 분할 후보의 추정 오차를 완화하는 축소 이득 및 표본 편향 보정 방식을 검토한다.

**트리 구조 정규화.** 분할 점수 정규화는 개별 후보의 평가 안정성을 높이는 반면, 구조 정규화는 트리의 크기와 복잡도를 직접 제한한다. 학습 오차와 리프 노드 수에 대한 비용을 함께 고려하면 불필요한 분할을 억제하고 간결한 트리를 유도할 수 있다 [4], [13]. CART의 cost-complexity 가지치기는 학습 위험과 리프 수의 가중합을 기준으로 성장한 트리의 부분 트리를 선택한다. 본 연구는 이 기존 기준을 성장 중 Lookahead 후보 비교에 활용한다.

---

## III. 방법론 (METHODOLOGY)

기존 모델은 공통 구현체를 사용한다. 제안 모델은 후보 평가, 추가 탐색 및 트리 성장 기준을 변경하는 방향으로 설계한다. 노드 데이터 $S$에서 변수 $j$의 인접 값 중점 가운데 양쪽 자식이 최소 잎 크기 이상인 것을 유효 후보 $T_j$로 두고, 각 후보의 지니 이득을 식 (1)로 계산한다.

$$\Delta(j, s) = \mathrm{Gini}(S) - \frac{|S_L|}{|S|}\mathrm{Gini}(S_L) - \frac{|S_R|}{|S|}\mathrm{Gini}(S_R) \tag{1}$$

변수별 최고 이득 $G_j = \max_{s \in T_j} \Delta(j,s)$를 내림차순으로 정렬한 1순위와 2순위 값을 $G_{(1)}$, $G_{(2)}$라 한다. CART는 $G_{(1)}$을 주는 분할을 고른다.

### A. 비교 방법

**CART 및 CART+CCP.** CART는 식 (1)의 최대 이득을 선택한다. CART+CCP는 동일한 성장 조건의 CART에 cost-complexity 가지치기를 적용하며, 가지치기 강도는 내부 검증에서 선정한다.

**SPT.** 확률 $p$로 유효 후보가 있는 변수 하나와 그 변수의 분할점 하나를 균일하게 고르고, $1-p$로 탐욕적 분할을 한다.

**Adaptive SPS.** 상위 두 변수의 이득 차이를 식 (2)으로 정규화하고 탐색 확률을 함께 정한다.

$$m = \mathrm{clip}\left(\frac{G_{(1)} - G_{(2)}}{G_{(1)} + \varepsilon},\ 0,\ 1\right),\qquad p_{\text{node}} = p_{\max}(1 - m) \tag{2}$$

$m$이 1에 가까우면 1순위 변수가 압도적인 노드이므로 탐색을 거의 하지 않고, 0에 가까우면 우열이 모호한 노드이므로 $p_{\max}$에 가깝게 탐색한다. 같은 변수의 인접 분할점끼리는 이득이 거의 같으므로 서로 다른 변수의 최고 이득을 비교한다. 유효 변수가 하나뿐이면 $p_{\text{node}} = 0$이다.

**Selective SPS.** 무작위 분할을 최고 이득 $G_{\max}$의 $\alpha$배 이상인 후보에서만 한다.

$$C_\alpha = \lbrace (j, s) : s \in T_j,\ \Delta(j, s) \ge \alpha G_{\max}\rbrace \tag{3}$$

$\alpha = 0$이면 SPT, $\alpha = 1$이면 CART에 가깝다. **ASPT**는 식 (2)로 탐색 여부를 정하고 식 (3) 안에서 무작위 분할을 한다. 즉 Adaptive가 빈도를, Selective가 범위를 맡는다.

**제한적 Look-ahead (LLDT).** 이득 상위 $K_c = 3$개 변수의 최적 분할만 후보로 두고, 각 후보의 가상 자식에서는 부모의 이득 순위 상위 $q = \max(3, \lceil\sqrt{d}\thinspace\rceil)$개 변수만 평가하여 식 (4)의 2단계 점수가 가장 큰 후보로 분할한다.

$$\text{Gain}_{\text{LA}}(c) = \Delta(c) + w_L G_L^{\ast} + w_R G_R^{\ast} \tag{4}$$

$G_L^{\ast}$, $G_R^{\ast}$는 가상 자식의 최고 이득, $w_L$, $w_R$는 자식 표본 비율이다. ASPT_LLDT는 ASPT에서 무작위 분할을 하지 않는 경로만 LLDT로 바꾼다.

정규화 점수는 후보마다 클래스 수에 비례하는 연산만 더하므로, 노드별 탐색과 마찬가지로 노드 비용 $O(dn\log n)$의 차수를 바꾸지 않는다. LLDT는 노드마다 $O(K_c n\sqrt d)$의 평가가 추가된다.

**분할 점수 정규화.**

**축소 이득.** 지니 이득은 각 자식의 클래스 비율 $\mathbf p_L$, $\mathbf p_R$가 부모 $\mathbf p$와 다른 정도의 합 $w_L\lVert\mathbf p_L - \mathbf p\rVert^2 + w_R\lVert\mathbf p_R - \mathbf p\rVert^2$으로 쓸 수 있다. 표본이 적은 자식의 비율 추정은 불확실하므로 각 항에 신뢰도 $n_L/(n_L+\gamma)$, $n_R/(n_R+\gamma)$를 곱하고 정리하면 식 (5)를 얻는다.

$$\text{Gain}_\gamma = \Delta(j, s)\thinspace R_\gamma,\qquad R_\gamma = \frac{n_R}{n}\cdot\frac{n_L}{n_L+\gamma} + \frac{n_L}{n}\cdot\frac{n_R}{n_R+\gamma} \tag{5}$$

$\gamma = 0$이면 지니 이득과 같고, 자식이 작거나 분할이 불균형할수록 축소가 강해진다. 이 점수는 최적성이 증명된 추정량이 아니라 휴리스틱 정규화이다.

**편향 보정 (RBC-CART).** 다항 표본 가정에서 지니 이득의 표본 편향 추정량 $\hat B = w_L w_R\left(\frac{\text{Gini}_L}{n_L-1} + \frac{\text{Gini}_R}{n_R-1}\right)$을 빼면 불편추정량이 된다 [16]. 이를 식 (5)와 결합한다.

$$\text{Gain}_{\gamma,\eta} = \Delta(j, s)\thinspace R_\gamma - \eta \hat B \tag{6}$$

### B. 제안 방법 (RBC-LA-Reg, 잠정)

**RBC 기반 후보 선정.** 기존 RBC-CART는 식 (6)으로 최종 분할을 선택한다. 신규 후보 RBC-LA-Reg에서는 RBC 점수를 상위 $K$개 후보의 우선순위 선정에 사용하고, 하위 트리 평가 결과로 최종 분할을 결정한다.

**Limited Lookahead.**

기존 LLDT는 자식 노드의 최고 이득을 이용한 식 (4)의 2단계 평가를 수행한다. 신규 방식은 상위 $K$개 분할 후보 각각에 대해 남은 허용 깊이까지 Gini 기반 탐욕적 가상 하위 트리를 성장시키고 목적함수를 비교한다. 추가 탐색은 상위 $D$개 레벨에 제한하며 그 아래에서는 탐욕적으로 성장시킨다. 잠정 설정은 $K=2$, $D=2$(루트와 깊이 1), 최대 깊이 5이다.

**Cost-complexity 기반 후보 평가 (Leaf Regularization).**

CART [4]의 cost-complexity 기준과 동일한 형태의 목적함수를 성장 중 가상 하위 트리 후보 평가에 사용한다. 목적함수 자체는 신규 정규화가 아니며, 성장 후 가지치기 대신 분할 선택과 중단 결정에 활용하는 것이 제안 방식의 차이이다.

$$J(T)=\frac{E(T)}{N}+\lambda S(T) \tag{7}$$

$E(T)$는 평가 하위 트리의 학습 오분류 수, $N$은 전체 학습 fold의 표본 수, $S(T)$는 하위 트리의 리프 수, $\lambda$는 정규화 강도이다. 현재 노드를 리프로 처리하는 비용이 분할 유지 비용보다 작거나 같으면 추가 분할을 수행하지 않는다. 잠정 설정은 $\lambda=0.001$이다.

**Feature Screening (채택 검토 중).**

가상 하위 트리의 탐색 비용을 줄이기 위해 부모 노드의 변수별 최대 Gini Gain을 기준으로 상위 $q$개 변수를 선정한다. 동일 노드의 모든 가상 하위 트리에 공통 변수 집합을 적용하며 실제 분할 후보 생성과 최종 트리 성장에는 전체 변수를 사용한다.

$$q=\lceil\sqrt p\rceil \tag{8}$$

$p$는 전체 특성 수이다. 최종 채택 여부와 설정은 구현 및 실험 결과에 따라 확정한다.

**통합 절차.** 상위 D개 레벨에서 RBC 점수로 후보를 선정하고, 각 후보의 가상 하위 트리를 성장시켜 cost-complexity 목적함수를 비교한다. 리프 유지 비용과도 비교하여 분할 여부를 결정한다. Feature Screening은 채택 시 가상 탐색에만 적용한다.

---

## IV. 실험 설계 (EXPERIMENTAL SETUP)

**데이터.** 제조·산업 데이터 5종과 일반 분류 데이터 5종을 사용한다(표 2). 이진 분류에서는 불량·위험·소수 클래스를 양성으로 둔다. 신규 모델의 구조 및 주요 파라미터는 SECOM, Wine Quality, Breast Cancer의 설계용 3종에서 결정하고 나머지 7종에서 평가하는 것을 잠정 계획으로 한다. 기존 모델의 독립 OpenML 데이터셋 26종 결과는 별도로 제시하며 신규 모델의 독립 평가는 아직 확정되지 않았다.

**비교 모델.** 기존 모델의 구성은 표 1과 같다. 신규 RBC-LA-Reg는 잠정 제안 모델로 추가 평가할 예정이다.

**표 1. 비교 모델 구성**

| 모델 | 탐색 빈도 | 탐색 범위 | 분할 점수 |
|---|---|---|---|
| CART | 없음 | — | 지니 이득 |
| CART+CCP | 없음 | 성장 후 가지치기 | 지니 이득 및 cost-complexity |
| SPT [6] | 고정 $p$ | 전체 후보 | 지니 이득 |
| Adaptive SPT | 노드별 $p_{\text{node}}$ | 전체 후보 | 지니 이득 |
| Selective SPT | 고정 $p$ | $C_\alpha$ | 지니 이득 |
| ASPT | 노드별 $p_{\text{node}}$ | $C_\alpha$ | 지니 이득 |
| LLDT | 없음 (제한적 Look-ahead) | — | 2단계 이득 |
| ASPT_LLDT | 노드별 $p_{\text{node}}$ | $C_\alpha$ | 탐욕 경로에서 2단계 이득 |
| 축소 이득 CART | 없음 | — | 식 (5) |
| RBC-CART | 없음 | — | 식 (6) |
| RBC-LA | 상위 D개 레벨 | 상위 K개 후보 | RBC 및 하위 트리 평가 |
| RBC-LA-Reg | 상위 D개 레벨 | 상위 K개 후보 | RBC 및 cost-complexity |

**표 2. 데이터셋 10종 (전처리 후)**

| 데이터셋 | 표본 | 변수 | 양성 비율 |
|---|---|---|---|
| SECOM [20] | 1,567 | 590 | 6.6% |
| Wine Quality [21] | 5,320 | 12 | 37.4% |
| Steel Plates [22] | 1,941 | 27 | 7클래스 |
| Seismic Bumps [23] | 2,584 | 18 | 6.6% |
| Hydraulic [24] | 2,205 | 136 | 49.0% |
| Breast Cancer [25] | 569 | 30 | 37.3% |
| Ionosphere [26] | 351 | 34 | 35.9% |
| Sonar [27] | 208 | 60 | 46.6% |
| QSAR Biodeg. [28] | 1,055 | 41 | 33.7% |
| Diabetic Ret. [29] | 1,151 | 19 | 53.1% |

**프로토콜.** 층화 5-fold 교차검증을 seed 3개(42, 123, 2026)로 반복한다. SECOM은 측정 시각 순서를 지키는 전진 분할(5 fold)을 쓴다 [30]. 결측률 50% 초과 변수 제거, 상수 변수 제거, 중앙값 대체는 학습 fold에서만 계산한다. 기존 모델의 하이퍼파라미터는 학습 fold의 20%를 내부 검증으로 떼어 Macro-F1로 고른다. 깊이 {3, 5, 8} × 최소 잎 {2, 5, 10}에 모델별 계수 하나(탐색 확률 $p$ 또는 $p_{\max}$ ∈ {0.1, 0.2, 0.3} [6], 축소 이득의 $\gamma$ ∈ {0, 1, 5})를 더해 모든 확률적·정규화 모델이 같은 27개 조합 예산을 쓴다. $\alpha$ = 0.8, RBC-CART의 ($\gamma$, $\eta$) = (5, 1)은 고정한다. 모든 모델의 분할 기준은 지니로 통일하였다.

신규 모델은 동일한 데이터 분할과 전처리를 적용하고 깊이 및 최소 리프 표본 수를 통제한 조건에서 비교할 예정이다. CART+CCP의 가지치기 강도는 학습 fold 내부 검증에서 선정하고 시험 fold는 사용하지 않는다. 신규 모델의 HP 탐색 여부와 예산, CCP의 후보 범위 및 성능 유지 판단 기준은 최종 확정 후 명시한다.

**평가와 통계.** 핵심 지표는 시험 Macro-F1이며, 기존 FNR 및 seed 간 표준편차와 함께 신규 평가에서는 Minority F1을 검토한다. 구조적 복잡도는 리프 수, 최대 깊이 및 평균 예측 경로 길이로, 계산 효율성은 학습 시간과 분할 후보 평가 횟수로 비교할 예정이다. 데이터셋 단위 Wilcoxon 부호 순위 검정과 Friedman 검정 [31], 유의수준 0.05 및 Holm 보정을 적용한다.

**기존 제조 조건 실험.** 제조·산업 데이터에서 학습 fold의 불량 비율을 5%·2%로 낮춘 학습 불균형과, 시험 데이터에 6가지 결손(무작위 셀 누락, 변수 단절, 시간 구간 장애, 센서 포화, 중요 변수 고장, 센서 그룹 고장)을 주입한 조건을 평가한다. 결손 마스크는 모든 모델에 같게 주어지며 해시로 확인하였다. 모든 실험은 같은 서버(AMD Ryzen 9 9950X, 단일 스레드)에서 실행하였다.
 위 강건성 결과는 기존 모델에 한하며 신규 모델의 평가 여부는 확정 후 명시한다.

**Ablation Study.** 분할 점수 정규화, Lookahead, Leaf Regularization 및 Feature Screening의 적용 여부를 변경한 모델을 동일 조건에서 비교하여 예측 성능, 구조적 복잡도 및 계산 비용에 대한 각 요소의 효과를 검토할 예정이다.

---

## V. 실험 결과 (RESULTS)

V-A–E는 기존 모델의 선행 실험 결과이며 신규 모델의 설계 근거로 활용한다. 신규 연구질문에 대한 검증은 V-F–I에 별도로 배치한다. 아래 신규 결과는 아직 확정되지 않았다.

### A. 데이터셋 10종에서의 비교

**표 3. 데이터셋 10종의 시험 Macro-F1 요약 (CART 대비는 10종 기준)**

| 모델 | 10종 평균 | 평가 7종 평균 | 평균 순위 | CART 대비 | 승-패 | p |
|---|---|---|---|---|---|---|
| CART | 0.7403 | 0.7544 | 4.7 | — | — | — |
| SPT | 0.7349 | 0.7485 | 6.4 | −0.53%p | 3-7 | 0.193 |
| Adaptive SPT | 0.7368 | 0.7520 | 5.4 | −0.34%p | 4-6 | 0.447 |
| Selective SPT | 0.7380 | 0.7516 | 5.8 | −0.23%p | 2-8 | 0.105 |
| ASPT | 0.7381 | 0.7516 | 5.8 | −0.22%p | 2-8 | 0.225 |
| LLDT | 0.7391 | 0.7502 | 4.7 | −0.12%p | 5-5 | 0.695 |
| ASPT_LLDT | 0.7394 | 0.7521 | 4.7 | −0.09%p | 6-4 | 0.846 |
| 축소 이득 CART | 0.7432 | 0.7578 | 4.1 | +0.29%p | 8-2 | 0.193 |
| RBC-CART | **0.7459** | **0.7590** | **3.4** | +0.56%p | 7-3 | 0.160 |

p는 보정 전 값이다. 참고로 Random Forest의 10종 평균은 0.7757이다.

단일 트리 8종(표 3의 앞 7종과 scikit-learn CART [32])의 차이는 유의하지 않았다(Friedman χ² = 6.13, p = 0.524). 노드별 탐색 5종은 모두 CART와 유의한 차이가 없었고(Holm 보정, 비교 5개), 데이터셋마다 최고 모델이 달랐다. 학습 안정성에서는 고정 확률 SPT의 seed 간 편차가 CART보다 컸다(8/10 데이터셋, p = 0.037). 두 정규화 모델은 평균과 순위가 가장 좋았지만 유의하지 않았고, RBC-CART의 평가 7종 개선은 대부분 Sonar 한 곳(+3.5%p)에서 나왔다.

### B. 독립 데이터셋 26종에서의 최종 후보 비교

OpenML-CC18 중 수치형 특성만 있고 행 200∼20,000개, 특성 2∼200개인 데이터셋에서, 같은 출처의 중복과 기존 10종과 관련된 데이터를 빼고 26종을 골랐다. 선정에 모델 성능은 쓰지 않았다. 같은 특성 벡터가 반복되는 16종은 그룹 단위로 분할하였다. 주 비교는 축소 이득 CART와 RBC-CART 각각의 CART 대비 비교 2개이다.

**표 4. 독립 데이터셋 26종의 시험 Macro-F1**

| 모델 | 평균 | CART 대비 | 승-패 | p | Holm p | 잎 수 (CART 대비) |
|---|---|---|---|---|---|---|
| 축소 이득 CART | **0.7341** | +0.12%p | 17-9 | 0.067 | 0.134 | 1.04배 |
| RBC-CART | 0.7339 | +0.11%p | 12-14 | 0.708 | 0.708 | 1.15배 |
| CART | 0.7328 | — | — | — | — | 1 |
| SPT | 0.7259 | −0.70%p | 6-20 | 0.011† | — | 1.08배 |

†보조 비교, 보정 전. 잎 수는 데이터셋별 중앙값.

두 주 비교는 모두 유의하지 않았다. 축소 이득 CART의 95% bootstrap 신뢰구간은 [−0.06, +0.29]%p로 효과는 작지만, 데이터셋을 하나씩 빼도 차이가 항상 양수였다(+0.10∼+0.19%p). 고정 확률 SPT는 CART보다 낮았고 축소 이득 CART보다도 0.82%p 낮았다(6승 20패, 보정 전 p = 0.004). RBC-CART의 개선은 설계 데이터의 깊이 고정 조건에서 +0.9∼1.0%p였지만 평가 7종에서 +0.46%p, 독립 26종에서 +0.11%p로 줄어, 같은 데이터로 설계와 평가를 반복하면 효과가 부풀 수 있음을 보여 주었다.

### C. 절제 연구와 탐색 강도

**표 5. 절제 연구와 높은 탐색 확률 (시험 Macro-F1 차이)**

| 비교 | 조건 | 차이 | 승-패 | p |
|---|---|---|---|---|
| ASPT vs Adaptive SPT (후보 제한) | 10종 | +0.12%p | 6-4 | 0.492 |
| ASPT vs Selective SPT (노드별 확률) | 10종 | +0.01%p | 5-5 | 0.846 |
| ASPT_LLDT vs ASPT (Look-ahead) | 10종 | +0.13%p | 7-3 | 0.557 |
| Adaptive vs Matched SPT (탐색량 같음) | 10종, 깊이 5 | +0.23%p | 3/10 | 1.000 |
| LLDT vs 무작위 후보 Look-ahead | 평가 7종 | −0.07%p | 2-5 | 0.578 |
| 축소 이득 vs CART (깊이·잎 고정) | 평가 7종 | +0.17%p | 4-2 | 0.688 |
| SPT $p$ = 0.5 / 0.7 / 1.0 vs CART | 평가 7종 | −3.68 / −6.32 / −15.46%p | 각 0-7 | 각 0.016 |
| Selective $p$ = 0.5 / 0.7 / 1.0 vs CART | 평가 7종 | −0.88 / −0.64 / −0.57%p | 1-6 / 2-5 / 2-5 | 0.047 / 0.109 / 0.469 |
| Adaptive / ASPT $p_{\max}$ = 0.7 vs CART | 평가 7종 | −4.77 / −0.59%p | 0-7 / 2-5 | 0.016 / 0.219 |

"3/10"은 앞 모델이 더 높은 데이터셋 수이다. 높은 탐색 확률 8개 비교는 Holm 보정 후 모두 유의하지 않다(최소 Holm p = 0.125).

**구성 요소.** 노드별 탐색의 어느 요소도 유의한 추가 효과가 없었다. Matched SPT는 Adaptive SPT 트리의 평균 $p_{\text{node}}$를 고정 확률로 쓰는 SPT로, 두 모델은 성능과 안정성(std_seed 차이 +0.0001, p = 1.000) 모두 같았다. 노드별 배분이 효과를 내지 못한 이유는 $m$의 분포에 있다. Adaptive 트리 3,035개 노드에서 $m$의 중앙값은 0.092로, $p_{\text{node}}$가 대부분 $p_{\max}$에 가까웠다. 후보 제한은 무작위 분할의 이득을 최고 이득 대비 18%에서 93%로 높였지만 성능은 바뀌지 않았고, 이득 순위로 고른 Look-ahead 후보는 같은 예산의 무작위 후보보다 낫지 않았다. 축소 이득 CART는 깊이·최소 잎을 CART와 같게 고정해도 개선의 약 절반(+0.17%p)이 남았다.

**탐색 강도.** 선행연구 범위(0.1∼0.3)의 탐색이 너무 약했을 가능성을 확인하려고 확률을 0.5∼1.0으로 고정하였다. 실제 무작위 분할 노드는 49∼100%로 충분히 늘었지만, 모든 모델이 CART보다 낮았다. 전체 후보에서 고르면 확률에 비례해 손해가 커졌고, 최고 이득에 가까운 후보로 제한하면 손해는 작았지만 확률 1.0에서도 CART를 넘지 못했다. 즉 CART와 비슷했던 것은 탐색이 약해서가 아니다.

**기존 연구의 Main RQ에 대한 답.** 노드별 탐색은 일반화 성능과 학습 안정성 모두에서 CART와 SPT보다 유의하게 낫지 않았다. 분할 점수 정규화는 독립 데이터에서 CART보다 0.12%p 높았지만 유의하지 않았다.

### D. 무작위 분할의 위치와 노드 특성 (기존 RQ2)

V-A와 같은 fold와 하이퍼파라미터로 트리를 다시 학습하여 같은 fold의 CART 트리와 노드 단위로 비교하였다. 실제 무작위 분할은 분할 노드의 15∼21%였고(Adaptive SPT 15.2%, SPT 20.1%), 그 결과 CART와 같은 분할 노드는 42∼51%뿐이었다. 그런데도 시험 예측은 92∼93%가 CART와 같았다. 노드가 무작위로 분할될 비율은 깊이와 관계없이 비슷하지만 깊을수록 노드가 많으므로, 무작위 분할의 약 65%가 깊이 4 이상에 있었고 루트는 2%뿐이었다(그림 1). 표본이 적은 깊은 노드의 분할은 예측을 거의 바꾸지 않는다. 모델 seed만 30개로 바꾸어도 27∼30개의 서로 다른 트리가 나왔으므로, 이는 난수 처리의 문제가 아니다.

![무작위 분할의 깊이 분포](../analysis/tree_compare/fig1_random_depth.png)

**그림 1.** 확률적 모델 4종(SPT, Adaptive SPT, Selective SPT, ASPT)의 깊이별 무작위 분할 분포.

**표 6. 가장 얕은 무작위 분할의 위치별 성능 (확률적 모델 4종, 600 run)**

| 가장 얕은 무작위 분할 | run 수 | CART 대비 Macro-F1 | CART와 예측 일치 |
|---|---|---|---|
| 루트 | 81 | −1.19%p | 87.6% |
| 깊이 1 | 152 | −0.79%p | 90.0% |
| 깊이 2 | 169 | +0.00%p | 93.5% |
| 깊이 3 이상 | 141 | +0.16%p | 95.0% |
| 없음 | 57 | −0.12%p | 99.1% |

루트나 깊이 1의 무작위 분할은 트리 구조를 거의 다 바꾸고 평균적으로 성능을 낮추었다(표 6). 다만 이런 run의 40%는 CART보다 높았으므로(평균 +2.08%p), 문제는 이로운 경우와 해로운 경우를 구분하지 않고 받아들이는 데 있다. 이는 관찰된 경향이며 위치를 직접 조작한 인과 검증은 아니다. 반면 정규화된 분할 점수는 무작위성 없이 분할 노드의 약 26%를 바꾸었는데, 처음 달라진 노드는 대부분 깊이 1∼3이었고 루트가 바뀐 경우는 150 run 중 1회였다. 축소 이득 CART에서 깊이 1∼3부터 달라진 run은 CART보다 평균 +0.49∼+0.71%p 높았다.

노드 특성으로는 탐색이 유익한 노드를 가려낼 수 없었다. 깊이 5 트리의 노드 1,786개에서 제한적 Look-ahead로 분할이 개선되는 노드는 38.2%였지만, 이득 차이·최고 이득·불순도·깊이·표본 수 등 11개 특성의 판별력은 최대 AUC 0.58이었다. $m$은 가정과 반대 방향이었다(AUC 0.459). $m$이 대부분 0에 가까운 것은 상관된 변수 때문이다. 2위 변수의 최적 분할이 1위와 거의 같은 노드가 Breast Cancer에서 80%, SECOM에서 68%였다. 반지름·둘레·넓이처럼 같은 정보를 가진 변수가 2위에 오면 1위가 압도적이어도 $m$은 0에 가깝다.

**기존 연구의 RQ2에 대한 답.** 노드 특성으로는 탐색이 유익한 노드를 가려낼 수 없었고, 효과를 가른 것은 트리 안의 위치였다.

### E. 강건성과 계산 비용 (기존 RQ3, RQ4)

**표 7. 결손 조건의 Macro-F1 변화와 계산 비용 (제조·산업 5종 / 데이터셋 10종)**

| 모델 | 결손 평균 변화 | 중요 변수 고장 | 센서 그룹 고장 | 학습 시간 (CART 대비) | 잎 수 (CART 대비) |
|---|---|---|---|---|---|
| CART | −0.065 | −0.108 | −0.073 | 1 | 1 |
| SPT | −0.064 | −0.110 | −0.079 | 1.12배 | 1.16배 |
| Adaptive SPT | −0.063 | −0.116 | −0.069 | 1.11배 | 1.13배 |
| Selective SPT | −0.064 | −0.109 | −0.065 | 1.06배 | 1.04배 |
| ASPT | −0.064 | −0.109 | −0.064 | 1.08배 | 1.06배 |
| LLDT | −0.061 | −0.109 | −0.055 | 1.57배 | 1.01배 |
| ASPT_LLDT | −0.061 | −0.106 | −0.049 | 1.54배 | 1.11배 |
| 축소 이득 CART | −0.064 | −0.098 | −0.067 | 1.17배 | 1.11배 |
| RBC-CART | −0.065 | −0.104 | −0.073 | 1.43배 | 1.15배 |
| Random Forest (참고) | −0.032 | −0.055 | −0.016 | 3.37배 | 297배 |

결손 변화는 결손 없음 대비 Macro-F1 차이를 데이터셋과 결손 비율에 대해 평균한 값이고, 비용은 데이터셋별 중앙값이다.

**강건성.** 단일 트리는 결손에 비슷하게 반응하였다(Friedman p = 0.579). 정규화는 강건성을 해치지 않았고, Look-ahead 모델은 센서 그룹 고장에서 하락이 작았다. 가장 큰 하락은 상위 분할 변수를 잃는 중요 변수 고장에서 나타났다. 기본 조건의 FNR은 불량이 드문 SECOM과 Seismic Bumps에서 모든 모델이 0.90 이상이었고, SECOM은 임계값을 조정해도 자체 구현 단일 트리가 0.95 이상이었다. 학습 불균형(5%·2%)에서 노드별 탐색과 CART의 차이는 유의하지 않았고(p = 0.646), 축소 이득 CART는 Macro-F1(+0.38%p, p = 0.047)과 FNR(−0.60%p, p = 0.031)이 나았지만 Holm 보정 후에는 유의하지 않았다.

**비용.** 노드별 탐색의 추가 학습 비용은 1.1배 안팎으로, 정책 자체가 아니라 트리 모양의 변화에서 생긴다. LLDT는 약 1.5배였고, 정규화 점수는 독립 26종에서 축소 이득 CART 1.10배, RBC-CART 1.40배였다. 모든 단일 트리의 잎 수는 CART의 1.01∼1.16배로, 해석 가능성은 사실상 같았다.

**기존 연구의 RQ3, RQ4에 대한 답.** 제안 방법은 결손과 불균형에서 기존 단일 트리와 같은 수준으로 반응했고 불량 미탐지율을 낮추지는 못했다. 추가 학습 비용은 CART의 1.1∼1.6배였다.

---

### F. 신규 모델의 성능 및 복잡도 (Main RQ)

CART 및 CART+CCP 대비 Macro-F1, 리프 수, 깊이, 평균 경로 길이 비교 예정.

### G. 신규 모델의 구성 요소별 절제 연구 (RQ2)

RBC, Lookahead, cost-complexity 및 Screening의 효과 비교 예정.

### H. 신규 모델의 일반화 및 불균형 성능 (RQ3)

평가 데이터셋별 Macro-F1 및 Minority F1 비교 예정. 추가 강건성 실험 범위는 미확정이다.

### I. 신규 모델의 계산 비용 (RQ4)

학습 시간 및 후보 평가 횟수 비교 예정.

---

## VI. 토의 (DISCUSSION)

**탐색의 효과가 제한된 이유.** Adaptive SPS는 상위 후보의 우열이 모호한 노드에서 탐색이 유익하다고 가정했지만, $m$은 모호함보다 상관된 변수의 존재를 측정하였다. 탐색량을 맞추면 노드별 배분의 효과가 없었고 노드 특성 11개의 판별력도 낮았으므로, 문제는 특정 신호가 아니라 노드의 국소 정보만으로 탐색의 효과를 예측하려는 접근에 있다. 효과는 노드의 위치에서 갈렸다. 깊은 노드의 무작위 분할은 예측을 거의 바꾸지 않고, 루트 근처의 무작위 분할은 트리 전체를 바꾸어 평균적으로 해로웠다. 탐색 확률을 높이면 이 해로운 분할도 함께 늘어 성능이 더 낮아졌다. 독립 평가에서 고정 확률 SPT가 CART보다 낮았던 결과(6승 20패)는, SPS의 일관된 개선이 앙상블에서 나타났다는 원 연구 [6]와 함께, SPS의 효과가 개별 트리가 아니라 앙상블의 다양성에서 온다는 해석과 맞는다.

**분할 점수 정규화의 의미.** 무작위 분할은 어느 분할을 바꿀지 고르지 못하지만, 축소 이득은 작은 자식으로 이득이 과대추정되는 분할을 체계적으로 불리하게 만든다. 이는 지니 이득의 표본 편향 [15], [16]과 부스팅의 L2 정규화 [18]와 같은 관점이며, 실제로 루트를 두고 중간 깊이의 분할을 바꾸었다. 다만 트리를 작게 만들지는 않았고(잎 4∼15% 증가) 효과도 작았으므로, CART를 대체하기보다 내부 검증으로 켜고 끌 수 있는 저비용 선택지로 보는 것이 타당하다.

**한계.** 첫째, 데이터셋 10종과 26종으로는 0.1%p 수준의 효과를 확정할 검정력이 부족하다. 둘째, 평가 7종의 기존 결과는 설계 전에 알려져 있었으므로 10종의 결과는 탐색적으로 해석해야 한다. 셋째, 하이퍼파라미터를 단일 검증 분할로 골라 작은 데이터에서는 선택의 변동이 컸다. 넷째, 분할 기준은 지니만 검토하였다.

**향후 연구.** 루트 근처의 선택이 성능을 좌우하므로, 위쪽 몇 단계에서만 후보를 비교하고 그 아래는 탐욕적으로 분할하는 방식(SPLIT [11]과 같은 방향)과, 반복 교차검증처럼 변동이 작은 선택 기준을 검토할 수 있다. 분할 점수 쪽에서는 지니 외의 지표와 잎 수·깊이에 직접 벌점을 두는 정규화, 그리고 앙상블과의 결합이 후속 과제이다.

---

## VII. 결론 (CONCLUSION)

본 연구는 단일 의사결정나무의 분할 선택을 개선하는 노드별 탐색과 분할 점수 정규화를 제안하고, 공통 평가 환경과 독립 데이터셋 26종에서 평가하였다. 노드별 탐색은 CART와 고정 확률 SPS보다 성능과 안정성 모두에서 유의하게 낫지 않았고, 탐색 확률을 높이면 오히려 낮아졌다. 탐색의 효과는 노드 특성이 아니라 위치에서 갈렸다. 무작위 분할의 대부분은 깊은 노드에서 일어나 예측을 거의 바꾸지 않았고, 루트 근처의 무작위 분할은 평균적으로 해로웠다. 분할 점수 정규화는 무작위성 없이 중간 깊이의 분할을 바꾸어, 거의 같은 크기의 트리로 CART와 같거나 약간 높은 성능을 냈다(+0.12%p, 유의하지 않음). **단일 트리의 일반화를 높이려면 무작위 탐색의 빈도와 범위를 조절하기보다, 루트 근처의 분할을 잘 고르고 작은 노드에서 과대추정되는 분할 점수를 바로잡는 방향이 더 유망하다.**

---

## 참고문헌 (REFERENCES)

[1] L. Grinsztajn, E. Oyallon, and G. Varoquaux, "Why do tree-based models still outperform deep learning on typical tabular data?" in *Proc. NeurIPS*, 2022, pp. 507–520.
[2] R. Shwartz-Ziv and A. Armon, "Tabular data: Deep learning is not all you need," *Inf. Fusion*, vol. 81, pp. 84–90, 2022.
[3] J. R. Quinlan, "Induction of decision trees," *Mach. Learn.*, vol. 1, no. 1, pp. 81–106, 1986.
[4] L. Breiman, J. H. Friedman, R. A. Olshen, and C. J. Stone, *Classification and Regression Trees*. Belmont, CA, USA: Wadsworth, 1984.
[5] L. Hyafil and R. L. Rivest, "Constructing optimal binary decision trees is NP-complete," *Inf. Process. Lett.*, vol. 5, no. 1, pp. 15–17, 1976.
[6] J. Choi, Y. Lee, E. Yun, and G. Lee, "Sparse probabilistic splits for tree ensembles: A tunable regularizer for stable generalization on tabular data," *IEEE Access*, vol. 14, pp. 7430–7442, 2026, doi: 10.1109/ACCESS.2026.3651790.
[7] L. Breiman, "Random forests," *Mach. Learn.*, vol. 45, no. 1, pp. 5–32, 2001.
[8] P. Geurts, D. Ernst, and L. Wehenkel, "Extremely randomized trees," *Mach. Learn.*, vol. 63, no. 1, pp. 3–42, 2006.
[9] S. K. Murthy and S. Salzberg, "Lookahead and pathology in decision tree induction," in *Proc. 14th Int. Joint Conf. Artif. Intell. (IJCAI)*, 1995, pp. 1025–1032.
[10] S. Esmeir and S. Markovitch, "Anytime learning of decision trees," *J. Mach. Learn. Res.*, vol. 8, pp. 891–933, 2007.
[11] V. Babbar, H. McTavish, C. Rudin, and M. Seltzer, "Near-optimal decision trees in a SPLIT second," in *Proc. 42nd Int. Conf. Mach. Learn. (ICML)*, PMLR, vol. 267, 2025, pp. 2114–2175.
[12] D. Bertsimas and J. Dunn, "Optimal classification trees," *Mach. Learn.*, vol. 106, no. 7, pp. 1039–1082, 2017.
[13] J. Lin, C. Zhong, D. Hu, C. Rudin, and M. Seltzer, "Generalized and scalable optimal sparse decision trees," in *Proc. 37th Int. Conf. Mach. Learn. (ICML)*, PMLR, vol. 119, 2020, pp. 6150–6160.
[14] E. Demirović, A. Lukina, E. Hebrard, J. Chan, J. Bailey, C. Leckie, K. Ramamohanarao, and P. J. Stuckey, "MurTree: Optimal decision trees via dynamic programming and search," *J. Mach. Learn. Res.*, vol. 23, no. 26, pp. 1–47, 2022.
[15] W.-Y. Loh and Y.-S. Shih, "Split selection methods for classification trees," *Statist. Sinica*, vol. 7, no. 4, pp. 815–840, 1997.
[16] C. Strobl, A.-L. Boulesteix, and T. Augustin, "Unbiased split selection for classification trees based on the Gini index," *Comput. Statist. Data Anal.*, vol. 52, no. 1, pp. 483–501, 2007, doi: 10.1016/j.csda.2006.12.030.
[17] T. Hothorn, K. Hornik, and A. Zeileis, "Unbiased recursive partitioning: A conditional inference framework," *J. Comput. Graph. Statist.*, vol. 15, no. 3, pp. 651–674, 2006, doi: 10.1198/106186006X133933.
[18] T. Chen and C. Guestrin, "XGBoost: A scalable tree boosting system," in *Proc. 22nd ACM SIGKDD Int. Conf. Knowl. Discov. Data Min.*, 2016, pp. 785–794, doi: 10.1145/2939672.2939785.
[19] G. Ke, Q. Meng, T. Finley, T. Wang, W. Chen, W. Ma, Q. Ye, and T.-Y. Liu, "LightGBM: A highly efficient gradient boosting decision tree," in *Adv. Neural Inf. Process. Syst.*, vol. 30, 2017, pp. 3146–3154.
[20] M. McCann and A. Johnston, "SECOM," UCI Machine Learning Repository, 2008, doi: 10.24432/C54305.
[21] P. Cortez, A. Cerdeira, F. Almeida, T. Matos, and J. Reis, "Modeling wine preferences by data mining from physicochemical properties," *Decis. Support Syst.*, vol. 47, no. 4, pp. 547–553, 2009.
[22] M. Buscema, S. Terzi, and W. Tastle, "Steel Plates Faults," UCI Machine Learning Repository, 2010, doi: 10.24432/C5J88N.
[23] M. Sikora and Ł. Wróbel, "Application of rule induction algorithms for analysis of data collected by seismic hazard monitoring systems in coal mines," *Arch. Min. Sci.*, vol. 55, no. 1, pp. 91–114, 2010.
[24] N. Helwig, E. Pignanelli, and A. Schütze, "Condition monitoring of a complex hydraulic system using multivariate statistics," in *Proc. IEEE I2MTC*, 2015, pp. 210–215.
[25] W. Wolberg, O. Mangasarian, N. Street, and W. Street, "Breast Cancer Wisconsin (Diagnostic)," UCI Machine Learning Repository, 1993, doi: 10.24432/C5DW2B.
[26] V. G. Sigillito, S. P. Wing, L. V. Hutton, and K. B. Baker, "Classification of radar returns from the ionosphere using neural networks," *Johns Hopkins APL Tech. Dig.*, vol. 10, pp. 262–266, 1989.
[27] R. P. Gorman and T. J. Sejnowski, "Analysis of hidden units in a layered network trained to classify sonar targets," *Neural Netw.*, vol. 1, no. 1, pp. 75–89, 1988.
[28] K. Mansouri, T. Ringsted, D. Ballabio, R. Todeschini, and V. Consonni, "Quantitative structure–activity relationship models for ready biodegradability of chemicals," *J. Chem. Inf. Model.*, vol. 53, no. 4, pp. 867–878, 2013.
[29] B. Antal and A. Hajdu, "An ensemble-based system for automatic screening of diabetic retinopathy," *Knowl.-Based Syst.*, vol. 60, pp. 20–27, 2014.
[30] C. Bergmeir and J. M. Benítez, "On the use of cross-validation for time series predictor evaluation," *Inf. Sci.*, vol. 191, pp. 192–213, 2012.
[31] J. Demšar, "Statistical comparisons of classifiers over multiple data sets," *J. Mach. Learn. Res.*, vol. 7, pp. 1–30, 2006.
[32] F. Pedregosa *et al.*, "Scikit-learn: Machine learning in Python," *J. Mach. Learn. Res.*, vol. 12, pp. 2825–2830, 2011.
