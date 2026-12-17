# archive

최종 논문([docs/paper/final.md](../docs/paper/final.md))에 직접 쓰이지 않는 개발 과정 파일을 보관함. 2026-12-17 정리.

`docs/ANALYSIS_PLAN.md`는 사전 등록 기록이라 당시 경로(`configs/tau_select.yaml`, `scripts/depth_matched.py` 등)를 그대로 두었음. 해당 파일은 이 폴더 아래 같은 이름으로 있음. 삭제하지 않고 옮기기만 했으므로 내용은 그대로임.

| 폴더 | 내용 |
|---|---|
| `notebooks/` | 팀원 개발 노트북(.ipynb)과 내보내기 zip. `scripts/build_lldt_v2.py`는 여기의 `LLDT_Research.ipynb`, `LLDT_v2_Research.ipynb`를 읽음 |
| `paper/` | 이전 원고: 긴 원고 `draft_ko.md`(상세 결과 표 포함), 짧은 원고 `draft_short_ko.md`, 12/16 기준 예상 질문 `qa_prep.md` |
| `presentation/` | 이전 발표 자료(HTML) |
| `analysis/` | 최종 논문에 쓰지 않은 분석: v2·정규화 모델 트리 비교(`tree_compare_latest`), VTE 트리 비교(`tree_compare_vte`), 트리 갤러리(`tree_compare_final`), 깊이 맞춤 정규화 비교(`depth_matched`), 이전 그림 4·5(`figures/`), 이전 순위 그림 `model_ranking_17.pdf` |
| `design/` | 최종 논문에서 뺀 VTE(검증 기반 상위 탐색) 설계 문서 |
| `configs/` | τ 진단·VTE 실험 설정 (`tau_*`, `vte_*`, `exp_vte_final`) |
| `scripts/` | τ 선정(`select_tau.py`), 깊이 맞춤 비교(`depth_matched.py`). 저장소 루트에서 `python archive/scripts/<이름>.py`로 실행 |
| `docs/` | 결손 실험 대시보드(`missing_dashboard/`), 초기 팀 공통 환경 안내(`env_guide.html`) |

`src/`의 주석에 나오는 노트북 이름(예: `02_SPT_Baseline.ipynb`)은 구현 출처 표기이며, 해당 파일은 `notebooks/`에 있음.
