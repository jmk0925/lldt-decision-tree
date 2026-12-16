const pptxgen = require("pptxgenjs");
const path = require("path");
const { applyTheme } = require("/Users/kyjin817/.claude/skills/synced/6e7ecb6e-171d-4a88-88d1-3f581496949d_c037d36a-4c1e-447a-bee6-5222f582242a/pptx/scripts/apply_theme.js");

const OUT = process.argv[2];
const FIG5 = "/Users/kyjin817/adaptive_sps/docs/analysis/tree_compare/fig5_cart_vs_lldt.png";

const THEME = {
  name: "LLDT Forest",
  headFontFace: "맑은 고딕",
  bodyFontFace: "맑은 고딕",
  colors: {
    dk1: "1F2A24", lt1: "FFFFFF", dk2: "23412E", lt2: "EEF3EE",
    accent1: "2F6B45", accent2: "8DB580", accent3: "D9822B", accent4: "6B7A72",
    accent5: "B8C9BD", accent6: "A23B3B", hlink: "2F6B45", folHlink: "6B7A72",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "제한적 Look-ahead를 이용한 단일 의사결정나무의 분할 선택";
const C = pres.SchemeColor;

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "TITLE",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.1, w: 11.7, h: 1.6, fontSize: 36, bold: true, color: C.background1, valign: "bottom" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.9, w: 11.7, h: 2.2, fontSize: 18, color: C.accent5, valign: "top" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.8, fontSize: 28, bold: true, color: C.text2, valign: "middle", align: "left" }, text: "" } },
    { placeholder: { options: { name: "sub", type: "body", x: 0.6, y: 1.1, w: 12.1, h: 0.45, fontSize: 15, color: C.accent4, valign: "top" }, text: "" } },
    { text: { text: "제한적 Look-ahead 의사결정나무 · 졸업 프로젝트 최종 발표", options: { x: 0.6, y: 7.05, w: 8, h: 0.3, fontSize: 10, color: C.accent4 } } },
  ],
  slideNumber: { x: 12.2, y: 7.05, w: 0.6, h: 0.3, fontSize: 10, color: C.accent4, align: "right" },
});

