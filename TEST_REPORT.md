# TEST_REPORT — CES 2027 INSIGHT

- **검증 일시**: 2026-12-18 (Deloitte 53p + 공식 `ces.tech` 보완 반영)
- **대상 버전**: `ces-2027-insight@1.0.0`

## 1. Quality Gate 검증 요약
| 검증 항목 | 명령어 / 도구 | 결과 | 세부 근거 |
|---|---|---|---|
| 데이터 스키마·참조무결성 | `npm run build:data` (Zod + FK 검사) | **PASS** | 127개사, 74제품, 68수상작, 71부스, 57기관(542사), 38행사(8기조연설), 22기술, 7상충, 208 RAG 청크 100% 통과 |
| TypeScript 엄격 검사 | `npm run typecheck` (`tsc --noEmit`) | **PASS** | 오류 **0건** |
| ESLint 정적 분석 | `npm run lint` (`next lint`) | **PASS** | 경고 **0건**, 오류 **0건** |
| 단위 테스트 | `npm test` (Vitest 3.0.7) | **PASS** | **9/9 테스트 통과** (381ms) |
| 프로덕션 빌드 | `npm run build` (Next.js 15.5.12) | **PASS** | 19/19 정적·API 라우트 컴파일 성공 |
| E2E · 콘솔 오류 · 반응형 | `npm run test:e2e` (Playwright + Chrome) | **PASS** | **3/3 스위트 통과** (47.5s), 12개 전체 라우트 HTTP 200, 콘솔/페이지 오류 **0건**, 모바일(390px) 가로 오버플로우 0px |
| 보안·시크릿 노출 점검 | `.next/static/` 번들 + `.vercelignore` 감사 | **PASS** | 클라이언트 번들 내 API 키·시크릿·TODO 노출 **0건**, `data/raw/` (KOTRA/KPMG/Deloitte 원문 추출본) `.gitignore`·`.vercelignore` 보호 |

## 2. Vitest 단위 테스트 상세 (9/9 PASS)
1. Root `CesDatasetSchema` Zod 전체 유효성 검증 — **PASS**
2. 혁신상 날짜별 3종 스냅샷 분리(`2026-11-09` KPMG 353/38/한국 24 vs `2026-11-10` Deloitte 349/297사/38/한국 24/AI 61% vs `2026-11-15` KOTRA 398/46/한국 30·65.2%) — **PASS**
3. Deloitte 53p·공식 `ces.tech` 6건 통합, 최고혁신상 38건 전수, 통합한국관 57개 기관(542사), 127개사, 71부스, 8기조연설(Qualcomm Cristiano Amon 포함), 7건 상충 검증 — **PASS**
4. IANA Timezone 변환(`America/Los_Angeles` 1/5 18:30 PST → `Asia/Seoul` 1/6 11:30 KST +1일 롤오버) — **PASS**
5. 저장 일정 시간 충돌 감지 및 RFC 5545 `.ics` 캘린더 파일 생성 (`DTSTART:20270106T163000Z`) — **PASS**
6. Business Opportunity Lab 기본 가중치(25/25/20/15/15) 및 사용자 커스텀 정규화 가중 평균 계산 — **PASS**
7. Prompt Injection 필터링 및 외부 `https://` URL 화이트리스트 검증 — **PASS**
8. Local Grounded RAG 실제 KOTRA/KPMG/Deloitte(`SOCAMM2`·`Re.Pulse`) 출처 매칭 및 미일치 질의 시 환각 차단(`Unverified`) — **PASS**
9. 9대 AI 에이전트 `Orchestrator` 실행 및 감사 로그 기록 — **PASS**

## 3. Playwright E2E 시나리오 검증 상세 (3/3 PASS)
- **Suite 1 (12개 전체 라우트 순회 & 콘솔/페이지 오류 감사)**:
  - `/`, `/radar`, `/companies`, `/awards`, `/korea-pavilion`, `/enterprise-ai`, `/timeline`, `/expo-navigator`, `/opportunities`, `/assistant`, `/workspace`, `/sources` 전 페이지 HTTP 200 및 `console.error` 0건, `pageerror` 0건 확인.
  - 정적 빌드 시 `getCesCountdown()` SSR/CSR 분 차이로 발생한 React hydration mismatch(#418)를 `useEffect` 클라이언트 하이드레이션으로 해결하고 재검증 완료.
- **Suite 2 (8대 핵심 사용자 인터랙션)**:
  - D3 Technology Radar 블립 클릭 → 우측 상세 서랍 오픈
  - Company Explorer `NVIDIA` 검색 및 최대 3사 비교 패널 오픈
  - Innovation Awards **3종 스냅샷 전환**(`398개` KOTRA ↔ `349개`/`38개` Deloitte ↔ `353개`/`38개` KPMG)
  - Event Timeline 1/6 출처 상충 배너 확인 및 PST(`18:30`) ↔ KST(`11:30`) 시간대 변환 검증
  - Expo Navigator 부스 번호 `21108`(LG전자) 검색 및 방문 완료 체크 토글
  - Business Opportunity Lab 가중치 슬라이더 실시간 점수 재계산
  - AI Research Assistant 폐쇄망 AI 질의 실행 → 7단계 구조화 응답 및 원문 근거 검증
  - My Intelligence Workspace 개인 메모 저장 → 페이지 새로고침(`reload`) 후 LocalStorage 복원 확인
- **Suite 3 (모바일 반응형 `390×844` 검증)**:
  - 모바일 대시보드·기업 탐색 화면 렌더링, 가로 오버플로우 `<= 4px` 확인 및 캡처 저장.

## 4. 캡처된 화면 산출물 (`docs/screenshots/`)
- Desktop (`1440×900`): `desktop-01-dashboard.png`, `desktop-02-radar.png`, `desktop-04-awards.png`, `desktop-06-enterprise-ai.png`, `desktop-07-timeline.png`, `desktop-10-assistant.png`
- Mobile (`390×844`): `mobile-01-dashboard.png`, `mobile-03-companies.png`
