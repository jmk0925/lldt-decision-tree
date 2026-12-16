# 단일 의사결정나무에서 확률적 분할의 한계와 제한적 Look-ahead

**Revisiting Probabilistic Splits for Single Decision Trees: Limits of Random Exploration and Gains from Limited Look-ahead**

김유진, 한지빈, 정고운 (가천대학교 스마트팩토리전공)

YUJIN KIM, JIVIN HAN, AND GOUN JEONG (Smart Factory Major, Gachon University, Seongnam, Republic of Korea)

> 축약본 v3 (2026-12-16). 더블 칼럼 7∼8쪽 분량 기준. 독립 데이터셋 26종에서 17개 모델을 같은 탐색 조건으로 비교한 결과에 맞춰 비교 모델과 주장을 다시 구성하였다. 세부 결과는 전체본(draft_ko.md)과 docs/analysis/model_ranking_17.pdf에 있다.

---

## 초록 (ABSTRACT)

Sparse Probabilistic Split(SPS)은 고정 확률로 무작위 분할을 섞어 탐욕적 분할의 근시안성을 완화하지만, 단일 트리에서는 효과가 일관되지 않았다. 본 연구는 탐색 확률을 노드마다 정하는 Adaptive SPS, 상위 후보에서만 탐색하는 Selective SPS, 둘의 결합 ASPT를 제안하고, 무작위 탐색 대신 상위 후보의 하위 트리를 평가해 분할을 고르는 제한적 Look-ahead와 비교하였다. 데이터셋 10종과 설계에 쓰지 않은 OpenML 데이터셋 26종에서 깊이와 최소 잎을 내부 검증으로 고른 결과, 노드별 탐색은 CART보다 유의하게 낫지 않았고, 독립 26종에서 고정 확률 SPS와 Adaptive SPS는 CART보다 각각 0.70%p, 0.75%p 낮았다. 무작위 분할의 약 65%는 깊이 4 이상에서 일어나 예측을 거의 바꾸지 않았고, 루트 근처의 무작위 분할은 평균적으로 해로웠다. 반면 상위 3개 후보를 자식 노드의 이득까지 보고 고르는 제한적 Look-ahead는 독립 26종에서 CART보다 0.87%p 높아(19승 7패, 비교한 16개 모델 전체로 보정한 p = 0.014), 비교한 방법 가운데 유일하게 CART보다 유의하게 나았다. 잎 수에 벌점을 둔 Look-ahead 변형은 잎을 CART의 0.45배로 줄이면서 CART와 유의한 차이가 없었다(−0.23%p, p = 0.408). 단일 트리에서는 무작위 탐색의 양을 조절하기보다 루트 근처의 분할을 그 결과까지 보고 고르는 것이 더 효과적이다.

**INDEX TERMS** 의사결정나무, 확률적 분할, 적응형 탐색, Look-ahead, 제조 품질관리

**ABSTRACT (English)** Sparse Probabilistic Split (SPS) mixes random splits into greedy tree growth with a fixed probability, but its benefit for single trees has been inconsistent. We propose node-wise exploration—Adaptive SPS, which sets the random-split probability from the gain gap of the top two features; Selective SPS, which draws random splits only from near-best candidates; and their combination ASPT—and compare it with limited look-ahead, which chooses among the top candidates by evaluating their subtrees instead of exploring at random. On ten datasets and 26 OpenML datasets unused in design, with depth and minimum leaf size selected by inner validation, node-wise exploration was never significantly better than CART, and on the independent datasets fixed-probability SPS and Adaptive SPS were 0.70 pp and 0.75 pp below CART. About 65% of random splits occurred at depth four or deeper, where they barely changed predictions, while random splits near the root were harmful on average. In contrast, a limited look-ahead that ranks the top three candidates by the gains of their children was 0.87 pp above CART on the independent datasets (19 wins, 7 losses; p = 0.014 after correcting for all 16 comparisons), the only method significantly better than CART. A look-ahead variant with a leaf penalty reduced the number of leaves to 0.45 times that of CART without a significant loss (−0.23 pp, p = 0.408). For single trees, choosing near-root splits by their consequences is more effective than tuning the amount of random exploration.

**INDEX TERMS** Decision trees, probabilistic splitting, adaptive exploration, look-ahead, manufacturing quality control

---

## I. 서론 (INTRODUCTION)

정형 데이터에서는 여전히 트리 기반 모델이 딥러닝과 대등하거나 더 나은 성능을 보인다 [1], [2]. 그 가운데 단일 의사결정나무는 예측 근거를 분할 규칙의 경로로 보여 주고 추론 비용이 작아, 불량 판정의 근거를 엔지니어가 확인해야 하는 제조 품질관리에 적합하다 [3], [4]. 그러나 CART [4]는 각 노드에서 불순도를 가장 많이 줄이는 분할을 고르는 탐욕적 알고리즘이므로, 국소적으로 최적인 분할이 트리 전체에서는 최적이 아닐 수 있다. 최적 트리를 찾는 문제는 NP-Hard이다 [5].

Choi et al. [6]은 이를 완화하려고 각 노드에서 확률 $p$로 무작위 분할을 하는 Sparse Probabilistic Split(SPS)을 제안하였다. SPS의 앙상블(SPET)은 고차원·불균형 제조 데이터에서 경쟁력 있는 성능을 보였지만, 단일 트리(SPT)는 세 데이터셋 중 한 곳에서만 CART보다 나았다 [6]. 본 연구는 이 차이가 모든 노드에 같은 확률을 쓰기 때문이라는 가설에서 출발하였다. 상위 후보의 우열이 모호한 노드에서만 탐색하고(Adaptive SPS), 탐색을 최고 이득에 가까운 후보로 제한하면(Selective SPS) 단일 트리에서도 탐색이 도움이 될 수 있다.

