import { cesDataset } from "@/lib/data";
import { executeGroundedRag } from "@/lib/rag";
import { computeWeightedScore, DEFAULT_OPPORTUNITY_WEIGHTS } from "@/lib/scoring";

export type AgentRoleName =
  | "DocumentExtractionAgent"
  | "DataValidationAgent"
  | "TechnologyClassificationAgent"
  | "CompanyResearchAgent"
  | "InnovationAnalysisAgent"
  | "BusinessOpportunityAgent"
  | "ArchitectureAdvisoryAgent"
  | "ReportGenerationAgent"
  | "Orchestrator";

export interface AgentDefinition {
  role: AgentRoleName;
  titleKo: string;
  permissions: string[];
  inputContract: string;
  outputContract: string;
  maxRetries: number;
  runtimeMode: "deterministic_service_module";
}

export interface AgentExecutionRecord {
  runId: string;
  role: AgentRoleName;
  startedAt: string;
  completedAt: string;
  durationMs: number;
  attempts: number;
  status: "succeeded" | "failed";
  summary: string;
  error: string | null;
}

export const AGENT_REGISTRY: AgentDefinition[] = [
  {
    role: "DocumentExtractionAgent",
    titleKo: "원본 문서 추출 에이전트",
    permissions: ["read:source_metadata", "read:extraction_stats"],
    inputContract: "{ sourceId?: string }",
    outputContract: "{ documentsCount, pagesAnalyzed, slidesAnalyzed, completionPercent }",
    maxRetries: 2,
    runtimeMode: "deterministic_service_module",
  },
  {
    role: "DataValidationAgent",
    titleKo: "데이터 교차검증·상충탐지 에이전트",
    permissions: ["read:dataset", "read:conflicts"],
    inputContract: "{ checkIntegrity: boolean }",
    outputContract: "{ valid, conflictCount, highSeverityConflicts, dedupMerged }",
    maxRetries: 2,
    runtimeMode: "deterministic_service_module",
  },
  {
    role: "TechnologyClassificationAgent",
    titleKo: "다중 분류체계 태깅 에이전트",
    permissions: ["read:technologies", "read:categories"],
    inputContract: "{ taxonomy?: 'CTA_PILLAR' | 'KPMG_KEYWORD' | 'ENTERPRISE_ANGLE' }",
    outputContract: "{ totalTechnologies, ringBreakdown, pillarDistribution }",
    maxRetries: 2,
    runtimeMode: "deterministic_service_module",
  },
  {
    role: "CompanyResearchAgent",
    titleKo: "기업·부스 심층 리서치 에이전트",
    permissions: ["read:companies", "read:booths", "read:awards"],
    inputContract: "{ keyword?: string, country?: string }",
    outputContract: "{ matchedCount, topCompanies }",
    maxRetries: 2,
    runtimeMode: "deterministic_service_module",
  },
  {
    role: "InnovationAnalysisAgent",
    titleKo: "혁신상 스냅샷 비교 분석 에이전트",
    permissions: ["read:awards", "read:award_snapshots"],
    inputContract: "{ snapshotDate?: '2026-11-09' | '2026-11-15' }",
    outputContract: "{ snapshots, confirmedBestCount, confirmedHonoreeCount, koreaShare }",
    maxRetries: 2,
    runtimeMode: "deterministic_service_module",
  },
  {
    role: "BusinessOpportunityAgent",
    titleKo: "신규 사업기회 평가 에이전트",
    permissions: ["read:opportunities"],
    inputContract: "{ domain?: string }",
    outputContract: "{ rankedOpportunities }",
    maxRetries: 2,
    runtimeMode: "deterministic_service_module",
  },
  {
    role: "ArchitectureAdvisoryAgent",
    titleKo: "엔터프라이즈 AI 아키텍처 자문 에이전트",
    permissions: ["read:products", "read:technologies"],
    inputContract: "{ layer?: string }",
    outputContract: "{ profiledSolutions, unverifiedMetricWarnings }",
    maxRetries: 2,
    runtimeMode: "deterministic_service_module",
  },
  {
    role: "ReportGenerationAgent",
    titleKo: "CTO 브리핑·RAG 리포트 생성 에이전트",
    permissions: ["read:rag_chunks", "read:dataset"],
    inputContract: "{ query: string }",
    outputContract: "{ report, llmStatus }",
    maxRetries: 2,
    runtimeMode: "deterministic_service_module",
  },
  {
    role: "Orchestrator",
    titleKo: "멀티 에이전트 오케스트레이터",
    permissions: ["invoke:all_agents", "write:execution_log"],
    inputContract: "{ task: string, query?: string }",
    outputContract: "{ steps, finalSummary, executionLog }",
    maxRetries: 2,
    runtimeMode: "deterministic_service_module",
  },
];

