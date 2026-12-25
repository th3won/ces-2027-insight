# CES 2027 데이터 추출 및 교차 검증 보고서

- **작성 기준일**: 2026-12-25 (4대 리포트: KOTRA 84p + 삼정KPMG 71s + Deloitte 53p + 삼일PwC 미래산업 2027 48p + 공식 `ces.tech` 6건 통합)
- **추출 파이프라인**: `scripts/build_normalized_data.py` + `scripts/enrich_deloitte_and_official.py` + `scripts/enrich_pwc_future2027.py` + `scripts/validate_dataset.ts`

## 1. 원본 문서 추출 및 중복 대조 현황
| 원본 문서 | 단위 수 | 추출 완료 | 비고 |
|---|---:|---:|---|
| KOTRA — `코트라_CES 2027 미리보기.pdf` | 84 pages | 84/84 (100%) | 1~83p 텍스트 추출 (`(1).pdf` SHA-256 동일 검증) |
| 삼정KPMG — `삼정KPMG-CES프리뷰2027-20271207.pptx` | 71 slides | 71/71 (100%) | 텍스트·16개 표 전수 추출 (`(1).pptx` SHA-256 동일 검증) |
| Deloitte — `CES 2027 Preview by Deloitte.pdf` | 53 pages | 53/53 (100%) | `딜로이트--CES 2027 프리뷰.pdf`와 53/53p 텍스트 0-diff 동일 확인 |
| **삼일PwC — `미래산업 리포트 2027: Korea Next 8`** | **48 pages** | **48/48 (100%)** | S/N: `2612W-RP-138` (Dec 2026), 8대 미래 성장산업·국가별 기술격차·전략기업 20사·신사업 2건 반영 |
| CTA 공식 웹 — `ces.tech` / `cta.tech` | 6 official refs | 6/6 (100%) | Qualcomm CEO Cristiano Amon CES Foundry 기조연설, CTA/WMG 기조연설, Lenovo Sphere 게스트, Health Hub, Awards Showcase `#50243` |
| 로컬 중간 추출 파일 (`data/raw/`) | 256 units | 100% | 로컬 전용, `.gitignore` & `.vercelignore` 완전 제외 |

## 2. 정규화 및 중복 제거 결과
- **정규화 기업**: `147개사` (KOTRA·KPMG 102사 + Deloitte/공식 25사 + 삼일PwC Korea Next 8 전략기업 20사: 두산에너빌리티, 효성중공업, LS전선, HD현대중공업, 삼성SDS, LG CNS, 현대오토에버, 루닛, 뷰노, 삼성바이오로직스, 알테오젠, 한화에어로스페이스, 한화시스템, KAI, 쎄트렉아이, 인텔리안테크, 팔란티어, 안두릴, 아이온큐, CFS)
- **정규화 제품**: `74건` (최고혁신상 **38건 전수**, 확인 일반혁신상 **30건**, 주요 신제품 **6건**)
- **개별 확인 혁신상 레코드**: `68건` (최고혁신상 38건 + 혁신상 Honoree 30건 — 3개 날짜별 스냅샷 총계 353/349/398건과 엄격 분리)
- **국가 미래 성장산업 벤치마크 (`Korea Next 8`)**: 8개 산업군(AI 인프라, 미래 모빌리티, 제조 AI, 바이오헬스, K-Culture, 차세대 에너지, 우주·첨단방위, 프런티어 기술) 정량 지표·미국/중국 대비 기술격차·정부/기업 과제 구조화
- **신규 사업기회 (`BusinessOpportunity`)**: `10건` (중소 제조 AI 구독형 AX, 공공·국방 PQC/소버린 AI 거버넌스 2건 추가)
- **검증 부스 매핑**: `71건` (11개 전시 권역 연결)
- **통합한국관 지원기관**: `57개 기관` 전수 파싱 (정확히 **542개사** 일치)
- **행사 및 기조연설**: `38개 행사`, `8대 기조연설`
- **로컬 RAG 검색 청크**: `253개 청크` (KOTRA 83p + KPMG 71s + Deloitte 53p + 공식 웹 1 + 삼일PwC 45p 유효 텍스트 청크)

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