function content(section, title, sub) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  if (sub) s.addText(sub, { placeholder: "sub" });
  return s;
}
function card(s, x, y, w, h, fill, name) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, objectName: name });
}
function txt(s, t, o) { s.addText(t, Object.assign({ isTextBox: true, margin: 0.08, fontSize: 15, color: C.text1, valign: "top" }, o)); }
const AXIS = { catAxisLabelPos: "low", catAxisLabelColor: HEX.dk1, valAxisLabelColor: HEX.accent4, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", titleFontFace: "+mn-lt", catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, dataLabelFontSize: 12, valGridLine: { color: "DDE5DF", size: 0.75 }, catGridLine: { style: "none" }, showLegend: false };

// ---------- 1. 표지 ----------
pres.addSection({ title: "표지" });
let s = pres.addSlide({ masterName: "TITLE", sectionTitle: "표지" });
s.addText("제한적 Look-ahead를 이용한\n단일 의사결정나무의 분할 선택", { placeholder: "title" });
s.addText([
  { text: "Split Selection for Single Decision Trees with Limited Look-ahead", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "김유진 · 한지빈 · 정고운  |  가천대학교 스마트팩토리전공  |  2026. 12. 18" },
], { placeholder: "body" });
s.addNotes("제목과 팀을 소개합니다. 이번 발표는 최종 제안 모델인 LLDT를 중심으로, 왜 필요한지, 어떻게 작동하는지, CART보다 무엇이 나아졌는지를 보여 드립니다.");

// ---------- 2. Introduction ----------
pres.addSection({ title: "Introduction" });
s = content("Introduction", "연구 배경", "단일 의사결정나무는 해석이 쉽지만, 분할을 한 번에 하나씩 탐욕적으로 고른다");
card(s, 0.6, 1.8, 5.9, 4.9, HEX.lt2, "bg-card");
txt(s, "왜 단일 의사결정나무인가", { x: 0.85, y: 2.0, w: 5.4, h: 0.5, fontSize: 20, bold: true, color: C.text2 });
txt(s, [
  { text: "예측 근거가 분할 규칙의 경로로 그대로 보임", options: { bullet: true, breakLine: true } },
  { text: "불량 판정 근거를 엔지니어가 확인해야 하는 제조 품질관리에 적합", options: { bullet: true, breakLine: true } },
  { text: "정형 데이터에서 트리 모델은 여전히 딥러닝과 대등 [Grinsztajn 2022]", options: { bullet: true } },
], { x: 0.85, y: 2.6, w: 5.4, h: 3.8, fontSize: 18, paraSpaceAfter: 14 });
card(s, 6.85, 1.8, 5.85, 4.9, "FFFFFF", "problem-card");
s.addShape(pres.shapes.RECTANGLE, { x: 6.85, y: 1.8, w: 5.85, h: 4.9, fill: { color: "FFFFFF" }, line: { color: HEX.accent5, width: 1.25 }, objectName: "problem-outline" });
txt(s, "문제: CART의 근시안성", { x: 7.1, y: 2.0, w: 5.4, h: 0.5, fontSize: 20, bold: true, color: C.accent6 });
txt(s, [
  { text: "각 노드에서 지금 불순도를 가장 많이 줄이는 분할만 선택", options: { bullet: true, breakLine: true } },
  { text: "그 분할이 아래 노드에 남기는 결과는 보지 않음", options: { bullet: true, breakLine: true } },
  { text: "최적 트리 탐색은 NP-Hard → 비용이 너무 큼", options: { bullet: true, breakLine: true } },
  { text: "목표: 적은 추가 비용으로 분할의 결과까지 보고 고르기", options: { bullet: true, bold: true, color: C.accent1 } },
], { x: 7.1, y: 2.6, w: 5.4, h: 3.8, fontSize: 18, paraSpaceAfter: 14 });
s.addNotes("단일 트리는 해석성이 장점이지만, CART는 현재 이득만 보고 분할을 고릅니다. 최적 트리는 비용이 너무 크기 때문에, 적은 비용으로 분할의 결과까지 보는 방법이 필요합니다.");

// ---------- 3. Motivation ----------
pres.addSection({ title: "Motivation" });
s = content("Motivation", "연구 동기", "위쪽 분할을 바꾸면 결과가 크게 달라짐 (데이터셋 10종, 확률적 분할 트리 600개를 같은 fold의 CART와 비교)");
s.addChart(pres.charts.BAR, [{ name: "CART 대비 Macro-F1(%p)", labels: ["루트", "깊이 1", "깊이 2", "깊이 3 이상", "무작위 분할 없음"], values: [-1.19, -0.79, 0.0, 0.16, -0.12] }],
  Object.assign({ x: 0.6, y: 1.75, w: 7.2, h: 4.9, barDir: "col", chartColors: [HEX.accent1], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0.00;-0.00;0.00", dataLabelColor: HEX.dk1,
    showTitle: true, title: "가장 얕은 무작위 분할의 위치별 성능 (CART 대비 %p)", titleFontSize: 14, titleColor: HEX.dk2, valAxisMinVal: -1.5, valAxisMaxVal: 0.5, valAxisMajorUnit: 0.5, objectName: "position-chart" }, AXIS));
card(s, 8.2, 1.85, 4.5, 2.2, HEX.lt2, "stat1");
txt(s, "40%", { x: 8.4, y: 1.95, w: 4.1, h: 0.95, fontSize: 48, bold: true, color: C.accent1 });
txt(s, "루트·깊이 1이 무작위인 run 233개 중 CART보다 나았던 비율 (이 run들의 평균 +2.08%p)", { x: 8.4, y: 2.95, w: 4.1, h: 1.0, fontSize: 14 });
card(s, 8.2, 4.3, 4.5, 2.35, HEX.lt2, "stat2");
txt(s, "위쪽에 더 나은 분할이 있는 경우가 적지 않다", { x: 8.4, y: 4.45, w: 4.1, h: 0.8, fontSize: 16, bold: true, color: C.text2 });
txt(s, "하지만 무작위로 고르면 좋은 경우와 나쁜 경우를 가리지 못해 평균은 손해 → 분할의 결과를 미리 평가해 골라야 함", { x: 8.4, y: 5.2, w: 4.1, h: 1.4, fontSize: 14 });
s.addNotes("루트나 깊이 1의 분할을 바꾸면 평균적으로 성능이 떨어지지만, 그 가운데 40%는 오히려 좋아졌습니다. 즉 위쪽에 더 좋은 분할이 있는데 무작위로는 그것을 골라내지 못합니다. 그래서 분할의 결과를 미리 보고 고르는 방법을 제안합니다.");

// ---------- 4. Research questions ----------
s = content("Motivation", "연구 질문", "제안 모델 LLDT를 중심으로 네 가지를 검증");
const rq = [
  ["RQ1", "성능", "LLDT는 CART와 확률적 분할 방법보다 일반화 성능이 높은가?"],
  ["RQ2", "복잡도·비용·안정성", "트리 크기, 깊이, 학습 시간, seed 간 편차는 CART와 어떻게 다른가?"],
  ["RQ3", "구성 요소", "자식 노드 평가, 후보 제한, 무작위 탐색은 각각 어떤 영향을 주는가?"],
  ["RQ4", "제조 조건", "결손과 불균형이 있는 조건에서도 성능을 유지하는가?"],
];
rq.forEach((r, i) => {
  const x = 0.6 + (i % 2) * 6.15, y = 1.85 + Math.floor(i / 2) * 2.5;
  card(s, x, y, 5.95, 2.25, HEX.lt2, "rq" + i);
  s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: y + 0.35, w: 0.95, h: 0.95, fill: { color: HEX.accent1 }, line: { color: HEX.accent1 }, objectName: "rq-dot" + i });
  txt(s, r[0], { x: x + 0.3, y: y + 0.35, w: 0.95, h: 0.95, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0 });
  txt(s, r[1], { x: x + 1.45, y: y + 0.3, w: 4.3, h: 0.5, fontSize: 18, bold: true, color: C.text2 });
  txt(s, r[2], { x: x + 1.45, y: y + 0.85, w: 4.3, h: 1.2, fontSize: 17 });
});
s.addNotes("연구 질문은 제안 모델 LLDT를 기준으로 성능, 복잡도와 비용, 구성 요소의 효과, 제조 조건에서의 유지 여부 네 가지입니다.");

