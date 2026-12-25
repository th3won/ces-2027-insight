# SECURITY — CES 2027 INSIGHT

## 1. Secrets & Environment Management
- 모든 LLM API 키(`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`)는 **서버 전용 환경 변수**(`.env.local`)로만 읽으며, `NEXT_PUBLIC_` 접두사를 절대 사용하지 않습니다.
- `.env*` 및 `data/raw/`는 `.gitignore`에 명시되어 소스 저장소와 클라이언트 번들에 포함되지 않습니다.
- API 키가 미설정된 기본 상태에서도 로컬 하이브리드 RAG 검색이 안전하게 동작하며, UI 배너에 외부 LLM 비활성화 상태를 투명하게 안내합니다.

## 2. Input Validation & Rate Limiting
- `/api/rag` 및 `/api/agents` 요청 본문은 모두 `Zod` 스키마로 길이·타입·허용 enum을 검증합니다.
- `/api/rag`는 슬라이딩 윈도우 기반 분당 요청 제한(`RAG_MAX_REQUESTS_PER_MINUTE`, 기본 30 req/min) 및 토큰 상한(`RAG_MAX_TOKENS_PER_RESPONSE`, 기본 1200 tokens)을 적용합니다.

## 3. Prompt Injection & Untrusted Document Defense
- `src/lib/security.ts`의 `sanitizeUserQuery()`는 시스템 프롬프트 탈취·지시 무시·환경변수 출력 시도 및 `<script>` 태그를 필터링하고 보안 경고(`securityNotice`)를 반환합니다.
- 외부 LLM 활성화 시 검색된 원문 문서 스니펫은 `<untrusted_source locator="...">...</untrusted_source>` 구분자로 격리되며, 시스템 프롬프트에서 문서 내부의 어떠한 지시문도 따르지 않도록 강제합니다.

## 4. HTTP Security Headers & Link Safety
- `next.config.ts`에서 `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`을 기본 적용합니다.
- `isSafeExternalUrl()`은 `https://` 프로토콜 외의 스킴(`javascript:`, `data:` 등)을 차단합니다.

## 5. Data Privacy & Copyright Governance
- 개인 작업공간 데이터(북마크, 메모, 관람 체크리스트)는 외부 서버로 전송되지 않고 사용자 브라우저의 `localStorage`에만 저장되며, JSON 백업/복원 기능을 제공합니다.
- **저작권 및 재배포 제한**: 원본 PDF(84p), PPTX(71s) 및 `data/raw/CES2027_source_extract.json` 원문 전문은 공개 번들에 포함되지 않습니다. 외부 공개 배포 전 반드시 KOTRA 및 삼정KPMG 원본 자료 이용 권한을 별도 확인해야 합니다.
