# DEPLOYMENT — CES 2027 INSIGHT

## 1. Local Development & Production Execution
```bash
git clone https://github.com/th3won/ces-2027-insight.git
cd ces-2027-insight

# 1) 의존성 설치
npm install

# 2) (선택) 원본 Extract로부터 정규화 데이터 재생성 및 Zod 검증
npm run build:data

# 3) 개발 서버 실행 (http://127.0.0.1:3027)
npm run dev

# 4) 프로덕션 빌드 및 실행
npm run typecheck
npm run build
npm run start
```

## 2. Optional Environment Configuration
기본 실행에는 별도 `.env` 설정이 필요하지 않습니다(Local-first). 선택적으로 LLM 기반 RAG 합성을 활성화하려면 `.env.example`을 `.env.local`로 복사하고 서버 전용 환경변수를 설정하세요.

```bash
cp .env.example .env.local
```

- `LLM_PROVIDER`: `local` (기본) | `openai` | `anthropic` | `gemini`
- `OPENAI_API_KEY` 등: 서버 전용 비밀 키(클라이언트 번들 미노출)
- `CES_OFFICIAL_SYNC_ENABLED`: `false` (기본) — 공식 CES 피드 연동 시 `true`

## 3. Cloud Deployment (Vercel / Container / On-Prem)
### Vercel 배포
1. `data/raw/`가 `.gitignore`에 의해 제외되었는지 확인합니다(원문 전문 배포 금지).
2. Vercel 프로젝트 연결 후 Environment Variables에 필요한 서버 변수만 등록합니다.
3. Build Command: `npm run build`, Output: `.next`

### 폐쇄망 / 온프레미스(Docker / Node.js) 배포
1. 외부 네트워크가 차단된 환경에서도 `npm run build && npm run start`만으로 12개 전체 메뉴, 로컬 RAG, 9대 에이전트 서비스가 100% 오프라인 동작합니다.
2. 필요 시 사내 vLLM / Ollama 엔드포인트로 `src/lib/rag.ts` 어댑터를 연결할 수 있습니다.

## 4. Pre-Distribution Legal & Security Checklist
- [ ] KOTRA·삼정KPMG 원본 자료 외부 공개 이용 권한 확인
- [ ] `data/raw/` 및 원본 PDF/PPTX가 배포 아티팩트에 포함되지 않았는지 확인
- [ ] `.env.local` 비밀 키 미커밋 확인
- [ ] `npm run typecheck`, `npm test`, `npm run test:e2e` 전체 통과 확인