// ---------- 5. Proposed method ----------
pres.addSection({ title: "Proposed Method" });
s = content("Proposed Method", "제안 방법: 제한적 Look-ahead 의사결정나무 (LLDT)", "각 노드에서 후보 3개만 남기고, 자식 노드에서 얻을 수 있는 이득까지 더해 분할을 고른다");
const steps = [
  ["1", "후보 선정", "현재 지니 이득이 큰 순서로 상위 3개 변수의 최적 분할 c₁, c₂, c₃\n(c₁ = CART의 선택)"],
  ["2", "자식 평가", "후보마다 두 자식에서 얻을 수 있는 최고 이득 G*ₗ, G*ᵣ 계산\n(부모 기준 상위 √d개 변수만)"],
  ["3", "선택", "2단계 점수가 가장 큰 후보로 실제 분할\n(같으면 현재 이득이 큰 쪽)"],
];
steps.forEach((st, i) => {
  const x = 0.6 + i * 4.15;
  card(s, x, 1.8, 3.85, 2.6, HEX.lt2, "step" + i);
  s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: 2.0, w: 0.6, h: 0.6, fill: { color: HEX.accent1 }, line: { color: HEX.accent1 }, objectName: "step-dot" + i });
  txt(s, st[0], { x: x + 0.25, y: 2.0, w: 0.6, h: 0.6, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0 });
  txt(s, st[1], { x: x + 1.0, y: 2.03, w: 2.7, h: 0.55, fontSize: 19, bold: true, color: C.text2 });
  txt(s, st[2], { x: x + 0.25, y: 2.75, w: 3.45, h: 1.6, fontSize: 16 });
  if (i < 2) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 3.88, y: 2.9, w: 0.24, h: 0.4, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 }, objectName: "arrow" + i });
});
card(s, 0.6, 4.7, 12.1, 2.1, "FFFFFF", "formula-bg");
s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 4.7, w: 12.1, h: 2.1, fill: { color: "FFFFFF" }, line: { color: HEX.accent5, width: 1.25 }, objectName: "formula-outline" });
txt(s, [
  { text: "Score(c) = Δ(c) + (nₗ / n) · G*ₗ(c) + (nᵣ / n) · G*ᵣ(c)", options: { fontSize: 26, bold: true, color: C.text2 } },
], { x: 0.9, y: 4.85, w: 11.5, h: 0.7, fontFace: "Cambria Math" });
txt(s, [
  { text: "Δ(c): ", options: { bold: true } }, { text: "후보 c의 현재 지니 이득 (CART가 보는 값)     " },
  { text: "nₗ, nᵣ, n: ", options: { bold: true } }, { text: "왼쪽·오른쪽 자식, 현재 노드의 표본 수", options: { breakLine: true } },
  { text: "G*ₗ, G*ᵣ: ", options: { bold: true } }, { text: "각 자식에서 한 번 더 나눌 때 얻을 수 있는 최고 지니 이득", options: { breakLine: true } },
  { text: "의미: ", options: { bold: true, color: HEX.accent1 } }, { text: "두 단계 동안 줄어드는 지니 불순도의 총량 → 따로 정할 가중치가 없음", options: { color: HEX.accent1 } },
], { x: 0.9, y: 5.5, w: 11.5, h: 1.25, fontSize: 15, paraSpaceAfter: 4 });
s.addNotes("LLDT는 세 단계로 분할을 고릅니다. 이득 상위 3개 후보를 남기고, 각 후보로 나눴을 때 두 자식에서 얻을 수 있는 최고 이득을 구한 뒤, 현재 이득과 자식 이득을 자식 크기로 가중해 더한 점수로 고릅니다. 첫 후보가 CART의 선택이므로 자식 평가가 그것을 지지하면 CART와 같은 분할이 됩니다. 기존 CART와의 차이는 현재 노드만이 아니라 한 단계 아래 노드까지 본다는 점입니다.");

// ---------- 6. Worked example ----------
s = content("Proposed Method", "계산 예시: 지폐 진위 데이터의 루트 노드", "OpenML 1462 (1,372개, 변수 4개) — CART는 V1, LLDT는 V2를 고른다");
const hdr = (t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 }, align: "center" } });
const cell = (t, o) => ({ text: t, options: Object.assign({ align: "center" }, o || {}) });
s.addTable([
  [hdr("후보"), hdr("현재 이득 Δ"), hdr("자식 크기"), hdr("G*ₗ , G*ᵣ"), hdr("2단계 점수")],
  [cell("c₁ : V1 < 0.320"), cell("0.247", { bold: true, color: HEX.accent6 }), cell("657 / 715"), cell("0.147 , 0.053"), cell("0.247 + 0.070 + 0.028 = 0.345")],
  [cell("c₂ : V2 < 5.161", { bold: true }), cell("0.117"), cell("932 / 440"), cell("0.288 , 0.160"), cell("0.117 + 0.195 + 0.051 = 0.363", { bold: true, color: HEX.accent1, fill: { color: "E3F0E5" } })],
  [cell("c₃ : V3 < 8.683"), cell("0.047"), cell("1,272 / 100"), cell("0.222 , 0.010"), cell("0.047 + 0.206 + 0.001 = 0.253")],
], { x: 0.6, y: 1.85, w: 12.1, colW: [2.4, 1.9, 1.9, 2.2, 3.7], fontSize: 15, color: HEX.dk1, border: { type: "solid", pt: 0.75, color: "C9D6CC" }, rowH: 0.55, valign: "middle", objectName: "example-table" });
card(s, 0.6, 4.35, 5.9, 2.35, HEX.lt2, "cart-box");
txt(s, "CART", { x: 0.85, y: 4.5, w: 5.4, h: 0.5, fontSize: 18, bold: true, color: C.accent6 });
txt(s, "현재 이득이 가장 큰 V1(0.247)을 선택. 자식에서 더 나눌 여지(0.147, 0.053)는 보지 않음", { x: 0.85, y: 5.05, w: 5.4, h: 1.5, fontSize: 18 });
card(s, 6.8, 4.35, 5.9, 2.35, "E3F0E5", "lldt-box");
txt(s, "LLDT", { x: 7.05, y: 4.5, w: 5.4, h: 0.5, fontSize: 18, bold: true, color: C.accent1 });
txt(s, "V2는 현재 이득이 절반 이하지만, 두 자식이 한 번 더 잘 나뉨(0.288, 0.160) → 두 단계 합이 가장 큼(0.363) → V2 선택", { x: 7.05, y: 5.05, w: 5.4, h: 1.5, fontSize: 18 });
s.addNotes("실제 숫자로 보면, CART는 현재 이득이 가장 큰 V1을 고릅니다. LLDT는 V2로 나누면 지금 이득은 작지만 두 자식이 잘 나뉘어 두 단계를 합친 점수가 0.363으로 가장 크다고 판단해 V2를 고릅니다.");