실험 결과 이 가설은 지지되지 않았고, 탐색의 효과를 가른 것은 노드의 특성이 아니라 트리 안의 위치였다. 루트 근처의 분할을 무작위로 바꾸면 트리 전체가 바뀌어 평균적으로 해로웠다. 이 관찰에서 무작위 탐색 대신 상위 후보 각각의 결과를 미리 평가해 고르는 제한적 Look-ahead를 같은 조건에서 함께 평가하였다. 연구질문은 다음과 같다.

- **Main RQ**: 노드별 탐색은 단일 트리에서 CART와 고정 확률 SPS보다 일반화 성능을 높이는가?
- **RQ2**: 탐색의 효과는 노드 특성과 트리 안의 위치 중 무엇에 따라 갈리는가?
- **RQ3**: 무작위 탐색 대신 상위 후보의 하위 트리를 평가하는 제한적 Look-ahead는 설계에 쓰지 않은 데이터에서 CART보다 나은가?
- **RQ4**: 결손·불균형에서의 강건성과 추가 계산 비용은 어느 정도인가?

본 연구의 기여는 다음과 같다. 첫째, 노드별 탐색 방법을 공통 환경에서 평가하여, 탐색 확률을 높이거나 노드별로 배분해도 단일 트리가 CART를 넘지 못함을 보였다. 둘째, 무작위 분할의 위치와 예측 변화를 노드 단위로 분석하여 루트 근처의 분할 선택이 성능을 좌우함을 보였다. 셋째, 제한적 Look-ahead가 독립 데이터셋 26종에서 깊이 제약 여부와 관계없이 CART보다 높고, 그 효과가 깊이 제약이 강할수록 커짐을 보였다.

---

## II. 관련 연구 (RELATED WORK)

**무작위화와 SPS.** Random Forest [7]와 Extra Trees [8]는 무작위성을 앙상블의 다양성에 활용한다. SPS [6]는 확률 $p$로 무작위 분할을, 나머지 경우 탐욕적 분할을 수행한다. 단일 트리에서는 다양성을 평균할 다른 트리가 없으므로, 무작위 분할이 일반화에 도움이 되는지는 따로 검증할 문제이다.

**Look-ahead와 최적 트리.** Look-ahead는 현재 분할뿐 아니라 후속 분할의 결과까지 보고 분할을 고른다. 한 단계 추가 탐색이 항상 더 좋은 트리를 만들지는 않으며 [9], 후보 수와 탐색 깊이가 늘수록 비용이 커진다. 계산 예산에 따라 탐색 범위를 조절하는 방법 [10]과 상위 몇 단계만 집중 탐색하는 SPLIT [11]이 제안되었다. 혼합정수계획 [12] 및 분기한정·동적계획법 [13], [14]은 최적 트리를 찾지만 비용이 크다. 본 연구는 상위 몇 개 후보에 대해서만 하위 트리를 평가하는 저비용 방식을 다룬다.

**분할 점수의 편향과 트리 크기.** 지니 이득은 자식 노드의 클래스 비율을 표본으로 추정하므로 자식이 작을수록 과대추정된다 [15], [16]. 이를 통계 검정이나 보정으로 줄이는 방법 [15], [17]이 있고, XGBoost [18]와 LightGBM [19]은 이득을 표본 수와 L2 계수의 합으로 나누어 작은 노드의 이득을 줄인다. 트리 크기는 CART의 cost-complexity 가지치기 [4]처럼 학습 오차와 잎 수의 가중합으로 제어할 수 있다.

---

## III. 방법론 (METHODOLOGY)

모든 모델은 같은 구현체에서 분할 선택 부분만 바꾼다. 노드 데이터 $S$에서 변수 $j$의 인접 값 중점 가운데 양쪽 자식이 최소 잎 크기 이상인 것을 유효 후보 $T_j$로 두고, 각 후보의 지니 이득을 식 (1)로 계산한다.

$$\Delta(j, s) = \mathrm{Gini}(S) - \frac{|S_L|}{|S|}\mathrm{Gini}(S_L) - \frac{|S_R|}{|S|}\mathrm{Gini}(S_R) \tag{1}$$

변수별 최고 이득 $G_j = \max_{s \in T_j} \Delta(j,s)$를 내림차순으로 정렬한 1순위와 2순위 값을 $G_{(1)}$, $G_{(2)}$라 한다. CART는 $G_{(1)}$을 주는 분할을 고른다.

### A. 노드별 탐색

**SPT** [6]는 확률 $p$로 유효 후보가 있는 변수 하나와 그 변수의 분할점 하나를 균일하게 고르고, $1-p$로 탐욕적 분할을 한다. **Adaptive SPS**는 상위 두 변수의 이득 차이로 탐색 확률을 노드마다 정한다.

$$m = \mathrm{clip}\left(\frac{G_{(1)} - G_{(2)}}{G_{(1)} + \varepsilon},\ 0,\ 1\right),\qquad p_{\text{node}} = p_{\max}(1 - m) \tag{2}$$

$m$이 1에 가까우면 1순위 변수가 압도적인 노드이므로 탐색을 거의 하지 않고, 0에 가까우면 우열이 모호한 노드이므로 $p_{\max}$에 가깝게 탐색한다. 같은 변수의 인접 분할점끼리는 이득이 거의 같으므로 서로 다른 변수의 최고 이득을 비교한다. 유효 변수가 하나뿐이면 $p_{\text{node}} = 0$이다. **Selective SPS**는 무작위 분할을 최고 이득 $G_{\max}$의 $\alpha$배 이상인 후보에서만 한다.

$$C_\alpha = \lbrace (j, s) : s \in T_j,\ \Delta(j, s) \ge \alpha G_{\max}\rbrace \tag{3}$$

$\alpha = 0$이면 SPT, $\alpha = 1$이면 CART에 가깝다. **ASPT**는 식 (2)로 탐색 여부를 정하고 식 (3) 안에서 무작위 분할을 한다. 즉 Adaptive가 빈도를, Selective가 범위를 맡는다. 노드별 탐색은 노드 비용 $O(dn\log n)$의 차수를 바꾸지 않는다.

