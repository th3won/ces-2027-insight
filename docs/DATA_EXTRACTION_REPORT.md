# CES 2027 데이터 추출 및 교차 검증 보고서

- **작성 기준일**: 2026-12-18 (Deloitte 53p + 공식 `ces.tech` 보완 반영)
- **추출 파이프라인**: `scripts/build_normalized_data.py` + `scripts/enrich_deloitte_and_official.py` + `scripts/validate_dataset.ts` (Zod Schema + Foreign Key Verification)

## 1. 원본 문서 추출 현황
| 원본 문서 | 단위 수 | 추출 완료 | 비고 |
|---|---:|---:|---|
| KOTRA — `코트라_CES 2027 미리보기.pdf` | 84 pages | 84/84 (100%) | 1~83p 텍스트 추출 완료 (84p 뒤표지 여백) |
| 삼정KPMG — `삼정KPMG-CES프리뷰2027-20271207.pptx` | 71 slides | 71/71 (100%) | 텍스트·16개 임베디드 표 전수 추출 |
| Deloitte — `CES 2027 Preview by Deloitte.pdf` | 53 pages | 53/53 (100%) | 11/10 공식 집계(349건/297사/AI 61%)·7대 관전 포인트·정량 스펙·교통/부스 전수 추출 |
| CTA 공식 웹 — `ces.tech` / `cta.tech` | 6 official refs | 6/6 (100%) | Qualcomm CEO Cristiano Amon CES Foundry 기조연설, CTA/WMG 기조연설, Lenovo Sphere 게스트, Health Hub, Awards Showcase `#50243` |
| 로컬 중간 추출 파일 (`data/raw/`) | 208 units | 100% | `CES2027_source_extract.json` + `deloitte_extract.json` (로컬 전용, `.gitignore` & `.vercelignore` 보호) |

## 2. 정규화 및 중복 제거 결과
- **정규화 기업**: `127개사` (기존 102사 + Deloitte/공식 웹 25사 신규 보강: LG에너지솔루션, 삼성SDI, 딥엑스, 유니트리, 뉴라 로보틱스, 위로보틱스, AWS, 케이던스, IBM, 오라클, D-Wave, 퍼플렉시티, FORT Robotics, ElevenLabs, 히타치, 폭스콘, 슈나이더 일렉트릭, 드리미, 바디프랜드, 허사이, 브레인코, ASUS, Dexcom, Withings, 딜로이트)
- **정규화 제품**: `74건` (최고혁신상 **38건 전수**, KOTRA·Deloitte 확인 일반혁신상 **30건**, 주요 신제품 **6건**; NVIDIA Vera 40W/1.5TB, 삼성 SOCAMM2, LG에너지솔루션 Re.Pulse 7시간→10분, 에이아이비즈 예방정비 90% 단축, UBio-X 오프라인 <1초·KISA 1등급, LEADWAY 12분→7분 정량 스펙 교차 보강)
- **개별 확인 혁신상 레코드**: `68건` (최고혁신상 38건 + 혁신상 Honoree 30건 — 3개 날짜별 스냅샷 총계 353/349/398건과 엄격 분리)
- **혁신상 스냅샷 버전 관리 (3종 분리)**:
  - `2026-11-09` (삼정KPMG Slide 7): 혁신상 353 / 최고 38 / 한국 24 (63.2%)
  - `2026-11-10` (Deloitte p.11–12): 공식 수상 349 / 297개사 / 최고 38 / 한국 24 (63.2%) / AI 언급 61% / 최다 수상 TOP 10 기업·카테고리
  - `2026-11-15` (KOTRA p.21, 29, 32): 혁신상 398 (한국 58%) / 최고 46 / 한국 30 (65.2%) / AI 언급 70%
- **검증 부스 매핑**: `71건` (기존 49건 + Deloitte/공식 22건: Siemens `11512`, DEEPX `13719`, Unitree `15314`, AWS `3901`, Cadence `4218`, WIRobotics `40708`, Innovation Awards Showcase `50243`, Deloitte Skybox `W235/W234` 등)
- **통합한국관 지원기관**: `57개 기관` 전수 파싱 (완전통합 38기관 184사 + 부분통합 BI 19기관 358사 = **정확히 542개사** 일치)
- **행사 및 기조연설**: `38개 행사`, `8대 기조연설` (Qualcomm CEO Cristiano Amon CES Foundry 공식 기조연설 추가 + Deloitte 핵심 컨퍼런스 8건 추가)
- **로컬 RAG 검색 청크**: `208개 청크` (KOTRA 83p + KPMG 71s + Deloitte 53p + 공식 웹 1통합청크)

## 3. 검출된 출처 간 상충 및 커버리지 갭 (7건)
1. **[High · Schedule] 1월 6일 기조연설 편성 4자 교차 상충**: KOTRA(p.8–9, 12) 및 Deloitte p.6 개요는 8:30 AM 스텔란티스 / 2:00 PM WMG 기재, 삼정KPMG(Slide 9–10)·Deloitte p.15·**공식 ces.tech(2026-12-18)**는 8:30–10:00 AM CTA(Kinsey Fabrizio/Gary Shapiro) + WMG(Robert Kyncl), 10:40–11:05 AM Qualcomm CEO Cristiano Amon(CES Foundry) 기재. → 전 출처 병기 및 `Conflicting` 표시.
2. **[High · Award Statistics] 혁신상 집계 기준일·모수 3자 차이**: 삼정KPMG(11/09: 353·최고 38·한국 24) vs Deloitte(11/10: 349·297사·최고 38·한국 24·AI 61%) vs KOTRA(11/15: 398·최고 46·한국 30·65.2%·AI 70%). → 3개 `AwardSnapshot` 버전 분리.
3. **[Medium · Entity Description] 에이블인사이트 KOTRA 내부 불일치**: p.31/p.50 뇌종양 3D 진단 SW vs p.35 AI 디지털 마케팅 솔루션. → 두 내용 모두 기록 및 `Conflicting` 표시.
4. **[Medium · Coverage Gap] 삼성전자 최고혁신상 보고 총수(4) vs 확인 제품(2)**: 개별 목록에는 `Galaxy Z Fold8`, `Galaxy Z Fold8 Ultra` 2건(+일반 혁신상 `SOCAMM2`)만 확인. → 미확인 최고혁신상 2건 임의 생성 금지.
5. **[Medium · Award Statistics] KOTRA 한국 수상기업 표 등급 구분**: p.30–31 30개 목록 중 p.33–35 상세에서 6개사는 일반 혁신상(Honoree)으로 명시. → 정확한 등급 반영.
6. **[Low · Spelling/Alias] 한/영 이표기 정규화**: `OSMIA`/`OMIA`, `안암145`/`아남145`, `BizData`/`BizDate` → 대표명 정규화 및 `aliases` 보존.
7. **[Medium · Award Statistics] AI 관련 수상작 비중 집계 차이 (61% vs 70%)**: Deloitte(11/10, 349건 기준) 61% vs KOTRA(11/15, 398건 기준) 70%. → 기준일·키워드 집계 방식 차이를 명시하고 병기.

## 4. Zod 스키마 & 참조 무결성 검증
- `npx tsx scripts/validate_dataset.ts` 실행 결과: **PASS** (FK 누락 0건, 스키마 위반 0건, 통합한국관 기관 합계 57기관/542사 정확 일치).