// ---------- 7. Tree comparison ----------
s = content("Proposed Method", "CART와 LLDT의 트리 구조", "같은 데이터, 같은 깊이(3)에서 잎 수는 같고 오분류는 절반 이하");
s.addImage({ path: FIG5, x: 0.6, y: 1.65, w: 12.1, h: 4.1, objectName: "tree-figure", altText: "CART와 LLDT 깊이 3 트리 비교 그림" });
const tstats = [["잎 수", "8 → 8", "같음"], ["학습 오분류", "84 → 35", "−58%"], ["교차검증 Macro-F1", "0.935 → 0.965", "+3.0%p"]];
tstats.forEach((t, i) => {
  const x = 0.6 + i * 4.15;
  card(s, x, 5.85, 3.85, 0.95, HEX.lt2, "tstat" + i);
  txt(s, t[0], { x: x + 0.2, y: 5.92, w: 1.9, h: 0.8, fontSize: 14, color: C.accent4, valign: "middle" });
  txt(s, [{ text: t[1], options: { bold: true, color: HEX.dk2, breakLine: true } }, { text: t[2], options: { fontSize: 12, color: HEX.accent1 } }], { x: x + 1.9, y: 5.9, w: 1.85, h: 0.85, fontSize: 17, valign: "middle", align: "right" });
});
s.addNotes("루트를 바꾼 효과는 트리 전체에 나타납니다. CART는 V1을 반복해서 쓰고도 84개를 틀렸지만, LLDT는 V2로 먼저 나눠 같은 잎 8개로 35개만 틀렸습니다. 트리를 키우지 않고 같은 크기에서 더 나은 구조를 찾는다는 점이 핵심입니다.");

// ---------- 8. Experimental setup ----------
pres.addSection({ title: "Experimental Setup" });
s = content("Experimental Setup", "실험 설계", "모든 모델은 같은 구현체에서 분할 선택만 바꾸고, 같은 분할·전처리·하이퍼파라미터 탐색을 사용");
const setup = [
  ["데이터", ["설계·예비 비교: 제조·산업 5종 + 일반 5종", "주 평가: 설계에 쓰지 않은 OpenML-CC18 26종", "성능을 보지 않고 조건으로 선정, 중복 행은 그룹 분할"]],
  ["절차", ["층화 5-fold × seed 3개 (SECOM은 시간 순서 분할)", "깊이 {3,5,8} × 최소 잎 {2,5,10}을 학습 fold 내부 검증으로 선택", "전처리는 학습 fold에서만 계산"]],
  ["비교 모델 (17개)", ["제안: LLDT / 대안: RBC_LA, RBC_LA_Reg", "확률적 분할: SPT, Adaptive, Selective, ASPT, ASPT_LLDT", "기존 방법: CART, 축소 이득, RBC-CART, 가지치기 등"]],
  ["평가 지표", ["Macro-F1 (클래스별 F1 평균). 차이는 %p (= ×100)", "잎 수, 깊이, 학습 시간, seed 간 표준편차", "Wilcoxon·Friedman 검정, 16개 비교 전체 보정"]],
];
setup.forEach((b, i) => {
  const x = 0.6 + (i % 2) * 6.15, y = 1.8 + Math.floor(i / 2) * 2.55;
  card(s, x, y, 5.95, 2.35, HEX.lt2, "setup" + i);
  txt(s, b[0], { x: x + 0.3, y: y + 0.2, w: 5.4, h: 0.5, fontSize: 18, bold: true, color: C.text2 });
  txt(s, b[1].map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < b[1].length - 1 } })), { x: x + 0.3, y: y + 0.75, w: 5.45, h: 1.5, fontSize: 15, paraSpaceAfter: 6 });
});
s.addNotes("데이터는 설계에 쓴 10종과, 설계에 쓰지 않은 OpenML 26종입니다. 모든 모델이 같은 분할과 같은 하이퍼파라미터 탐색 범위를 쓰고, 성능뿐 아니라 잎 수, 깊이, 학습 시간, 안정성을 함께 봅니다.");

// ---------- 9. Main result ----------
pres.addSection({ title: "Results" });
s = content("Results", "결과 1: 예측 성능", "설계에 쓰지 않은 독립 26종, 깊이·최소 잎은 내부 검증으로 선택");
const r9 = [["LLDT (제안)", 0.87], ["ASPT_LLDT", 0.77], ["RBC_LA", 0.35], ["ASPT", 0.19], ["Selective SPT", 0.14], ["축소 이득 CART", 0.12], ["RBC-CART", 0.11], ["RBC_LA_Reg", -0.23], ["SPT", -0.70], ["Adaptive SPT", -0.75]];
s.addChart(pres.charts.BAR, [{ name: "CART 대비 Macro-F1(%p)", labels: r9.map((r) => r[0]).reverse(), values: r9.map((r) => r[1]).reverse() }],
  Object.assign({ x: 0.6, y: 1.7, w: 7.6, h: 5.15, barDir: "bar", chartColors: [HEX.accent1], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0.00;-0.00;0.00", dataLabelColor: HEX.dk1,
    showTitle: true, title: "CART 대비 Macro-F1 차이 (%p)", titleFontSize: 14, titleColor: HEX.dk2, valAxisMinVal: -1.0, valAxisMaxVal: 1.2, valAxisMajorUnit: 0.5, objectName: "main-chart" }, AXIS));
card(s, 8.55, 1.8, 4.15, 2.6, "E3F0E5", "main-stat");
txt(s, "+0.87%p", { x: 8.75, y: 1.9, w: 3.8, h: 1.0, fontSize: 48, bold: true, color: C.accent1 });
txt(s, "LLDT의 CART 대비 Macro-F1\n19승 7패, 16개 비교 전체 보정 p = 0.015\n95% 신뢰구간 [+0.42, +1.32]%p", { x: 8.75, y: 2.9, w: 3.8, h: 1.4, fontSize: 14 });
card(s, 8.55, 4.6, 4.15, 2.25, HEX.lt2, "main-note");
txt(s, [
  { text: "보정 후 유의하게 높은 모델은 LLDT와 ASPT_LLDT(p = 0.043)뿐, ASPT_LLDT는 LLDT보다 높지 않음", options: { bullet: true, breakLine: true } },
  { text: "다클래스 3종 제외 시 +0.72%p (보정 전 p = 0.007)", options: { bullet: true, breakLine: true } },
  { text: "SPT·Adaptive는 CART보다 낮음", options: { bullet: true } },
], { x: 8.75, y: 4.75, w: 3.85, h: 2.0, fontSize: 14, paraSpaceAfter: 6 });
s.addNotes("주 결과입니다. 설계에 쓰지 않은 26종에서 LLDT는 CART보다 0.87%p 높았고, 비교한 16개 모델 전체로 보정해도 유의했습니다. 클래스가 많은 데이터셋을 빼도 유지됩니다. 반면 무작위 분할을 섞는 SPT와 Adaptive SPT는 CART보다 낮았습니다.");

