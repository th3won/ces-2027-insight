# TEST_REPORT — CES 2027 INSIGHT

- **검증 일시**: 2026-12-26 (전수 검사 및 보완 패스: 데이터·RAG 무결성 복구, 검증기 강화, 딥링크/상태 동기화, 라이트 모드·Recharts 툴팁 대비, 접근성, 빈 상태, PWA/보안 헤더, 백업 라운드트립)
- **대상 버전**: `ces-2027-insight@1.0.0` (Branch: `feat/ces2027-full-audit-polish`, 기반: `origin/main` `529cc5e`)

## 1. Quality Gate 검증 요약
| 검증 항목 | 명령어 / 도구 | 결과 | 세부 근거 |
|---|---|---|---|
| 데이터 스키마·강화 참조무결성 | `npx tsx scripts/validate_dataset.ts` (Zod + 중복 ID + 전체 FK + 부스/수상 플래그 + RAG 품질) | **PASS** | 151개사, 78제품, 72수상작(최고 38·일반 34), 71부스, 57기관(542사), 46행사(8기조연설), 22기술, 7상충, 262 SourcePages, 259 RAG 청크(전수 `searchText >= 20`자) 100% 통과 |
| 멱등성(Idempotency) 점검 | `python3 scripts/enrich_official_dec2026.py` 2회 연속 실행 + `diff -u` | **PASS** | 2회 실행 결과 바이트 단위 동일(`IDEMPOTENT OK`) |
| TypeScript 엄격 검사 | `npm run typecheck` (`tsc --noEmit`) | **PASS** | 오류 **0건** |
| ESLint 정적 분석 | `npm run lint` (`next lint`) | **PASS** | 경고 **0건**, 오류 **0건** |
| 단위 테스트 | `npm test` (Vitest 3.0.7) | **PASS** | **13/13 테스트 통과** (210ms) |
| 프로덕션 빌드 | `npm run build` (Next.js 15.5.12) | **PASS** | **21/21** 정적·API 라우트 컴파일 성공 |
| E2E · 콘솔 오류 · 반응형 · 라이트 모드 | `npm run test:e2e` (Playwright + Chrome) | **PASS** | **4/4 스위트 통과** (52.5s), 12개 전체 라우트 HTTP 200, 콘솔/페이지 오류 **0건**, 모바일(390px) 오버플로우 ≤ 4px, 딥링크·`⌘K` 실시간 동기화·빈 상태 초기화·라이트 모드 6개 라우트·보안/SW 헤더 검증 |
| 보안·3중 `noindex` 점검 | `next.config.ts` / `layout.tsx` / `robots.ts` / `git status` | **PASS** | `X-Robots-Tag`, `Permissions-Policy`, `/sw.js` `no-cache`, `robots` 메타, `/robots.txt` 유지, `.env.local`·`data/raw/` 미추적 |

## 2. 전수 검사 주요 보완 내역
- **데이터·RAG 무결성 복구 ([`enrich_official_dec2026.py`](scripts/enrich_official_dec2026.py))**:
  - `cmp-neubreze`의 끊어진 `similarCompanyIds` (`cmp-tombot`) → `cmp-gasian`으로 교체 및 전 기업 자기참조/중복 정리
  - `booths` 테이블 대비 누락·비정규 부스 번호 동기화 (`cmp-abbott` `50243` 추가, `cmp-oracle` `FR-02`, `cmp-dwave` `FR-04`, `cmp-perplexity` `Bowtie 3` 정규화)
  - `cmp-hlmando`의 `isAwardWinner` 플래그 불일치(`false` → `true`) 수정
  - 20자 미만 삼일PwC 챕터 구분 RAG 청크 5건(`rag-pwc-015/028/032/036/040`)을 `koreaNext8Benchmarks` 지표·기업·요약 기반으로 보강
- **검증기 강화 ([`validate_dataset.ts`](scripts/validate_dataset.ts))**: 중복 ID, `similarCompanyIds`/`venueIds`/`supportingOrgId`/`website`/이벤트/키노트/연사/기술/신사업 전체 FK, 부스·수상 플래그 정합성, `rag-chunks.json` 중복 ID 및 `searchText >= 20`자 검사 추가
- **딥링크·실시간 쿼리 동기화**: `/radar?tech=`, `/?next8=#korea-next-8`, `/companies?q=&pillar=&angle=`, `/awards?q=`, `/timeline?q=`, `/expo-navigator?booth=`, `/opportunities?id=`, `/sources#conflicts` 전부 `<Suspense>` + `useEffect` 동기화 및 `GlobalSearchModal` 연동 완료
- **라이트 모드·접근성·UX**: 공용 [`chart-theme.ts`](src/lib/chart-theme.ts)로 Recharts 툴팁 테마 적응화, 다크 전용 하드코딩 배지(`bg-slate-800/700`) 개선, `DetailDrawer`·`GlobalSearchModal`·모바일 드로어 `aria-labelledby`/`aria-label`/스크롤 잠금/`Escape` 닫기 적용, 전 페이지 빈 상태 + 필터 초기화 버튼 및 엔터티 교차 링크 추가
- **워크스페이스·PWA·보안 헤더**: `workspace.ts` 시드 날짜 `2026-12-25` 갱신 및 `importWorkspaceJson`의 `opportunityWeights` 검증·복원 버그 수정, `next.config.ts` `Permissions-Policy` 및 `/sw.js` `no-cache` 추가, `public/sw.js` `v3` 전체 12개 라우트 프리캐시 및 `navigate` 한정 루트 폴백 적용

