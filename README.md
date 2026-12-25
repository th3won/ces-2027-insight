# CES 2027 INSIGHT — Technology Intelligence Platform

> **Next Starts Here** — *Discover Technology. Explore Innovation. Build the Future.*

KOTRA(`CES 2027 미리보기`, 84페이지), 삼정KPMG(`CES 2027 프리뷰`, 71슬라이드), Deloitte(`CES 2027 Preview by Deloitte`, 53페이지), **삼일PwC(`미래산업 리포트 2027: Korea Next 8`, 48페이지)** 4대 분석 리포트와 **공식 `ces.tech`·`live.ces.tech`·`cta.tech` 발표(12건, 2026-12-25 기준)**를 전수 추출·정규화·교차검증하여 구축한 **Production-ready Technology Intelligence Platform**입니다.

## 주요 특징
- **Zero-Fabrication & Provenance First**: 모든 기업(151사)·제품(78건)·혁신상(72건: 최고 38·일반 34)·부스(71건)·통합한국관 기관(57곳/542사)·행사(46건·8대 기조연설)·신사업 아이디어(10건)·Korea Next 8 국가 산업 벤치마크에 원문 출처·페이지/슬라이드/웹 URL·기준일·검증 상태를 연결했습니다.
- **Cross-Source Conflict Transparency & Official Resolution**: 1월 6일 기조연설 4자 상충은 **2026-12-22 Stellantis 불참·취소 확정 및 WMG(08:30 AM PST) 단독 확정**으로 공식 해소했으며 감사 이력을 보존했습니다. 혁신상 3자 기준일 차이(11/9 353·38 vs 11/10 349·38·297사 vs 11/15 398·46) 등 총 **7건**을 투명하게 관리합니다.
- **3-Layer Search Indexing Protection (`noindex`)**: `X-Robots-Tag`, `<meta name="robots" content="noindex, nofollow, nocache">`, `/robots.txt` (`Disallow: /`) 적용.
- **Offline-Ready PWA & Field Mobile UX**: Web App Manifest(`manifest.ts`), network-first Service Worker(`public/sw.js`), 오프라인 현장 모드 배지, 모바일 하단 빠른 내비게이션 바 제공.
- **12대 전문 인텔리전스 모듈**:
  1. `01` Executive Dashboard (D-Day, **2026-12-25 공식 업데이트 하이라이트**, KPI 드릴다운, 3종 스냅샷 전환 차트, CTA 3축·KPMG 5키워드·Deloitte 7관전포인트·**삼일PwC Korea Next 8 벤치마크**, 60주년 타임라인)
  2. `02` Technology Radar (D3.js 9대 영역·4단계 인터랙티브 레이더 + 키보드 접근성 + 상세 서랍)
  3. `03` Company Explorer (9종 필터, 최대 3사 비교, 우측 상세 서랍)
  4. `04` Innovation Awards Explorer (11/9 KPMG · 11/10 Deloitte · 11/15 KOTRA 3종 스냅샷 분리, TOP 10 기업·카테고리, Treemap, 최대 3제품 비교)
  5. `05` Korea Innovation Pavilion (57기관 542사 전수 테이블, 6트랙, KOTRA 지원·성공사례 3선)
  6. `06` AI & Enterprise Infrastructure (5계층 스택, 10종 AS-IS/TO-BE, D3 클릭 가능 관계 그래프, 히트맵)
  7. `07` Keynote & Event Timeline (8대 기조연설·46행사[IPS 정책·`live.ces.tech` 생중계 포함], IANA PST↔KST 변환, 취소/생중계/검색 필터, `.ics` 다운로드)
  8. `08` Expo Navigator (11개 권역 개념도, **공식 구역별 운영 시간표**, South Hall 3 50,000 ft² 로보틱스 전용관, 71부스 검색·진척도·체크리스트 CSV·북마크)
  9. `09` Business Opportunity Lab (6대 도메인, 10종 사업기회, 사용자 조정 가중치 슬라이더, 신규 등록)
  10. `10` AI Research Assistant (로컬 하이브리드 RAG **259청크** + Markdown 복사 + 선택적 LLM + 9대 에이전트 콘솔)
  11. `11` My Intelligence Workspace (LocalStorage 영속화, Markdown/JSON/CSV/**PoC Jira·Linear CSV**/인쇄 내보내기)
  12. `12` Source & Data Management (**262단위** 요약·웹 인덱스, 7건 상충·해소 장부, **공식 변경점 Diff 점검 모듈**)

## 빠른 시작
```bash
npm install
npm run dev
# 브라우저에서 http://127.0.0.1:3027 열기
```

## 검증 명령어
```bash
npm run build:data   # Python 정규화 + Zod 스키마·참조무결성 검증
npm run typecheck    # TypeScript strict 검사 (0 errors)
npm test             # Vitest 단위 테스트
npm run build        # Next.js 프로덕션 빌드
npm run test:e2e     # Playwright E2E + 데스크톱/모바일 화면 캡처
```

## 프로젝트 문서
- [PRD.md](./PRD.md) · [ARCHITECTURE.md](./ARCHITECTURE.md) · [DATA_DICTIONARY.md](./DATA_DICTIONARY.md)
- [SECURITY.md](./SECURITY.md) · [DEPLOYMENT.md](./DEPLOYMENT.md) · [TEST_REPORT.md](./TEST_REPORT.md)
- [ROADMAP.md](./ROADMAP.md) · [docs/DATA_EXTRACTION_REPORT.md](./docs/DATA_EXTRACTION_REPORT.md)