// ---------- 10. Complexity / cost / stability ----------
s = content("Results", "결과 2: 복잡도 · 비용 · 안정성", "독립 26종, 잎 수·학습 시간은 CART 대비 중앙값, seed 편차는 seed 간 Macro-F1 표준편차(%p)");
const H = (t) => hdr(t);
const rowsC = [
  ["LLDT (제안)", "0.7415", "+0.87%p", "1.15배", "6.86", "1.75배", "0.82"],
  ["RBC_LA (대안: 성능·비용)", "0.7364", "+0.35%p", "1.02배", "6.96", "1.45배", "1.15"],
  ["RBC_LA_Reg (대안: 복잡도)", "0.7305", "−0.23%p", "0.45배", "6.57", "1.49배", "0.96"],
  ["CART", "0.7328", "—", "1", "7.03", "1", "1.00"],
  ["ASPT", "0.7347", "+0.19%p", "1.02배", "7.04", "1.08배", "0.93"],
  ["SPT", "0.7259", "−0.70%p", "1.08배", "7.17", "1.06배", "1.53"],
];
const tbl = [[H("모델"), H("Macro-F1"), H("CART 대비"), H("잎 수"), H("깊이"), H("학습 시간"), H("seed 편차")]].concat(rowsC.map((r, i) => r.map((v, j) => cell(v, {
  align: j === 0 ? "left" : "center", bold: i === 0, fill: { color: i === 0 ? "E3F0E5" : (i === 3 ? "F1F4F2" : "FFFFFF") },
  color: (i === 2 && j === 3) || (i === 0 && j === 2) ? HEX.accent1 : (i === 5 && j === 6 ? HEX.accent6 : HEX.dk1),
}))));
s.addTable(tbl, { x: 0.6, y: 1.75, w: 12.1, colW: [3.5, 1.4, 1.5, 1.3, 1.2, 1.6, 1.6], fontSize: 15, border: { type: "solid", pt: 0.75, color: "C9D6CC" }, rowH: 0.52, valign: "middle", objectName: "complexity-table" });
const notes10 = [["LLDT", "깊이는 CART와 같고(6.86 vs 7.03) 잎은 15% 많음. 비용은 자식 평가에서 오는 1.75배"], ["RBC_LA_Reg", "잎을 절반 이하로 줄이면서 CART와 유의한 차이 없음(p = 0.41). 해석성 우선 시 선택지"], ["안정성", "LLDT의 seed 편차는 CART보다 작고(비유의), SPT는 유의하게 큼(p = 0.010)"]];
notes10.forEach((n, i) => {
  const x = 0.6 + i * 4.15;
  card(s, x, 5.65, 3.85, 1.2, HEX.lt2, "c10-" + i);
  txt(s, [{ text: n[0] + "  ", options: { bold: true, color: HEX.dk2 } }, { text: n[1] }], { x: x + 0.15, y: 5.72, w: 3.6, h: 1.08, fontSize: 14 });
});
s.addNotes("성능만이 아니라 복잡도와 비용도 함께 봤습니다. LLDT는 깊이가 CART와 같고 잎이 15% 많으며 학습 시간은 1.75배입니다. 해석성을 우선하면 RBC_LA_Reg가 잎을 절반 이하로 줄이면서도 CART와 차이가 없습니다. 안정성 면에서는 SPT만 CART보다 유의하게 불안정했습니다.");

// ---------- 11. Depth / 10 datasets / robustness ----------
s = content("Results", "결과 3: 조건별 결과", "깊이를 5로 고정하면 LLDT의 이점이 커짐");
s.addChart(pres.charts.BAR, [{ name: "깊이 5 고정", labels: ["LLDT", "RBC_LA", "RBC_LA_Reg"], values: [2.60, 0.64, 0.49] }, { name: "깊이 탐색", labels: ["LLDT", "RBC_LA", "RBC_LA_Reg"], values: [0.87, 0.35, -0.23] }],
  Object.assign({}, AXIS, { x: 0.6, y: 1.7, w: 6.4, h: 5.1, barDir: "col", barGrouping: "clustered", chartColors: [HEX.accent3, HEX.accent1], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0.00;-0.00;0.00", dataLabelColor: HEX.dk1,
    showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "+mn-lt", showTitle: true, title: "독립 26종 CART 대비 Macro-F1 (%p)", titleFontSize: 14, titleColor: HEX.dk2, valAxisMinVal: -0.5, valAxisMaxVal: 3.0, valAxisMajorUnit: 0.5, objectName: "depth-chart" }));