### B. 분할 점수 정규화 (보조 비교)

지니 이득은 각 자식의 클래스 비율 $\mathbf p_L$, $\mathbf p_R$가 부모 $\mathbf p$와 다른 정도의 합으로 쓸 수 있다. 표본이 적은 자식의 비율 추정은 불확실하므로 각 항에 신뢰도 $n_L/(n_L+\gamma)$, $n_R/(n_R+\gamma)$를 곱하면 식 (4)의 축소 이득을 얻는다. 여기에 다항 표본 가정의 표본 편향 추정량 $\hat B = w_L w_R\left(\frac{\text{Gini}_L}{n_L-1} + \frac{\text{Gini}_R}{n_R-1}\right)$ [16]을 빼면 식 (5)의 RBC 점수가 된다.

$$\text{Gain}_\gamma = \Delta(j, s)\thinspace R_\gamma,\qquad R_\gamma = \frac{n_R}{n}\cdot\frac{n_L}{n_L+\gamma} + \frac{n_L}{n}\cdot\frac{n_R}{n_R+\gamma} \tag{4}$$

$$\text{Gain}_{\gamma,\eta} = \Delta(j, s)\thinspace R_\gamma - \eta \hat B \tag{5}$$

$\gamma = 0$, $\eta = 0$이면 지니 이득과 같다. 식 (4)로 분할하는 트리를 축소 이득 CART, 식 (5)로 분할하는 트리를 RBC-CART라 한다. 두 점수는 최적성이 증명된 추정량이 아니라 휴리스틱 정규화이며, 아래 RBC_LA의 후보 순위에도 쓰인다.

### C. 제한적 Look-ahead

**LLDT.** 이득 상위 $K_c = 3$개 변수의 최적 분할만 후보로 두고, 각 후보의 가상 자식에서는 부모의 이득 순위 상위 $q = \max(3, \lceil\sqrt{d}\thinspace\rceil)$개 변수만 평가하여 식 (6)의 2단계 점수가 가장 큰 후보로 분할한다.

$$\text{Gain}_{\text{LA}}(c) = \Delta(c) + w_L G_L^{\ast} + w_R G_R^{\ast} \tag{6}$$

$G_L^{\ast}$, $G_R^{\ast}$는 가상 자식의 최고 이득, $w_L$, $w_R$는 자식 표본 비율이다. 후보가 이득 상위 3개로 제한되므로 Selective SPS처럼 나쁜 분할을 고를 위험이 작고, 무작위가 아니라 자식의 결과로 고른다는 점이 다르다. 노드마다 $O(K_c n\sqrt d)$의 평가가 추가된다. ASPT_LLDT는 ASPT에서 무작위 분할을 하지 않는 경로만 LLDT로 바꾼 결합 모델이다.

**RBC_LA.** 식 (5)의 점수로 상위 $K = 2$개 후보를 고르고, 각 후보 아래에 남은 허용 깊이까지 지니 탐욕적 가상 하위 트리를 키워 학습 오분류율이 가장 낮은 후보로 분할한다. 이 평가는 루트와 깊이 1의 상위 $D = 2$개 레벨에서만 하고, 그 아래는 탐욕적으로 분할한다. 위치 분석(V-E)에서 루트 근처의 분할이 결과를 좌우했다는 관찰이 $D = 2$의 근거이다.

**잎 벌점 변형.** 가상 하위 트리를 CART의 cost-complexity와 같은 형태의 목적함수로 비교한다.

$$J(T)=\frac{E(T)}{N}+\lambda S(T) \tag{7}$$

$E(T)$는 하위 트리의 학습 오분류 수, $N$은 학습 표본 수, $S(T)$는 잎 수이다. 현재 노드를 잎으로 두는 비용이 분할 비용보다 작거나 같으면 분할하지 않는다. $\lambda = 0.001$로 둔 것을 RBC_LA_Reg, 여기에 가상 하위 트리에서만 부모 이득 상위 $q = \min(d, \max(8, \lceil\sqrt d\thinspace\rceil))$개 변수를 쓰는 선별을 더한 것을 RBC_SLA_Reg라 한다. 같은 $\lambda$로 성장 후 가지치기만 하는 CART_Reg를 대조군으로 둔다.

---

## IV. 실험 설계 (EXPERIMENTAL SETUP)

**데이터.** 제조·산업 데이터 5종과 일반 분류 데이터 5종을 사용한다(표 2). 이진 분류에서는 불량·위험·소수 클래스를 양성으로 둔다. 모델 설계에는 SECOM, Wine Quality, Breast Cancer를, 평가에는 나머지 7종을 쓴다. 독립 평가에는 OpenML-CC18 중 수치형 특성만 있고 행 200∼20,000개, 특성 2∼200개인 데이터셋에서 같은 출처의 중복과 기존 10종과 관련된 데이터를 뺀 26종을 쓴다. 선정에 모델 성능은 쓰지 않았고, 같은 특성 벡터가 반복되는 16종은 그룹 단위로 분할하였다.

**비교 모델.** 표 1과 같다. 최종 제안 모델은 LLDT이고, RBC_LA는 성능과 비용의 균형을, RBC_LA_Reg는 복잡도 감소를 위한 대안이다. 확률적 탐색 5종은 탐색과 그 결합의 효과를 검증하고, 나머지는 기존 방법과 구성 요소 비교군이다. 사전에 동결한 잎 벌점 모델은 RBC_SLA_Reg였으나, 변수 선별이 정확도를 낮추어(표 6) 선별을 뺀 RBC_LA_Reg를 복잡도 감소 대안으로 보고한다.

**표 1. 비교 모델 구성**