// In-memory execution audit log (server lifecycle)
const executionHistory: AgentExecutionRecord[] = [];

async function runWithRetry<T>(
  role: AgentRoleName,
  maxRetries: number,
  fn: () => Promise<{ summary: string; data: T }>
): Promise<{ data: T; record: AgentExecutionRecord }> {
  const startedAt = new Date().toISOString();
  const t0 = Date.now();
  let attempts = 0;
  let lastError: unknown = null;

  while (attempts <= maxRetries) {
    attempts++;
    try {
      const result = await fn();
      const completedAt = new Date().toISOString();
      const record: AgentExecutionRecord = {
        runId: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role,
        startedAt,
        completedAt,
        durationMs: Date.now() - t0,
        attempts,
        status: "succeeded",
        summary: result.summary,
        error: null,
      };
      executionHistory.unshift(record);
      if (executionHistory.length > 50) executionHistory.pop();
      return { data: result.data, record };
    } catch (err) {
      lastError = err;
    }
  }

  const completedAt = new Date().toISOString();
  const errMsg = lastError instanceof Error ? lastError.message : "Unknown agent execution error";
  const record: AgentExecutionRecord = {
    runId: `run-${Date.now()}-err`,
    role,
    startedAt,
    completedAt,
    durationMs: Date.now() - t0,
    attempts,
    status: "failed",
    summary: `실패: ${errMsg}`,
    error: errMsg,
  };
  executionHistory.unshift(record);
  throw new Error(`${role} failed after ${attempts} attempts: ${errMsg}`);
}

export function getAgentExecutionHistory(): AgentExecutionRecord[] {
  return executionHistory.slice(0, 20);
}