const r11 = [
  ["깊이 5 고정", "CART 평균이 0.733 → 0.686으로 낮아지고 LLDT 이득은 +2.60%p(23승 3패)로 커짐. 깊이 하나만 본 결과임"],
  ["설계 데이터 10종", "17개 모델 모두 CART와 유의한 차이 없음(Friedman p = 0.113). LLDT −0.12%p. 계수 결정에 쓴 데이터라 탐색적으로 해석"],
  ["제조 조건 (결손)", "모델 간 유의한 차이 없음(p = 0.579). 센서 그룹 고장 시 하락: CART −0.073, LLDT −0.055"],
];
r11.forEach((r, i) => {
  const y = 1.8 + i * 1.7;
  card(s, 7.3, y, 5.4, 1.5, HEX.lt2, "r11-" + i);
  txt(s, r[0], { x: 7.5, y: y + 0.1, w: 5.0, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
  txt(s, r[1], { x: 7.5, y: y + 0.5, w: 5.0, h: 0.95, fontSize: 13 });
});
s.addNotes("깊이를 5로 고정하면 LLDT의 이득이 2.6%p로 커집니다. 트리가 얕을수록 위쪽 분할 하나의 비중이 크기 때문입니다. 설계에 쓴 10종에서는 어떤 모델도 CART와 유의한 차이가 없었고, 결손 조건에서는 LLDT가 센서 그룹 고장에서 하락이 작았습니다.");

// ---------- 12. Ablation ----------
pres.addSection({ title: "Ablation Study" });
s = content("Ablation Study", "Ablation Study", "구성 요소를 바꾼 두 모델의 Macro-F1 차이 (독립 26종, %p, p는 보정 전)");
const ab = [["자식 이득으로 선택* (LLDT − ASPT)", 0.68], ["무작위 분할 추가 (ASPT_LLDT − LLDT)", -0.10], ["하위 트리 평가 (RBC_LA − RBC-CART)", 0.24], ["탐색 후보 제한 (ASPT − Adaptive)", 0.94], ["노드별 탐색 확률 (Adaptive − SPT)", -0.05], ["잎 수 벌점 (RBC_LA_Reg − RBC_LA)", -0.58], ["벌점을 Look-ahead에 반영 (RBC_LA_Reg − RBC_CART_Reg)", 0.32]];
s.addChart(pres.charts.BAR, [{ name: "차이(%p)", labels: ab.map((a) => a[0]).reverse(), values: ab.map((a) => a[1]).reverse() }],
  Object.assign({ x: 0.6, y: 1.7, w: 7.9, h: 5.15, barDir: "bar", chartColors: [HEX.accent1], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0.00;-0.00;0.00", dataLabelColor: HEX.dk1,
    valAxisMinVal: -1.0, valAxisMaxVal: 1.25, valAxisMajorUnit: 0.5, objectName: "ablation-chart" }, AXIS, { catAxisLabelFontSize: 11 }));
const abn = [
  ["고르는 기준", "이득 상위 후보를 자식 이득으로 고르면 확률적으로 고를 때보다 +0.68%p (p = 0.020). *후보 범위도 일부 다름"],
  ["탐색의 양", "노드별 확률 배분은 효과 없음(p = 0.96). SPT 탐색 확률을 0.5·0.7·1.0으로 높이면 −3.7 / −6.3 / −15.5%p (평가 7종)"],
  ["잎 수 벌점", "정확도 −0.58%p 대신 잎 절반 이하. 같은 벌점의 사후 가지치기보다 +0.32%p (p = 0.053, 비유의)"],
];
abn.forEach((n, i) => {
  const y = 1.8 + i * 1.72;
  card(s, 8.8, y, 3.9, 1.55, HEX.lt2, "ab-" + i);
  txt(s, n[0], { x: 9.0, y: y + 0.08, w: 3.5, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
  txt(s, n[1], { x: 9.0, y: y + 0.48, w: 3.55, h: 1.05, fontSize: 12 });
});
s.addNotes("구성 요소를 하나씩 바꿔 봤습니다. 이득이 높은 후보를 무작위로 고르느냐 자식 이득으로 고르느냐가 0.68%p 차이를 만들었고, 무작위를 다시 섞으면 이득이 없었습니다. 탐색 확률을 노드별로 배분하거나 높이는 것은 효과가 없거나 오히려 손해였습니다. 즉 성능을 바꾼 것은 탐색의 양이 아니라 고르는 기준입니다.");

// ---------- AI 활용 및 검증 ----------
pres.addSection({ title: "AI 활용 및 검증" });
s = content("AI 활용 및 검증", "AI 활용 및 검증", "AI 결과는 그대로 쓰지 않고, 재실행·대조·손계산으로 확인한 뒤 반영");
const aiCols = [
  ["활용한 부분", [
    "모델 코드 구현 보조 (LLDT, RBC_LA 등)",
    "실험 설정 파일, 통계 분석 스크립트",
    "논문·발표 초안, 그림 코드",
  ]],
  ["검증한 방법", [
    "같은 설정을 서버에서 다시 실행 → CART 390개 run 결과 일치",
    "팀원 CART 구현과 공통 CART → 예측 100% 일치 (3개 데이터 × 3개 설정)",
    "후보 1개(K_c = 1)면 LLDT = CART 트리, 계수 0이면 기존 모델과 같은 트리",
    "계산 예시 점수(0.345 / 0.363 / 0.253)는 손으로 다시 계산",
  ]],
  ["AI가 틀렸던 부분", [
    "\"10종은 설계용이니 Look-ahead 계열은 26종만 실행\" → 표마다 모델 구성이 달라지는 설계 오류로 판단, 10종 추가 실행",
    "다클래스 데이터의 빈 값을 프로토콜 불일치로 잘못 판정 → 직접 확인 후 정정",
  ]],
];
aiCols.forEach((col, i) => {
  const x = 0.6 + i * 4.15;
  card(s, x, 1.8, 3.85, 5.0, i === 2 ? "F6ECEC" : HEX.lt2, "ai-" + i);
  txt(s, col[0], { x: x + 0.2, y: 1.95, w: 3.45, h: 0.5, fontSize: 18, bold: true, color: i === 2 ? C.accent6 : C.text2 });
  txt(s, col[1].map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < col[1].length - 1 } })), { x: x + 0.2, y: 2.55, w: 3.5, h: 4.1, fontSize: 14, paraSpaceAfter: 10 });
});
s.addNotes("AI는 코드, 분석 스크립트, 문서 초안에 썼습니다. 결과는 서버 재실행, 다른 구현과의 예측 대조, 손계산으로 확인했고, AI가 제안한 설계 판단이 틀린 경우에는 실험을 다시 돌려 바로잡았습니다.");