| 구분 | 모델 | 분할 선택 |
|---|---|---|
| 최종 제안 | LLDT | 상위 3개 후보를 식 (6)으로 비교 |
| 대안 (성능·비용) | RBC_LA | 상위 2개 후보를 가상 하위 트리로 비교 (상위 2개 레벨) |
| 대안 (복잡도 감소) | RBC_LA_Reg | RBC_LA에 식 (7)의 잎 벌점 |
| 확률적 탐색 | SPT [6] | 고정 확률 $p$로 전체 후보에서 무작위 |
| 확률적 탐색 | Adaptive SPT | 노드별 $p_{\text{node}}$로 전체 후보에서 무작위 |
| 확률적 탐색 | Selective SPT | 고정 확률 $p$로 $C_\alpha$에서 무작위 |
| 확률적 탐색 | ASPT | 노드별 $p_{\text{node}}$로 $C_\alpha$에서 무작위 |
| 결합 | ASPT_LLDT | ASPT의 탐욕 경로를 LLDT로 |
| 비교군 | CART | 최대 지니 이득 |
| 비교군 | 축소 이득 CART, RBC-CART | 식 (4), 식 (5) |
| 비교군 | RBC_SLA_Reg, CART_Reg | 잎 벌점 + 변수 선별 / 성장 후 가지치기 |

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

**프로토콜.** 층화 5-fold 교차검증을 seed 3개(42, 123, 2026)로 반복한다(독립 26종은 그룹 단위 층화). SECOM은 측정 시각 순서를 지키는 전진 분할(5 fold)을 쓴다 [30]. 결측률 50% 초과 변수 제거, 상수 변수 제거, 중앙값 대체는 학습 fold에서만 계산한다. 하이퍼파라미터는 학습 fold의 20%를 내부 검증으로 떼어 Macro-F1로 고른다. 모든 모델이 깊이 {3, 5, 8} × 최소 잎 {2, 5, 10}의 9개 조합에서 고르고, 확률적 탐색 모델과 축소 이득 CART는 계수 하나(탐색 확률 $p$ 또는 $p_{\max}$ ∈ {0.1, 0.2, 0.3} [6], $\gamma$ ∈ {0, 1, 5})를 더해 27개 조합을 쓴다. CART, Look-ahead, RBC 계열은 9개 조합이므로 탐색 예산은 같지 않다. $\alpha$ = 0.8, RBC 점수의 ($\gamma$, $\eta$) = (5, 1), Look-ahead의 $K_c$ = 3, $K$ = 2, $D$ = 2와 잎 벌점 $\lambda$ = 0.001은 데이터셋 10종(깊이 5 고정)에서 정한 뒤 고정한다. 이 탐색 조건을 주 조건으로 하고, 깊이 5·최소 잎 2로 고정한 조건은 보조로 보고한다. 분할 기준은 모두 지니이다.

**평가와 통계.** 핵심 지표는 시험 Macro-F1이고, 불량 미탐지율(FNR), seed 간 표준편차, 잎 수, 학습 시간을 함께 본다. 데이터셋 단위 Wilcoxon 부호 순위 검정과 Friedman 검정 [31]을 쓰고 유의수준은 0.05이다. 분석 계획은 각 실행 전에 고정하였다. 독립 26종의 주 비교는 정규화 2개(축소 이득 CART, RBC-CART vs CART)와 Look-ahead 2개(LLDT, RBC_LA vs CART)이며 각각 Holm 보정한다. 최종 모델은 26종의 비교 결과로 정하였으므로, 최종 모델의 CART 대비 비교에는 16개 모델 전체에 대한 Bonferroni 보정을 함께 보고한다. 그 밖의 p는 보정 전 값이다.

**제조 조건.** 제조·산업 데이터에서 학습 fold의 불량 비율을 5%·2%로 낮춘 학습 불균형과, 시험 데이터에 6가지 결손(무작위 셀 누락, 변수 단절, 시간 구간 장애, 센서 포화, 중요 변수 고장, 센서 그룹 고장)을 주입한 조건을 평가한다. 결손 마스크는 모든 모델에 같게 주어지며 해시로 확인하였다. 모든 실험은 같은 서버(AMD Ryzen 9 9950X, 단일 스레드)에서 실행하였다.

---

## V. 실험 결과 (RESULTS)

### A. 데이터셋 10종에서의 비교

**표 3. 데이터셋 10종의 시험 Macro-F1 (탐색 조건, 평균 순위는 17개 모델 기준, CART 대비는 10종 기준)**

| 모델 | 10종 평균 | 평가 7종 평균 | 평균 순위 | CART 대비 | 승-패 | p | 잎 수 |
|---|---|---|---|---|---|---|---|
| LLDT | 0.7391 | 0.7502 | 9.4 | −0.12%p | 5-5 | 0.695 | 1.01배 |
| RBC_LA | 0.7447 | 0.7569 | 9.5 | +0.44%p | 5-5 | 0.322 | 1.01배 |
| RBC_LA_Reg | 0.7432 | 0.7532 | 6.3 | +0.29%p | 7-3 | 0.275 | 0.73배 |
| *확률적 탐색·결합* | | | | | | | |
| SPT | 0.7349 | 0.7485 | 12.7 | −0.54%p | 3-7 | 0.193 | 1.16배 |
| Adaptive SPT | 0.7368 | 0.7520 | 10.9 | −0.34%p | 4-6 | 0.432 | 1.13배 |
| Selective SPT | 0.7380 | 0.7516 | 10.9 | −0.23%p | 2-8 | 0.105 | 1.04배 |
| ASPT | 0.7381 | 0.7516 | 11.0 | −0.22%p | 2-8 | 0.232 | 1.06배 |
| ASPT_LLDT | 0.7394 | 0.7521 | 9.9 | −0.09%p | 6-4 | 0.846 | 1.11배 |
| *비교군* | | | | | | | |
| CART | 0.7403 | 0.7544 | 10.3 | — | — | — | 1 |
| 축소 이득 CART | 0.7432 | 0.7578 | 8.2 | +0.29%p | 8-2 | 0.193 | 1.11배 |
| RBC-CART | **0.7459** | **0.7590** | 7.3 | +0.56%p | 7-3 | 0.160 | 1.15배 |
| RBC_SLA_Reg | 0.7385 | 0.7490 | 8.0 | −0.18%p | 8-2 | 0.232 | 0.71배 |
| CART_Reg | 0.7375 | 0.7485 | 7.6 | −0.28%p | 9-1 | 0.084 | 0.70배 |

