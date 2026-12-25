# ARCHITECTURE — CES 2027 INSIGHT

## 1. Architectural Overview
CES 2027 INSIGHT는 외부 API 키 없이 즉시 100% 동작하는 **Local-First Full-Stack Next.js App Router** 아키텍처를 채택하며, LLM 합성·공식 CES 피드 동기화·프로덕션 DB 확장은 인터페이스로 분리(Decoupled)되어 있습니다.

```mermaid
flowchart LR
    subgraph OfflinePipeline["Offline Build-Time Ingestion"]
        PDF["KOTRA PDF (84p)"] --> PY["scripts/build_normalized_data.py"]
        PPTX["Samjong KPMG PPTX (71s)"] --> PY
        PY --> NORM["src/data/normalized/ces2027-dataset.json"]
        PY --> RAGIDX["src/data/server/rag-chunks.json"]
        NORM --> ZOD["scripts/validate_dataset.ts (Zod + FK Check)"]
    end

    subgraph NextApp["Next.js 15 App Router"]
        NORM --> UI["12 Modular Client/Server Pages (D3.js + Recharts)"]
        RAGIDX --> APIRAG["/api/rag (Hybrid Retrieval + Optional LLM)"]
        NORM --> APIAGT["/api/agents (9 Role Service Modules)"]
        ENV[".env.local (Server-Only)"] --> APIRAG
        ENV --> APISYNC["/api/sync (Decoupled Official CES Adapter)"]
        UI <--> STORE["Zustand + localStorage Workspace"]
    end
```

## 2. Technology Stack (Pinned Versions)
- **Framework**: Next.js `15.2.4` (App Router), React `19.0.0`, TypeScript `5.7.3` (`strict: true`)
- **UI & Styling**: Tailwind CSS `3.4.17`, Lucide Icons `0.475.0`, Pretendard + Inter + JetBrains Mono
- **Visualizations**: Recharts `2.15.1` (Donut, Bar, Stacked Bar, Treemap) & D3.js `7.9.0` (Interactive 9-sector Technology Radar SVG, Force-Directed Company-Domain Relationship Graph)
- **Validation & State**: Zod `3.24.2`, Zustand `5.0.3` (`persist` middleware to `localStorage`)
- **Testing**: Vitest `3.0.7` (unit tests), Playwright `1.50.1` (E2E + desktop/mobile visual verification)

## 3. AI Agent Service Architecture (9 Logical Roles)
`src/lib/agents/orchestrator.ts`에 9대 논리적 에이전트를 입출력 계약·권한·재시도(`runWithRetry`)·실행 감사 로그(`AgentExecutionRecord`)를 갖춘 결정론적 서비스 모듈로 구현했습니다:
1. `DocumentExtractionAgent` — 원본 84p + 71s 추출 통계 및 완료율 검증
2. `DataValidationAgent` — 6건의 출처 상충 및 중복 병합 검증
3. `TechnologyClassificationAgent` — CTA/KPMG/Enterprise 다중 태그 및 레이더 링 집계
4. `CompanyResearchAgent` — 키워드/수상 기준 기업 및 부스 탐색
5. `InnovationAnalysisAgent` — 11/9 vs 11/15 혁신상 스냅샷 비교 분석
6. `BusinessOpportunityAgent` — 5대 기준 가중치 기반 신사업 순위 산출
7. `ArchitectureAdvisoryAgent` — 10종 엔터프라이즈 AI 솔루션 AS-IS/TO-BE 자문
8. `ReportGenerationAgent` — 로컬 RAG 기반 7단계 근거 브리핑 생성
9. `Orchestrator` — Validation → Architecture → Opportunity → Report 4단계 파이프라인 통합 실행

## 4. Production Scale-Up Path (PostgreSQL + pgvector)
현재 Local-first MVP는 `ces2027-dataset.json` + `rag-chunks.json` + `localStorage`로 제로-인프라 구동이 가능합니다. 멀티유저·조직 협업 프로덕션 확장 시:
1. `src/lib/data.ts` 데이터 접근 계층을 Prisma/Drizzle + PostgreSQL 저장소로 교체
2. `src/lib/rag.ts`의 `retrieveLocalChunks()`를 PostgreSQL `pgvector` 하이브리드 검색(Dense Embedding + `tsvector` BM25)으로 교체
3. `src/store/workspace.ts`를 OAuth/SSO 인증 기반 서버 API 동기화로 확장
4. `src/lib/ces-sync.ts` 어댑터에 공식 CTA/CES 스케줄러 크론 잡 연결