// ---------- 13. Conclusion ----------
pres.addSection({ title: "Conclusion" });
s = content("Conclusion", "결론", "연구 질문별 답: 단일 트리에서는 무작위성을 더하기보다 위쪽 분할을 그 결과까지 보고 고르는 것이 효과적");
const con = [
  ["RQ1", "성능", "독립 26종에서 CART 대비 +0.87%p (보정 p = 0.015). 보정 후 유의한 모델은 LLDT 계열뿐. 설계 10종에서는 차이 없음"],
  ["RQ2", "복잡도·비용", "깊이·seed 편차는 CART와 같은 수준, 잎 1.15배, 학습 시간 1.75배. 잎을 줄이려면 RBC_LA_Reg (0.45배)"],
  ["RQ3", "구성 요소", "자식 이득으로 고르는 기준이 핵심 (+0.68%p). 무작위 분할 추가, 노드별 탐색 확률은 효과 없음"],
  ["RQ4", "제조 조건", "결손 시 하락은 CART와 유의한 차이 없음. 드문 불량의 FNR ≥ 0.90은 단일 트리 공통 한계"],
];
con.forEach((c, i) => {
  const y = 1.75 + i * 1.28;
  card(s, 0.6, y, 12.1, 1.12, i === 0 ? "E3F0E5" : HEX.lt2, "con" + i);
  s.addShape(pres.shapes.OVAL, { x: 0.8, y: y + 0.16, w: 0.8, h: 0.8, fill: { color: HEX.accent1 }, line: { color: HEX.accent1 }, objectName: "con-dot" + i });
  txt(s, c[0], { x: 0.8, y: y + 0.16, w: 0.8, h: 0.8, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0 });
  txt(s, c[1], { x: 1.8, y: y + 0.12, w: 1.9, h: 0.88, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
  txt(s, c[2], { x: 3.7, y: y + 0.12, w: 8.8, h: 0.88, fontSize: 15, valign: "middle" });
});
s.addNotes("정리하면, 적은 비용으로 자식 노드의 결과를 반영하는 LLDT를 제안했고, 설계에 쓰지 않은 데이터에서 보정 후에도 CART보다 유의하게 높았습니다. 깊이와 안정성은 CART와 같은 수준이며, 해석성을 우선하면 잎 수 벌점 변형을 쓸 수 있습니다.");

// ---------- 14. Limitations ----------
s = content("Conclusion", "한계 및 향후 연구", "");
card(s, 0.6, 1.5, 5.95, 5.3, HEX.lt2, "lim");
txt(s, "한계", { x: 0.85, y: 1.65, w: 5.4, h: 0.5, fontSize: 20, bold: true, color: C.accent6 });
txt(s, [
  { text: "최종 모델은 26종 비교 결과로 정함 → 성능이 다소 낙관적일 수 있음 (16개 전체 보정 후에도 유의)", options: { bullet: true, breakLine: true } },
  { text: "설계 데이터 10종에서는 LLDT 효과 없음 → 데이터 성격에 따라 달라질 수 있음", options: { bullet: true, breakLine: true } },
  { text: "탐색 예산 9개 / 27개로 모델마다 다름, 단일 검증 분할", options: { bullet: true, breakLine: true } },
  { text: "지니 기준만 검토, RBC_LA 계열은 결손 실험 미실시", options: { bullet: true } },
], { x: 0.85, y: 2.25, w: 5.45, h: 4.4, fontSize: 15, paraSpaceAfter: 10 });
card(s, 6.75, 1.5, 5.95, 5.3, "E3F0E5", "fut");
txt(s, "향후 연구", { x: 7.0, y: 1.65, w: 5.4, h: 0.5, fontSize: 20, bold: true, color: C.accent1 });
txt(s, [
  { text: "후보 수와 자식 평가 변수 수를 데이터 크기에 맞게 정하기", options: { bullet: true, breakLine: true } },
  { text: "위쪽 레벨에서만 후보를 넓게 비교 (SPLIT 방식)", options: { bullet: true, breakLine: true } },
  { text: "잎 수 벌점 λ를 깊이와 함께 선택", options: { bullet: true, breakLine: true } },
  { text: "LLDT를 앙상블의 기본 학습기로 활용", options: { bullet: true } },
], { x: 7.0, y: 2.25, w: 5.45, h: 4.4, fontSize: 15, paraSpaceAfter: 10 });
s.addNotes("한계와 향후 연구입니다. 최종 모델을 같은 평가 데이터의 비교로 골랐다는 점, 설계 데이터에서는 효과가 없었다는 점을 밝혀 둡니다.");

// ---------- Appendix ----------
pres.addSection({ title: "부록" });
s = content("부록", "부록 A. 17개 모델 평균 순위 (독립 26종)", "탐색 조건, 데이터셋별 순위의 평균 (낮을수록 좋음), Friedman p = 4.8e-10");
const rk = [["ASPT_LLDT", 4.92, "+0.77"], ["LLDT", 5.42, "+0.87"], ["RBC_LA", 6.71, "+0.35"], ["LLDT v2", 7.38, "+0.55"], ["λ-정규화 CART", 7.92, "+0.27"], ["축소 이득 CART", 8.19, "+0.12"], ["ASPT", 8.38, "+0.19"], ["RBC-CART", 8.46, "+0.11"], ["Selective SPT", 8.69, "+0.14"],
  ["CART", 9.17, "—"], ["Gini_LA_Reg", 9.81, "−0.34"], ["RBC_LA_Reg", 9.83, "−0.23"], ["RBC_CART_Reg", 11.35, "−0.55"], ["RBC_SLA_Reg", 11.37, "−0.51"], ["CART_Reg", 11.54, "−0.47"], ["Adaptive SPT", 11.77, "−0.75"], ["SPT", 12.08, "−0.70"]];
const half = (a) => [[H("#"), H("모델"), H("평균 순위"), H("CART 대비")]].concat(a.map((r, i) => [cell(String(r.i)), cell(r[0], { align: "left", bold: r[0] === "LLDT" }), cell(r[1].toFixed(2)), cell(r[2])]));
rk.forEach((r, i) => (r.i = i + 1));
s.addTable(half(rk.slice(0, 9)), { x: 0.6, y: 1.75, w: 5.95, colW: [0.6, 2.55, 1.4, 1.4], fontSize: 13, border: { type: "solid", pt: 0.75, color: "C9D6CC" }, rowH: 0.47, valign: "middle", objectName: "rank-a" });
s.addTable(half(rk.slice(9)), { x: 6.75, y: 1.75, w: 5.95, colW: [0.6, 2.55, 1.4, 1.4], fontSize: 13, border: { type: "solid", pt: 0.75, color: "C9D6CC" }, rowH: 0.47, valign: "middle", objectName: "rank-b" });
s.addNotes("17개 모델 전체 순위입니다. ASPT_LLDT는 순위는 1위지만 LLDT 대비 이득이 없어 LLDT를 최종 모델로 정했습니다.");

s = content("부록", "부록 B. Adaptive SPS의 탐색 확률", "비교 모델 Adaptive SPS가 노드마다 탐색 확률을 정하는 방법과 실제 탐색 빈도");
card(s, 0.6, 1.75, 6.3, 5.05, HEX.lt2, "ad-f");
txt(s, "m = clip((G₁ − G₂) / G₁, 0, 1)", { x: 0.85, y: 1.95, w: 5.8, h: 0.75, fontSize: 30, bold: true, color: C.text2, fontFace: "Cambria Math" });
txt(s, "p_node = p_max × (1 − m)", { x: 0.85, y: 2.75, w: 5.8, h: 0.75, fontSize: 30, bold: true, color: C.text2, fontFace: "Cambria Math" });
txt(s, [
  { text: "G₁, G₂: ", options: { bold: true } }, { text: "1위·2위 변수의 최고 지니 이득", options: { breakLine: true } },
  { text: "m: ", options: { bold: true } }, { text: "두 변수의 상대적 격차 (0∼1)", options: { breakLine: true } },
  { text: "p_max: ", options: { bold: true } }, { text: "탐색 확률 상한 (0.1, 0.2, 0.3 중 검증으로 선택)", options: { breakLine: true } },
  { text: "예: ", options: { bold: true } }, { text: "G₁ = 0.20, G₂ = 0.15, p_max = 0.3\n→ m = 0.25, p_node = 0.225" },
], { x: 0.85, y: 3.7, w: 5.85, h: 2.9, fontSize: 15, paraSpaceAfter: 8 });
const ad = [["0.092", "m의 중앙값 (노드 3,035개)"], ["0.272", "p_node의 중앙값 (상한 0.3에 가까움)"], ["15.2%", "실제로 무작위 분할된 노드 비율 (SPT는 20.1%)"]];
ad.forEach((a, i) => {
  const y = 1.75 + i * 1.72;
  card(s, 7.2, y, 5.5, 1.5, i === 2 ? "E3F0E5" : HEX.lt2, "ad-" + i);
  txt(s, a[0], { x: 7.4, y: y + 0.2, w: 2.2, h: 1.1, fontSize: 36, bold: true, color: C.accent1, valign: "middle" });
  txt(s, a[1], { x: 9.6, y: y + 0.2, w: 2.95, h: 1.1, fontSize: 14, valign: "middle" });
});
s.addNotes("Adaptive SPS의 탐색 확률 수식입니다. 상관된 변수가 2위에 오는 경우가 많아 m이 대부분 0에 가까웠고, 탐색 확률은 상한 근처, 실제 무작위 분할 노드는 약 15%였습니다. 노드별 배분이 효과를 내지 못한 이유입니다.");

s = content("부록", "부록 C. 제조 조건의 결손 유형별 Macro-F1 변화", "제조·산업 5종, 결손 없음 대비 Macro-F1 변화 (모든 모델이 같은 결손 마스크)");
s.addChart(pres.charts.BAR, [{ name: "결손 유형 평균", labels: ["CART", "LLDT"], values: [-0.065, -0.061] }, { name: "센서 그룹 고장", labels: ["CART", "LLDT"], values: [-0.073, -0.055] }],
  Object.assign({}, AXIS, { x: 0.6, y: 1.7, w: 7.6, h: 5.1, barDir: "col", barGrouping: "clustered", chartColors: [HEX.accent5, HEX.accent1], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.000", dataLabelColor: HEX.dk1,
    showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "+mn-lt", valAxisMinVal: -0.1, valAxisMaxVal: 0, valAxisMajorUnit: 0.02, objectName: "missing-chart" }));
const mc = [["p = 0.579", "결손 조건 단일 트리 간 Friedman 검정 (차이 없음)"], ["−0.049", "센서 그룹 고장 시 ASPT_LLDT 하락 (가장 작음)"], ["FNR ≥ 0.90", "불량이 드문 SECOM·Seismic Bumps에서 모든 단일 트리"]];
mc.forEach((a, i) => {
  const y = 1.8 + i * 1.72;
  card(s, 8.55, y, 4.15, 1.5, HEX.lt2, "mc-" + i);
  txt(s, a[0], { x: 8.75, y: y + 0.1, w: 3.8, h: 0.6, fontSize: 24, bold: true, color: C.accent1 });
  txt(s, a[1], { x: 8.75, y: y + 0.72, w: 3.8, h: 0.7, fontSize: 13 });
});
s.addNotes("결손 조건에서 단일 트리는 비슷하게 반응했고(Friedman p = 0.579), LLDT는 센서 그룹 고장에서 하락이 가장 작은 편이었습니다.");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