p는 보정 전 값이다. 잎 수는 CART 대비 데이터셋별 중앙값이다. 평균 순위는 표 4와 같은 17개 모델(표에 없는 λ-정규화 CART, LLDT v2, Gini_LA_Reg, RBC_CART_Reg 포함) 기준이다. 참고로 Random Forest의 10종 평균은 0.7757이다.

17개 모델의 차이는 유의하지 않았다(Friedman p = 0.113). 어느 모델도 CART와 유의한 차이가 없었고, 데이터셋마다 최고 모델이 달랐다. 노드별 탐색 4종은 모두 CART보다 평균이 낮았고, 고정 확률 SPT는 seed 간 편차도 CART보다 컸다(8/10 데이터셋, p = 0.037). LLDT는 CART와 같은 수준(−0.12%p)이었다. 잎 벌점 모델은 잎을 CART의 0.7배 안팎으로 줄였고 RBC_LA_Reg는 평균 순위가 높았지만 유의하지 않았다. 10종은 모델의 계수를 정하는 데 쓰인 데이터이므로 이 결과는 탐색적으로 해석한다.

### B. 독립 데이터셋 26종에서의 비교

**표 4. 독립 데이터셋 26종의 시험 Macro-F1 (탐색 조건, 평균 순위는 17개 모델 기준)**

| 모델 | 평균 | 평균 순위 | CART 대비 | 승-패 | p | Holm p | 잎 수 | 학습 시간 |
|---|---|---|---|---|---|---|---|---|
| **LLDT** | **0.7415** | **5.4** | **+0.87%p** | 19-7 | <0.001 | **0.002** | 1.15배 | 1.75배 |
| RBC_LA | 0.7364 | 6.7 | +0.35%p | 19-6 | 0.083 | 0.083 | 1.02배 | 1.45배 |
| RBC_LA_Reg | 0.7305 | 9.8 | −0.23%p | 12-14 | 0.408 | — | 0.45배 | 1.49배 |
| *확률적 탐색·결합* | | | | | | | | |
| SPT | 0.7259 | 12.1 | −0.70%p | 6-20 | 0.011 | — | 1.08배 | 1.06배 |
| Adaptive SPT | 0.7253 | 11.8 | −0.75%p | 7-19 | <0.001 | — | 1.08배 | 1.09배 |
| Selective SPT | 0.7342 | 8.7 | +0.14%p | 14-12 | 0.394 | — | 1.05배 | 1.07배 |
| ASPT | 0.7347 | 8.4 | +0.19%p | 15-11 | 0.303 | — | 1.02배 | 1.08배 |
| ASPT_LLDT | 0.7406 | 4.9 | +0.77%p | 20-6 | 0.003 | — | 1.12배 | 1.71배 |
| *비교군* | | | | | | | | |
| CART | 0.7328 | 9.2 | — | — | — | — | 1 | 1 |
| 축소 이득 CART | 0.7341 | 8.2 | +0.12%p | 17-9 | 0.067 | 0.134 | 1.04배 | 1.12배 |
| RBC-CART | 0.7339 | 8.5 | +0.11%p | 12-14 | 0.708 | 0.708 | 1.15배 | 1.08배 |
| RBC_SLA_Reg | 0.7277 | 11.4 | −0.51%p | 9-17 | 0.094 | — | 0.46배 | 1.33배 |
| CART_Reg | 0.7281 | 11.5 | −0.47%p | 10-16 | 0.099 | — | 0.48배 | 0.77배 |

잎 수와 학습 시간은 CART 대비 데이터셋별 중앙값이다. Holm p는 사전 등록한 주 비교에만 표시하였다.

17개 모델의 순위 차이는 유의하였다(Friedman p < 0.001). 사전 등록한 Look-ahead 확인 실험에서 LLDT는 CART보다 0.87%p 높았고(95% bootstrap 신뢰구간 [+0.42, +1.32]%p), 클래스가 많은 3종을 빼도 +0.72%p였다(16승 7패, Holm p = 0.013). 16개 모델 전체로 보정해도 p = 0.014였다. RBC_LA는 19승 6패였지만 보정 후 유의하지 않았다(신뢰구간 [+0.03, +0.69]%p). 고른 깊이는 세 모델이 비슷하였다(깊이 8 선택 비율 CART 74%, LLDT 69%, RBC_LA 73%). 따라서 LLDT의 개선은 더 깊은 트리를 고른 결과가 아니다.

노드별 탐색은 설계 데이터와 같은 경향을 보였다. 전체 후보에서 무작위로 고르는 SPT와 Adaptive SPT는 CART보다 유의하게 낮았고(각 6승 20패, 7승 19패), 후보를 제한한 ASPT와 Selective SPT는 CART와 같은 수준이었다. ASPT_LLDT는 CART보다 높았지만 LLDT보다 높지는 않았다(표 6). 정규화 2개의 주 비교는 유의하지 않았다. RBC_LA_Reg는 잎을 CART의 0.45배로 줄이면서 CART와 유의한 차이가 없었고, 같은 벌점으로 성장 후 가지치기한 CART_Reg보다 0.24%p 높았다(19승 7패, p = 0.046).

### C. 깊이 제약과 Look-ahead의 효과

**표 5. 깊이 고정 조건과 탐색 조건의 비교 (독립 26종, CART 대비 Macro-F1)**

