# PRD — CES 2027 INSIGHT (CES 2027 Technology Intelligence Platform)

## 1. Product Vision & Identity
- **Project Name**: CES 2027 Technology Intelligence
- **Service Name**: **CES 2027 INSIGHT**
- **Slogan**: *Next Starts Here — Discover Technology. Explore Innovation. Build the Future.*
- **Default Language**: 한국어 (KO / EN bilingual switcher supported)
- **Target Personas**: 기업 경영진(CEO/CXO), CTO, 엔터프라이즈 IT 아키텍트, AI 엔지니어, 사업기획자, VC/투자자, 스타트업, CES 2027 참관객

## 2. Core Problem & Differentiation
단순 뉴스 클리핑이나 PDF 뷰어는 기업 의사결정(아키텍처 검토, PoC 후보 선정, 부스 동선 기획, 신규 사업 발굴)에 필요한 구조화된 교차 검증 데이터를 제공하지 못합니다.
**CES 2027 INSIGHT**는 KOTRA(84페이지)와 삼정KPMG(71슬라이드) 원본 보고서를 전수 추출·정규화·교차검증하여, 모든 수치와 기업·제품·부스·일정에 출처(페이지/슬라이드)와 기준일·검증 상태를 연결하는 **Local-first Technology Intelligence Platform**입니다.

## 3. Data Integrity Principles (Zero-Fabrication Policy)
1. 원문에 없는 기업, 제품, 부스 번호, 가격, 벤치마크 수치는 절대 생성하지 않으며 `null` / `미확인` / `검증 필요`로 표시합니다.
2. 혁신상 집계는 발표 시점별 스냅샷(`2026-11-09` 삼정KPMG 353/38 vs `2026-11-15` KOTRA 398/46)으로 엄격히 분리하며, 보고 총수와 원문 확인 개별 제품 수(63건)를 구분합니다.
3. 출처 간 불일치(예: 1월 6일 기조연설 스텔란티스 vs 워너뮤직그룹 편성, 에이블인사이트 KOTRA 내부 설명 불일치 등 6건)는 임의 병합하지 않고 `DataConflict` 장부에 원본 값 그대로 병기합니다.
4. 자체 분석 모델(Technology Radar 도입 단계, Business Opportunity Lab 가중 점수, Enterprise AI TO-BE 전략)은 모두 `AI Analysis` 배지로 사실 데이터와 명확히 분리합니다.

## 4. Information Architecture (12 Implemented Modules)
| # | Route | Module | Key Capabilities |
|---|---|---|---|
| 01 | `/` | Executive Dashboard | D-Day 카운트다운, 클릭 드릴다운 KPI 6종, 스냅샷 전환 도넛, 부문별 YoY 바차트, CTA 3축/KPMG 5키워드, 60주년 타임라인 |
| 02 | `/radar` | Technology Radar | D3.js 인터랙티브 9대 영역·4단계 레이더, 우측 상세 서랍(10개 분석 항목), PoC 후보 등록 |
| 03 | `/companies` | Company Explorer | 9종 다중 필터(국가/산업/CTA축/규모/전시관/스타트업/혁신상/한국관/검색), 최대 3개 기업 비교, 상세 서랍 |
| 04 | `/awards` | Innovation Awards Explorer | 11/9 vs 11/15 스냅샷 전환, 최고혁신상 38건 전수 + 확인 혁신상 25건, 국가별·카테고리 Treemap, 최대 3개 제품 비교 |
| 05 | `/korea-pavilion` | Korea Innovation Pavilion | 57개 기관 542개사 권역/통합유형 차트·전수 테이블, 6대 트랙 필터, KOTRA 사전·현장·사후 지원, 3대 성공사례 |
| 06 | `/enterprise-ai` | AI & Enterprise Infra | 5계층 아키텍처 스택, 10종 심층 AS-IS/TO-BE 분석, D3 기업-도메인 관계 그래프, CTA×엔터프라이즈 히트맵 |
| 07 | `/timeline` | Keynote & Event Timeline | IANA(`America/Los_Angeles`↔`Asia/Seoul`) 날짜 변경 반영, 1/6 상충 알림, 저장 일정 충돌 감지, `.ics` 다운로드 |
| 08 | `/expo-navigator` | Expo Navigator | 11개 전시관 개념도(비GPS 명시), 49개 검증 부스 검색, 4대 추천 관람 순서, 방문 체크리스트 및 현장 미팅 메모 |
| 09 | `/opportunities` | Business Opportunity Lab | 6대 우선 도메인 8종 시드 아이디어, 14개 사업 분석 항목, 사용자 조정 5대 가중치 슬라이더, 신규 아이디어 등록 |
| 10 | `/assistant` | AI Research Assistant | 로컬 하이브리드 RAG(154 청크) + 선택적 서버 LLM 어댑터, 7단계 구조화 응답, 9대 AI 에이전트 서비스 콘솔·감사로그 |
| 11 | `/workspace` | My Intelligence Workspace | Zustand+LocalStorage 영속화, 북마크·메모·PoC·리포트 보관, Markdown/JSON/CSV/인쇄 내보내기 및 JSON 복원 |
| 12 | `/sources` | Source & Data Management | 원본 3종 메타데이터, 155단위 페이지/슬라이드 요약 인덱스, 6건 출처 상충 장부, 공식 CES 동기화 모듈 상태, 오류 신고 |

## 5. User Scenarios
- **CTO / 아키텍트**: Dashboard에서 `+74%` 로보틱스·엔터프라이즈 트렌드 확인 → Enterprise AI에서 Vera CPU / DutchBoy Semi / SignTrail AS-IS·TO-BE 검토 → AI Research Assistant로 폐쇄망 솔루션 브리핑 생성 → Workspace에서 Markdown/인쇄 보고서 추출.
- **CES 출장자**: Timeline에서 KST/PST 전환 및 1/6 기조연설 상충 확인 후 `.ics` 다운로드 → Expo Navigator에서 부스 번호(`21108`, `3741`, `40021`, `50423-7`) 검색 및 관심기업 관람 체크리스트·미팅 메모 관리.
- **신사업 기획자 / 투자자**: Korea Pavilion에서 57개 기관·혁신상 스타트업 탐색 → Company Explorer 3사 비교 → Business Opportunity Lab 가중치 조정으로 최우선 신사업 과제 선정.
