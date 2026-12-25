# TEST_REPORT — CES 2027 INSIGHT

- **검증 일시**: 2026-12-25 (공식 `ces.tech`·`live.ces.tech`·`cta.tech` 최신 발표 동기화 + Phase 2/4 로드맵 기능 + D3/UI 버그 수정 반영)
- **대상 버전**: `ces-2027-insight@1.0.0` (Branch: `feat/ces2027-dec25-full-update`)

## 1. Quality Gate 검증 요약
| 검증 항목 | 명령어 / 도구 | 결과 | 세부 근거 |
|---|---|---|---|
| 데이터 스키마·참조무결성 | `npx tsx scripts/validate_dataset.ts` (Zod + FK 검사) | **PASS** | 151개사, 78제품, 72수상작(최고 38·일반 34), 71부스, 57기관(542사), 46행사(8기조연설), 22기술, 7상충(1/6 공식 해소), 262 SourcePages, 259 RAG 청크 100% 통과 |
| 멱등성(Idempotency) 점검 | `python3 scripts/enrich_official_dec2026.py` 2회 연속 실행 | **PASS** | 중복 레코드 0건, 기존 `cmp-anker` 최고혁신상(`Anker soundcore Liberty 5 Pro Max`) 무손실 보존 |
| TypeScript 엄격 검사 | `npm run typecheck` (`tsc --noEmit`) | **PASS** | 오류 **0건** |
| ESLint 정적 분석 | `npm run lint` (`next lint`) | **PASS** | 경고 **0건**, 오류 **0건** |
| 단위 테스트 | `npm test` (Vitest 3.0.7) | **PASS** | **11/11 테스트 통과** (184ms) |
| 프로덕션 빌드 | `npm run build` (Next.js 15.5.12) | **PASS** | **21/21** 정적·API 라우트 컴파일 성공 (`/manifest.webmanifest`, `/robots.txt`, `/api/sync` POST 포함) |
| E2E · 콘솔 오류 · 반응형 | `npm run test:e2e` (Playwright + Chrome) | **PASS** | **3/3 스위트 통과** (36.2s), 12개 전체 라우트 HTTP 200, 콘솔/페이지 오류 **0건**, 모바일(390px) 4개 핵심 라우트 가로 오버플로우 ≤ 4px 및 하단 빠른 내비 검증 |
| 보안·3중 `noindex` 점검 | `next.config.ts` / `layout.tsx` / `robots.ts` / `git status` | **PASS** | `X-Robots-Tag`, `robots` 메타, `/robots.txt` 유지, `.env.local`·`data/raw/` 미추적 |

## 2. Vitest 단위 테스트 상세 (11/11 PASS)
1. Root `CesDatasetSchema` Zod 전체 유효성 검증 (`unitType: "web"`, `livestreamUrl`, `isCancelled` 포함) — **PASS**
2. 혁신상 날짜별 3종 스냅샷 분리(`2026-11-09` KPMG 353/38/한국 24 vs `2026-11-10` Deloitte 349/297사/38/한국 24/AI 61% vs `2026-11-15` KOTRA 398/46/한국 30·65.2%) — **PASS**
3. Deloitte 53p·삼일PwC 48p(Korea Next 8)·공식 `ces.tech` 12건 통합, 최고혁신상 38건 전수, 통합한국관 57기관(542사), 151개사, 46행사, 71부스, 8기조연설, 7상충 — **PASS**
4. 1/6 Stellantis 불참 확정·WMG 단독 확정으로 `conflict-keynote-jan6` 공식 해소(`Official Verified`, `requiresOfficialVerification: false`, `evt-kn-stellantis.isCancelled: true`) 및 기존 `cmp-anker` 최고혁신상 보존 — **PASS**
5. IANA Timezone 변환(`America/Los_Angeles` 1/5 18:30 PST → `Asia/Seoul` 1/6 11:30 KST +1일 롤오버) — **PASS**
6. 저장 일정 시간 충돌 감지 및 RFC 5545 `.ics` 캘린더 파일 생성 (`DTSTART:20270106T163000Z`) — **PASS**
7. Business Opportunity Lab 기본 가중치(25/25/20/15/15) 및 커스텀 정규화 가중 평균 계산 — **PASS**
8. Prompt Injection 필터링 및 외부 `https://` URL 화이트리스트 검증 — **PASS**
9. Local Grounded RAG 5대 출처(KOTRA·삼정KPMG·Deloitte·삼일PwC·공식 `ces.tech` 12/25) 매칭 및 미일치 질의 환각 차단(`Unverified`) — **PASS**
10. `runOfficialSyncDiff({ liveProbe: false })` 오프라인 변경점 Diff 리포트 결정론적 검증 — **PASS**
11. 9대 AI 에이전트 `Orchestrator` 실행 및 감사 로그 기록 — **PASS**

## 3. Playwright E2E 시나리오 검증 상세 (3/3 PASS)
- **Suite 1 (16.1s)**: 12개 전체 라우트 HTTP 200 렌더링, `console.error` 0건, `pageerror` 0건, 데스크톱 스크린샷 6종 갱신.
- **Suite 2 (10.4s)**:
  - D3 Technology Radar 블립 클릭 → 상세 서랍 오픈 (섹터 각도 보정 + 키보드 접근성 포함)
  - Company Explorer `NVIDIA` 검색 및 3사 비교 패널 오픈
  - Innovation Awards 3종 스냅샷 전환(`398개` KOTRA ↔ `349개`/`38개` Deloitte ↔ `353개`/`38개` KPMG)
  - Event Timeline **공식 해소 완료** 배너 확인, PST(`18:30 – 19:45 PST`) ↔ KST(`11:30 – 12:45 KST`) 변환, `Qualcomm` 검색 필터 검증
  - Expo Navigator 공식 운영 시간표 토글(`10:00–18:00`), 부스 `21108`(LG전자) 검색 및 방문 완료 체크
  - Business Opportunity Lab 가중치 슬라이더 재계산
  - AI Research Assistant 폐쇄망 AI 질의 실행 → 7단계 리포트 + `Markdown 복사` 버튼 확인
  - My Intelligence Workspace `PoC CSV (Jira/Linear)` 버튼 확인, 메모 저장 & 새로고침 복원
  - Sources 페이지 `공식 변경점 Diff 점검` 실행 → `[data-testid="official-sync-diff-panel"]` 내 `RESOLVED` 상태 확인
- **Suite 3 (4.9s)**: 모바일(`390×844`) `/`, `/companies`, `/expo-navigator`, `/timeline` 전 라우트에서 하단 빠른 내비(`mobile-bottom-nav`) 노출 및 가로 오버플로우 `<= 4px` 확인, 모바일 스크린샷 2종 갱신.

## 4. 캡처된 화면 산출물 (`docs/screenshots/`)
- Desktop (`1440×900`): `desktop-01-dashboard.png`, `desktop-02-radar.png`, `desktop-04-awards.png`, `desktop-06-enterprise-ai.png`, `desktop-07-timeline.png`, `desktop-10-assistant.png`
- Mobile (`390×844`): `mobile-01-dashboard.png`, `mobile-03-companies.png`