| 모델 | 깊이 5·최소 잎 2 고정 | 탐색 조건 |
|---|---|---|
| CART (평균) | 0.6859 | 0.7328 |
| LLDT | +2.59%p (23-3) | +0.87%p (19-7) |
| RBC_LA | +0.64%p (18-7) | +0.35%p (19-6) |
| RBC_LA_Reg (잎 수) | +0.49%p (12-13), 0.68배 | −0.23%p (12-14), 0.45배 |

깊이를 5로 묶으면 CART의 평균이 4.7%p 낮아지고, Look-ahead의 이득은 그만큼 커졌다. 깊이가 부족할 때는 위쪽 분할을 잘 고르는 것이 더 중요하기 때문이다. 잎 벌점 모델은 깊이 고정 조건에서 CART보다 약간 높았지만(+0.49%p), 깊이 8을 허용하면 같은 $\lambda$가 더 많이 가지를 쳐 차이가 −0.23%p로 바뀌었다. 사전 등록한 동결 모델 RBC_SLA_Reg도 같은 경향이었다(+0.28%p, p = 0.581 → −0.51%p). $\lambda$는 깊이 5 조건에서 정한 값이다. 깊이 고정 조건의 LLDT 값은 별도 실행에서 얻었고, 분할이 다른 1개 데이터셋의 seed 1개를 빼고 계산하였다.

### D. 절제 연구와 탐색 강도

**표 6. 구성 요소별 비교와 높은 탐색 확률 (시험 Macro-F1 차이)**

| 비교 | 조건 | 차이 | 승-패 | p |
|---|---|---|---|---|
| Adaptive SPT vs SPT (노드별 확률) | 26종 | −0.05%p | 15-11 | 0.960 |
| Adaptive vs Matched SPT (탐색량 같음) | 10종, 깊이 5 | +0.23%p | 3/10 | 1.000 |
| ASPT vs Adaptive SPT (후보 제한) | 26종 | +0.94%p | 20-6 | <0.001 |
| Selective SPT vs SPT (후보 제한) | 26종 | +0.84%p | 20-6 | 0.002 |
| LLDT vs ASPT (무작위 대신 Look-ahead) | 26종 | +0.68%p | 17-9 | 0.020 |
| ASPT_LLDT vs LLDT (무작위 분할 추가) | 26종 | −0.10%p | 9-17 | 0.340 |
| RBC_LA vs RBC-CART (가상 하위 트리) | 26종 | +0.24%p | 15-11 | 0.269 |
| RBC_LA_Reg vs RBC_LA (잎 벌점) | 26종 | −0.58%p | 6-20 | 0.004 |
| RBC_LA_Reg vs CART_Reg (성장 중 vs 성장 후 벌점) | 26종 | +0.24%p | 19-7 | 0.046 |
| RBC_SLA_Reg vs RBC_LA_Reg (변수 선별) | 26종 | −0.28%p | 4-14 | 0.043 |
| SPT $p$ = 0.5 / 0.7 / 1.0 vs CART | 평가 7종 | −3.68 / −6.32 / −15.46%p | 각 0-7 | 각 0.016 |
| Selective $p$ = 0.5 / 0.7 / 1.0 vs CART | 평가 7종 | −0.88 / −0.64 / −0.57%p | 1-6 / 2-5 / 2-5 | 0.047 / 0.109 / 0.469 |
| Adaptive / ASPT $p_{\max}$ = 0.7 vs CART | 평가 7종 | −4.77 / −0.59%p | 0-7 / 2-5 | 0.016 / 0.219 |

"3/10"은 앞 모델이 더 높은 데이터셋 수이다. 높은 탐색 확률 8개 비교는 Holm 보정 후 모두 유의하지 않다(최소 Holm p = 0.125).

**구성 요소.** 노드별 확률 배분은 효과가 없었다. Matched SPT는 Adaptive SPT 트리의 평균 $p_{\text{node}}$를 고정 확률로 쓰는 SPT로, 두 모델은 성능과 안정성(std_seed 차이 +0.0001, p = 1.000) 모두 같았다. 원인은 $m$의 분포에 있다. Adaptive 트리 3,035개 노드에서 $m$의 중앙값은 0.092로, $p_{\text{node}}$가 대부분 $p_{\max}$에 가까웠다. 효과가 있었던 것은 후보 제한이다. 최고 이득에 가까운 후보에서만 무작위로 고르면 전체 후보에서 고를 때보다 0.8∼0.9%p 높았지만, 그래도 CART를 넘지 못하였다. 상위 후보를 무작위가 아니라 자식의 이득으로 고르면(LLDT) ASPT보다 0.68%p 더 높았고, 여기에 무작위 분할을 다시 섞으면 이득이 없었다.

**탐색 강도.** 선행연구 범위(0.1∼0.3)의 탐색이 너무 약했을 가능성을 확인하려고 확률을 0.5∼1.0으로 고정하였다. 실제 무작위 분할 노드는 49∼100%로 충분히 늘었지만 모든 모델이 CART보다 낮았다. 전체 후보에서 고르면 확률에 비례해 손해가 커졌고, 후보를 제한하면 손해는 작았지만 확률 1.0에서도 CART를 넘지 못했다. 즉 CART와 비슷했던 것은 탐색이 약해서가 아니다.

**Main RQ에 대한 답.** 노드별 탐색은 일반화 성능과 학습 안정성 모두에서 CART보다 유의하게 낫지 않았다. 독립 26종에서 전체 후보를 탐색하는 SPT와 Adaptive SPT는 CART보다 유의하게 낮았고, 후보를 제한해야 CART와 같은 수준이 되었다.

### E. 무작위 분할의 위치와 노드 특성 (RQ2)