## 3. Vitest 단위 테스트 상세 (13/13 PASS)
1. Root `CesDatasetSchema` Zod 전체 유효성 검증 — **PASS**
2. 혁신상 날짜별 3종 스냅샷 분리(`2026-11-09` KPMG / `2026-11-10` Deloitte / `2026-11-15` KOTRA) — **PASS**
3. Deloitte 53p·삼일PwC 48p·공식 `ces.tech` 12건 통합 및 핵심 수량 불변식 검증 — **PASS**
4. 1/6 Stellantis/WMG 상충 공식 해소 및 기존 `cmp-anker` 최고혁신상 보존 — **PASS**
5. IANA Timezone 변환(PST → KST +1일 롤오버) — **PASS**
6. 저장 일정 시간 충돌 감지 및 RFC 5545 `.ics` 생성 — **PASS**
7. Business Opportunity Lab 기본/커스텀 정규화 가중 평균 계산 — **PASS**
8. Prompt Injection 필터링 및 외부 `https://` URL 화이트리스트 검증 — **PASS**
9. Local Grounded RAG 5대 출처 매칭 및 미일치 질의 환각 차단(`Unverified`) — **PASS**
10. `runOfficialSyncDiff({ liveProbe: false })` 결정론적 변경점 Diff 검증 — **PASS**
11. 9대 AI 에이전트 `Orchestrator` 실행 및 감사 로그 기록 — **PASS**
12. *(신규)* 전체 교차참조 FK 무결성, `booths` ↔ `company.boothNumbers`, `awards` ↔ `isAwardWinner`/`isBestOfInnovation`, `rag-chunks.json` 중복 ID 및 길이(`>= 20`) 검증 — **PASS**
13. *(신규)* `exportWorkspaceJson()` ↔ `importWorkspaceJson()` 커스텀 `opportunityWeights` 보존 및 비정상 값 기본값 폴백 검증 — **PASS**

## 4. Playwright E2E 시나리오 검증 상세 (4/4 PASS)
- **Suite 1 (16.5s)**: 12개 전체 라우트 HTTP 200 렌더링, `console.error` 0건, `pageerror` 0건, 데스크톱 스크린샷 6종 갱신.
- **Suite 2 (12.7s)**: Radar, Company Compare, Award 3종 스냅샷, Timeline PST/KST·공식 해소 배너·검색, Expo Navigator 운영시간표·부스 방문 체크, Opportunity 슬라이더, RAG 질의·Markdown 복사, Workspace PoC CSV·메모 영속화, Sources Diff 점검.
- **Suite 3 (5.4s)**: 모바일(`390×844`) 4개 핵심 라우트 하단 빠른 내비 및 가로 오버플로우 `<= 4px` 확인.
- **Suite 4 (13.8s, 신규)**: 보안/SW HTTP 헤더(`X-Robots-Tag: noindex`, `Permissions-Policy`, `/sw.js` `no-cache`), `/radar?tech=`, `/companies?pillar=&angle=`, `/timeline?q=`, `/opportunities?id=` 딥링크, `/companies` 내 `⌘K` 실시간 쿼리 동기화, 빈 상태 및 필터 초기화, 라이트 모드 토글 후 6개 주요 페이지 콘솔/페이지 오류 **0건** 및 `desktop-light-04-awards.png` 캡처.

## 5. 캡처된 화면 산출물 (`docs/screenshots/`)
- Desktop Dark (`1440×900`): `desktop-01-dashboard.png`, `desktop-02-radar.png`, `desktop-04-awards.png`, `desktop-06-enterprise-ai.png`, `desktop-07-timeline.png`, `desktop-10-assistant.png`
- Desktop Light (`1440×900`): `desktop-light-04-awards.png`
- Mobile (`390×844`): `mobile-01-dashboard.png`, `mobile-03-companies.png`