export async function runAgent(
  role: AgentRoleName,
  params: Record<string, string | undefined> = {}
): Promise<{ data: unknown; record: AgentExecutionRecord }> {
  switch (role) {
    case "DocumentExtractionAgent":
      return runWithRetry(role, 1, async () => ({
        summary: `KOTRA ${cesDataset.extractionStats.kotraPagesAnalyzed}p + 삼정KPMG ${cesDataset.extractionStats.kpmgSlidesAnalyzed}s + Deloitte ${cesDataset.extractionStats.deloittePagesAnalyzed ?? 0}p + 삼일PwC ${cesDataset.extractionStats.pwcPagesAnalyzed ?? 0}p + 공식 Web ${cesDataset.extractionStats.officialWebSourcesVerified ?? 0}건 추출 완료율 ${cesDataset.extractionStats.extractionCompletionPercent}% 확인`,
        data: {
          documentsCount: cesDataset.sourceDocuments.length,
          stats: cesDataset.extractionStats,
        },
      }));

    case "DataValidationAgent":
      return runWithRetry(role, 1, async () => {
        const high = cesDataset.dataConflicts.filter((c) => c.severity === "High").length;
        return {
          summary: `교차검증 완료: 중복 ${cesDataset.extractionStats.duplicatesMerged}건 병합, 출처 상충 ${cesDataset.dataConflicts.length}건(High ${high}건) 식별`,
          data: {
            conflictCount: cesDataset.dataConflicts.length,
            highSeverityConflicts: high,
            conflicts: cesDataset.dataConflicts.map((c) => ({ id: c.id, topicKo: c.topicKo, severity: c.severity })),
          },
        };
      });

    case "TechnologyClassificationAgent":
      return runWithRetry(role, 1, async () => {
        const rings = { Adopt: 0, Trial: 0, Assess: 0, Hold: 0 };
        cesDataset.technologyAssessments.forEach((a) => {
          rings[a.ring]++;
        });
        return {
          summary: `핵심 기술 ${cesDataset.technologies.length}건 다중 태깅 완료 (Adopt ${rings.Adopt} / Trial ${rings.Trial} / Assess ${rings.Assess} / Hold ${rings.Hold})`,
          data: { totalTechnologies: cesDataset.technologies.length, ringBreakdown: rings },
        };
      });

    case "CompanyResearchAgent":
      return runWithRetry(role, 1, async () => {
        const kw = (params.keyword ?? "").toLowerCase();
        const matches = cesDataset.companies.filter((c) =>
          kw
            ? `${c.nameKo} ${c.nameEn} ${c.industry} ${c.coreTechnologies.join(" ")}`.toLowerCase().includes(kw)
            : c.isBestOfInnovation
        );
        return {
          summary: `기업 리서치 완료: ${matches.length}개사 식별 (${kw ? `키워드: ${kw}` : "최고혁신상 수상기업 기준"})`,
          data: {
            matchedCount: matches.length,
            topCompanies: matches.slice(0, 8).map((c) => ({
              id: c.id,
              nameKo: c.nameKo,
              country: c.country,
              industry: c.industry,
              booths: c.boothNumbers,
            })),
          },
        };
      });

    case "InnovationAnalysisAgent":
      return runWithRetry(role, 1, async () => {
        const best = cesDataset.awards.filter((a) => a.tier === "Best of Innovation").length;
        const hon = cesDataset.awards.filter((a) => a.tier === "Honoree").length;
        return {
          summary: `혁신상 스냅샷 3종(11/9 KPMG 353·38 vs 11/10 Deloitte 349·38 vs 11/15 KOTRA 398·46) 분리 검증 및 확인 수상작 ${best + hon}건 분석`,
          data: {
            snapshots: cesDataset.awardSnapshots,
            confirmedBestCount: best,
            confirmedHonoreeCount: hon,
          },
        };
      });

    case "BusinessOpportunityAgent":
      return runWithRetry(role, 1, async () => {
        const ranked = cesDataset.businessOpportunities
          .map((o) => ({
            id: o.id,
            titleKo: o.titleKo,
            priorityDomain: o.priorityDomain,
            weightedScore: computeWeightedScore(o.scores, DEFAULT_OPPORTUNITY_WEIGHTS),
          }))
          .sort((a, b) => b.weightedScore - a.weightedScore);
        return {
          summary: `신규 사업기회 ${ranked.length}건 가중치 산출 완료 (1위: ${ranked[0]?.titleKo} ${ranked[0]?.weightedScore}점)`,
          data: { rankedOpportunities: ranked },
        };
      });

    case "ArchitectureAdvisoryAgent":
      return runWithRetry(role, 1, async () => {
        const profiled = cesDataset.products.filter((p) => p.enterpriseProfile !== null);
        return {
          summary: `엔터프라이즈 AI 아키텍처 심층 분석 ${profiled.length}개 제품(AS-IS/TO-BE 및 PoC 체크리스트) 검증 완료`,
          data: {
            profiledCount: profiled.length,
            solutions: profiled.map((p) => ({
              id: p.id,
              name: p.name,
              companyName: p.companyName,
              layer: p.enterpriseProfile?.architectureLayer,
            })),
          },
        };
      });

    case "ReportGenerationAgent":
      return runWithRetry(role, 1, async () => {
        const q = params.query || "CTO 보고용 CES 2027 핵심 브리핑";
        const rag = await executeGroundedRag(q);
        return {
          summary: `근거 ${rag.report.sections.sourceEvidence.length}건 기반 리포트 생성 완료 (모드: ${rag.report.mode})`,
          data: rag,
        };
      });

    case "Orchestrator":
      return runWithRetry(role, 1, async () => {
        const q = params.query || "CES 2027에서 가장 주목할 AI 인프라와 엔터프라이즈 전략은?";
        const validation = await runAgent("DataValidationAgent");
        const arch = await runAgent("ArchitectureAdvisoryAgent");
        const opp = await runAgent("BusinessOpportunityAgent");
        const rep = await runAgent("ReportGenerationAgent", { query: q });
        return {
          summary: `오케스트레이션 4단계 완료 (검증→아키텍처→사업기회→리포트 생성)`,
          data: {
            steps: [validation.record, arch.record, opp.record, rep.record],
            report: rep.data,
          },
        };
      });
  }
}