V-A와 같은 fold와 하이퍼파라미터로 트리를 다시 학습하여 같은 fold의 CART 트리와 노드 단위로 비교하였다. 실제 무작위 분할은 분할 노드의 15∼21%였고(Adaptive SPT 15.2%, SPT 20.1%), 그 결과 CART와 같은 분할 노드는 42∼51%뿐이었다. 그런데도 시험 예측은 92∼93%가 CART와 같았다. 노드가 무작위로 분할될 비율은 깊이와 관계없이 비슷하지만 깊을수록 노드가 많으므로, 무작위 분할의 약 65%가 깊이 4 이상에 있었고 루트는 2%뿐이었다(그림 1). 표본이 적은 깊은 노드의 분할은 예측을 거의 바꾸지 않는다.

![무작위 분할의 깊이 분포](../analysis/tree_compare/fig1_random_depth.png)

**그림 1.** 확률적 모델 4종(SPT, Adaptive SPT, Selective SPT, ASPT)의 깊이별 무작위 분할 분포.

**표 7. 가장 얕은 무작위 분할의 위치별 성능 (확률적 모델 4종, 600 run)**

| 가장 얕은 무작위 분할 | run 수 | CART 대비 Macro-F1 | CART와 예측 일치 |
|---|---|---|---|
| 루트 | 81 | −1.19%p | 87.6% |
| 깊이 1 | 152 | −0.79%p | 90.0% |
| 깊이 2 | 169 | +0.00%p | 93.5% |
| 깊이 3 이상 | 141 | +0.16%p | 95.0% |
| 없음 | 57 | −0.12%p | 99.1% |

루트나 깊이 1의 무작위 분할은 트리 구조를 거의 다 바꾸고 평균적으로 성능을 낮추었다(표 7). 다만 이런 run의 40%는 CART보다 높았으므로(평균 +2.08%p), 문제는 위쪽 분할을 바꾸는 것 자체가 아니라 이로운 경우와 해로운 경우를 구분하지 않고 받아들이는 데 있다. 이는 관찰된 경향이며 위치를 직접 조작한 인과 검증은 아니다.

노드 특성으로는 탐색이 유익한 노드를 가려낼 수 없었다. 깊이 5 트리의 노드 1,786개에서 Look-ahead로 분할이 개선되는 노드는 38.2%였지만, 이득 차이·최고 이득·불순도·깊이·표본 수 등 11개 특성의 판별력은 최대 AUC 0.58이었다. $m$은 가정과 반대 방향이었다(AUC 0.459). $m$이 대부분 0에 가까운 것은 상관된 변수 때문이다. 2위 변수의 최적 분할이 1위와 거의 같은 노드가 Breast Cancer에서 80%, SECOM에서 68%였다. 반지름·둘레·넓이처럼 같은 정보를 가진 변수가 2위에 오면 1위가 압도적이어도 $m$은 0에 가깝다.

**RQ2에 대한 답.** 노드 특성으로는 탐색이 유익한 노드를 가려낼 수 없었고, 효과를 가른 것은 트리 안의 위치였다. **RQ3에 대한 답.** 위쪽 분할을 무작위가 아니라 결과로 고르는 LLDT는 독립 26종에서 CART보다 유의하게 높았다(+0.87%p). RBC_LA는 같은 방향이었지만 유의하지 않았다.

### F. 강건성과 계산 비용 (RQ4)

**표 8. 결손 조건의 Macro-F1 변화와 계산 비용 (제조·산업 5종 / 데이터셋 10종)**

| 모델 | 결손 평균 변화 | 중요 변수 고장 | 센서 그룹 고장 | 학습 시간 (CART 대비) | 잎 수 (CART 대비) |
|---|---|---|---|---|---|
| CART | −0.065 | −0.108 | −0.073 | 1 | 1 |
| SPT | −0.064 | −0.110 | −0.079 | 1.12배 | 1.16배 |
| Adaptive SPT | −0.063 | −0.116 | −0.069 | 1.11배 | 1.13배 |
| Selective SPT | −0.064 | −0.109 | −0.065 | 1.06배 | 1.04배 |
| ASPT | −0.064 | −0.109 | −0.064 | 1.08배 | 1.06배 |
| LLDT | −0.061 | −0.109 | −0.055 | 1.57배 | 1.01배 |
| 축소 이득 CART | −0.064 | −0.098 | −0.067 | 1.17배 | 1.11배 |
| RBC-CART | −0.065 | −0.104 | −0.073 | 1.43배 | 1.15배 |
| Random Forest (참고) | −0.032 | −0.055 | −0.016 | 3.37배 | 297배 |

결손 변화는 결손 없음 대비 Macro-F1 차이를 데이터셋과 결손 비율에 대해 평균한 값이고, 비용은 데이터셋별 중앙값이다. RBC_LA와 잎 벌점 모델은 결손 실험을 하지 않았다.

**강건성.** 단일 트리는 결손에 비슷하게 반응하였다(Friedman p = 0.579). LLDT는 센서 그룹 고장에서 하락이 가장 작았다. 가장 큰 하락은 상위 분할 변수를 잃는 중요 변수 고장에서 나타났다. 기본 조건의 FNR은 불량이 드문 SECOM과 Seismic Bumps에서 모든 모델이 0.90 이상이었다. 학습 불균형(5%·2%)에서 노드별 탐색과 CART의 차이는 유의하지 않았다(p = 0.646).

**비용.** 노드별 탐색의 추가 학습 비용은 1.1배 안팎으로, 정책 자체가 아니라 트리 모양의 변화에서 생긴다. Look-ahead는 독립 26종에서 LLDT 1.75배, RBC_LA 1.45배였다. 잎 수는 잎 벌점 모델을 빼면 모두 CART의 1.0∼1.2배로, 해석 가능성은 사실상 같았다.

**RQ4에 대한 답.** 제안 방법은 결손과 불균형에서 CART와 같은 수준으로 반응했고 불량 미탐지율을 낮추지는 못했다. 가장 성능이 좋은 LLDT의 추가 학습 비용은 CART의 1.6∼1.8배였다.

---

