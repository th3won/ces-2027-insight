# ROADMAP — 향후 기능 개선 로드맵

## Phase 2 (2027년 1월 CES 공식 추가 발표 대응)
- **✅ 공식 CES 변경점 Diff 점검 & 1/6 상충 해소 (2026-12-25 반영)**: `src/lib/ces-sync.ts` 및 `POST /api/sync`로 변경점 Diff 점검 엔진을 구현하고, Stellantis 불참(12/22)·WMG 확정(1/6 08:30 AM PST)·IPS 정책 세션·`live.ces.tech` 생중계·South Hall 3 50,000 ft² 로보틱스 전용관을 반영했습니다. (향후 2027년 1월 4일 2차 발표 시 실시간 폴링 확장 예정)
- **통합한국관 542개사 전수 디렉토리 임포트**: KOTRA 공식 통합 디렉토리 CSV/JSON 확보 시 542개사 전체 부스·품목 자동 매핑.

## Phase 3 (엔터프라이즈 멀티유저 & 협업 확장)
- **PostgreSQL + pgvector 마이그레이션**: 로컬 JSON/BM25 RAG 인덱스를 벡터+키워드 하이브리드 DB로 고도화하고 팀 단위 공유 워크스페이스 및 RBAC 권한 부여.
- **SSO / 사내 폐쇄망 LLM(vLLM·Ollama) 연동**: 기업 내부 망분리 환경에서 사내 LLM과 연계한 맞춤형 CTO 주간 브리핑 자동 생성.

## Phase 4 (현장 실행 & 사후 추적)
- **✅ CES 현장 모바일 오프라인 PWA & 퀵 내비 (2026-12-25 반영)**: Web App Manifest(`manifest.ts`), Service Worker(`public/sw.js`), 오프라인 감지 배지, 모바일 하단 빠른 내비게이션 바, 공식 운영 시간표 및 현장 체크리스트 CSV 내보내기 적용. (향후 음성 메모·명함 OCR 추가 예정)
- **✅ PoC 파이프라인 Jira/Linear CSV 내보내기 (2026-12-25 반영)**: Workspace에 등록된 PoC 후보를 Jira/Linear 호환 CSV(`Summary,Description,Status,Labels`)로 1-Click 내보내기 구현. (향후 Salesforce/Linear OAuth API 직접 연동 확장 예정)