## VI. 토의 (DISCUSSION)

**무작위 탐색의 효과가 제한된 이유.** Adaptive SPS는 상위 후보의 우열이 모호한 노드에서 탐색이 유익하다고 가정했지만, $m$은 모호함보다 상관된 변수의 존재를 측정하였다. 탐색량을 맞추면 노드별 배분의 효과가 없었고 노드 특성 11개의 판별력도 낮았으므로, 문제는 특정 신호가 아니라 노드의 국소 정보만으로 탐색의 효과를 예측하려는 접근에 있다. 효과는 위치에서 갈렸다. 깊은 노드의 무작위 분할은 예측을 거의 바꾸지 않고, 루트 근처의 무작위 분할은 트리 전체를 바꾸어 평균적으로 해로웠다. 독립 평가에서 SPT가 CART보다 낮았던 결과(6승 20패)는, SPS의 일관된 개선이 앙상블에서 나타났다는 원 연구 [6]와 함께, SPS의 효과가 개별 트리가 아니라 앙상블의 다양성에서 온다는 해석과 맞는다.

**Look-ahead가 효과를 낸 이유.** 루트 근처 분할의 40%는 바꾸었을 때 이로웠다(표 7). 무작위 탐색은 이 경우를 가려내지 못하지만, Look-ahead는 후보 각각의 결과를 학습 데이터에서 미리 보고 고른다. 최고 이득에 가까운 후보에서 무작위로 고르는 ASPT보다 상위 후보를 결과로 고르는 LLDT가 0.68%p 높았던 것은 이 차이를 보여 준다. 효과는 깊이 제약이 강할수록 컸다(표 5). 트리가 얕으면 위쪽 분할 하나가 차지하는 비중이 크기 때문이다. 다만 설계 데이터 10종에서는 LLDT가 CART와 같은 수준(−0.12%p)이었으므로, 데이터의 성격에 따라 효과가 달라질 수 있다.

**잎 벌점의 절충.** RBC_LA_Reg는 독립 26종에서 잎을 CART의 절반 이하로, 데이터셋 10종에서 0.73배로 줄이면서 두 데이터셋 묶음 모두에서 CART와 유의한 차이가 없었으므로(−0.23%p, +0.29%p), 해석성이 중요한 현장에서 쓸 수 있는 선택지이다. 같은 $\lambda$로 성장 후 가지치기하는 것보다 성장 중에 하위 트리를 비교하는 것이 0.24%p 나았다. 다만 벌점이 없는 RBC_LA보다는 0.58%p 낮았고(6승 20패), 가상 하위 트리의 변수 선별은 비용을 조금 줄이는 대신 정확도를 더 낮추었다. 따라서 잎 벌점은 정확도를 높이는 방법이 아니라 크기와 정확도를 맞바꾸는 선택지이며, $\lambda$를 깊이와 함께 고르면 손실이 줄어들 수 있다.

**한계.** 첫째, 최종 모델과 복잡도 감소 대안(동결 모델 RBC_SLA_Reg 대신 RBC_LA_Reg)은 26종의 비교 결과를 보고 정했으므로, 선택된 모델의 26종 성능은 다소 낙관적일 수 있다. 다만 LLDT는 전체 보정 후에도 유의하였다. 둘째, 평가 7종의 기존 결과는 설계 전에 알려져 있었고 Look-ahead의 계수도 10종에서 정했으므로, 10종의 결과는 탐색적으로 해석해야 한다. 셋째, 탐색 예산이 모델마다 9개 또는 27개로 달랐고, 하이퍼파라미터를 단일 검증 분할로 골라 작은 데이터에서는 선택의 변동이 컸다. 넷째, 26종으로는 0.1∼0.3%p 수준의 효과를 확정할 검정력이 부족하다. 다섯째, 분할 기준은 지니만 검토하였고, RBC_LA와 잎 벌점 모델은 결손·불균형 실험을 하지 않았다. 학습 시간은 같은 서버에서 여러 실험을 동시에 돌려 측정했으므로 참고치이다.

**향후 연구.** Look-ahead의 효과가 위쪽 분할에서 나오므로, 루트 근처에서만 후보를 넓게 비교하는 방식(SPLIT [11]과 같은 방향)과 반복 교차검증처럼 변동이 작은 선택 기준을 검토할 수 있다. 잎 벌점은 $\lambda$를 깊이와 함께 고르는 조건에서 다시 평가해야 하며, Look-ahead 트리를 앙상블의 기본 학습기로 쓰는 것도 후속 과제이다.

---

## VII. 결론 (CONCLUSION)

본 연구는 단일 의사결정나무의 분할 선택을 개선하는 노드별 탐색(Adaptive SPS, Selective SPS, ASPT)을 제안하고, 제한적 Look-ahead와 함께 공통 평가 환경과 독립 데이터셋 26종에서 평가하였다. 노드별 탐색은 CART보다 유의하게 낫지 않았고, 전체 후보를 탐색하는 SPS와 Adaptive SPS는 독립 데이터에서 CART보다 낮았다. 탐색 확률을 높여도 결과는 나빠지기만 했다. 탐색의 효과는 노드 특성이 아니라 위치에서 갈렸다. 무작위 분할의 대부분은 깊은 노드에서 일어나 예측을 거의 바꾸지 않았고, 루트 근처의 무작위 분할은 평균적으로 해로웠다. 반면 상위 후보를 자식의 결과로 고르는 제한적 Look-ahead는 독립 데이터에서 CART보다 0.87%p 높았고, 깊이 제약이 강할수록 효과가 컸다. 다만 설계 데이터 10종에서는 효과가 없었으므로, 데이터의 성격에 따라 효과가 달라질 수 있다. **단일 트리의 일반화를 높이려면 무작위 탐색의 빈도와 범위를 조절하기보다, 루트 근처의 분할을 그 결과까지 보고 고르는 방향이 더 유망하다.**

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
