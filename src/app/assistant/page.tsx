"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Bookmark, Bot, Check, CheckCircle2, Copy, Cpu, Play, Send, ShieldAlert } from "lucide-react";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import { useWorkspaceStore } from "@/store/workspace";
import type { ResearchReport } from "@/types/schema";
import type { AgentDefinition, AgentExecutionRecord } from "@/lib/agents/orchestrator";

const SAMPLE_QUESTIONS = [
  "스텔란티스 기조연설 철회 이후 워너뮤직그룹 공식 일정과 최종 라인업은?",
  "12/22 공식 발표된 Innovation Policy Summit과 South Hall 3 로보틱스 전용관 규모는?",
  "CES 2027에서 가장 주목할 AI 인프라 기술은?",
  "엔터프라이즈 AI 에이전트 관련 기업을 비교해줘.",
  "피지컬 AI 관련 한국 스타트업을 찾아줘.",
  "AI 데이터센터 아키텍처에 미치는 영향을 분석해줘.",
  "폐쇄망 환경에 적용 가능한 AI 솔루션을 찾아줘.",
  "딜로이트 프리뷰 기준 AI 토크노믹스·SOCAMM2·Re.Pulse 핵심을 정리해줘.",
  "삼일PwC Korea Next 8 기준 한국의 AI 인프라·제조 AI·차세대 에너지 경쟁력과 과제는?",
  "CTO 보고용 CES 2027 핵심 브리핑을 작성해줘.",
];

interface LlmStatus {
  provider: string;
  llmEnabled: boolean;
  model: string | null;
  noticeKo: string;
}

export default function AiResearchAssistantPage() {
  const { saveReport } = useWorkspaceStore();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [llmStatus, setLlmStatus] = useState<LlmStatus | null>(null);
  const [chunkCount, setChunkCount] = useState<number>(259);
  const [securityNotice, setSecurityNotice] = useState<string | null>(null);
  const [report, setReport] = useState<ResearchReport | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  const [agents, setAgents] = useState<AgentDefinition[]>([]);
  const [agentHistory, setAgentHistory] = useState<AgentExecutionRecord[]>([]);
  const [runningRole, setRunningRole] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/rag")
      .then((r) => r.json())
      .then((d) => {
        setLlmStatus(d.llm);
        if (typeof d.chunkCount === "number") setChunkCount(d.chunkCount);
      })
      .catch(() => null);

    fetch("/api/agents")
      .then((r) => r.json())
      .then((d) => {
        setAgents(d.registry ?? []);
        setAgentHistory(d.history ?? []);
      })
      .catch(() => null);
  }, []);

  const runRagQuery = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setSavedToast(false);
    setCopiedToast(false);
    try {
      const res = await fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "검색 요청 실패");
      } else {
        setReport(data.report);
        setLlmStatus(data.llmStatus);
        setSecurityNotice(data.securityNotice);
      }
    } catch {
      setError("네트워크 또는 서버 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const copyReportMarkdown = async (rep: ResearchReport) => {
    const md = [
      `# ${rep.title}`,
      `> ${rep.sections.citationsSummary} | 기준일: ${rep.sourceAsOf}`,
      "",
      "## 1. 핵심 결론",
      rep.sections.executiveConclusion,
      "",
      `## 2. 관련 원문 근거 (${rep.sections.sourceEvidence.length}건)`,
      ...rep.sections.sourceEvidence.map(
        (e) => `- **${e.locator}** (${e.asOf}, 관련도 ${e.score}): ${e.snippet}`
      ),
      "",
      "## 3. 기술적 분석",
      rep.sections.technicalAnalysis,
      "",
      "## 4. 산업 적용 가능성",
      rep.sections.industryApplicability,
      "",
      "## 5. 리스크 및 제한사항",
      rep.sections.risksAndLimitations,
      "",
      "## 6. 권고사항",
      ...rep.sections.recommendations.map((r) => `- ${r}`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(md);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2000);
    } catch {
      setCopiedToast(false);
    }
  };

  const invokeAgent = async (role: string) => {
    setRunningRole(role);
    setError(null);
    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, params: { query: query || "CTO 보고용 CES 2027 핵심 브리핑" } }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? `${role} 에이전트 실행에 실패했습니다.`);
        return;
      }
      setAgentHistory(data.history ?? []);
      if (role === "ReportGenerationAgent" && data.data?.report) {
        setReport(data.data.report);
      }
      if (role === "Orchestrator" && data.data?.report?.report) {
        setReport(data.data.report.report);
      }
    } catch {
      setError(`${role} 에이전트 호출 중 네트워크 오류가 발생했습니다.`);
    } finally {
      setRunningRole(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Runtime Mode & Security Banner */}
      <div
        className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs ${
          llmStatus?.llmEnabled
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200"
            : "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-200"
        }`}
        data-testid="rag-runtime-banner"
      >
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        <div>
          <strong>RAG 실행 상태 ({chunkCount} 청크):</strong>{" "}
          {llmStatus?.noticeKo ??
            `로컬 근거 검색 엔진(KOTRA 84p + 삼정KPMG 71s + Deloitte 53p + 삼일PwC 48p + 공식 ces.tech 12/25 · 총 ${chunkCount} 청크) 연결 확인 중...`}
        </div>
      </div>

      {/* Query Composer */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Bot className="h-4 w-4 text-cyan-500" />
            근거 기반 CES 2027 AI Research Assistant (Zero-Hallucination Grounded RAG)
          </h2>
          <span className="font-mono text-[10px] text-slate-400">
            검색된 원문 청크만 인용 · 미검색 출처 생성 금지
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runRagQuery(query);
          }}
          className="flex gap-2"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="AI 리서치 질문 입력"
            data-testid="rag-query-input"
            placeholder="CES 2027 기술·기업·아키텍처·폐쇄망 솔루션·신사업 질문을 입력하세요..."
            className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            data-testid="rag-submit-btn"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {loading ? "검색 분석 중..." : "근거 분석 실행"}
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_QUESTIONS.map((sq) => (
            <button
              key={sq}
              type="button"
              onClick={() => {
                setQuery(sq);
                runRagQuery(sq);
              }}
              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-slate-600 dark:text-slate-300 hover:border-cyan-500"
            >
              {sq}
            </button>
          ))}
        </div>

        {error && <div className="rounded-md bg-rose-500/15 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">{error}</div>}
        {securityNotice && (
          <div className="flex items-center gap-1.5 rounded-md bg-amber-500/15 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            {securityNotice}
          </div>
        )}
      </section>

      {/* 7-Part Structured Intelligence Response */}
      {report && (
        <section className="surface-card rounded-xl p-5 space-y-4" data-testid="rag-report-result">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold">{report.title}</h3>
                <VerificationBadge status={report.verificationStatus} compact />
                <span className="rounded bg-slate-200/80 text-cyan-700 dark:bg-slate-800 dark:text-cyan-300 px-2 py-0.5 font-mono text-[10px]">
                  {report.mode === "llm_enhanced" ? "LLM + Grounded RAG" : "Local Grounded RAG"}
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400 mt-1">{report.sections.citationsSummary}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyReportMarkdown(report)}
                data-testid="rag-copy-md-btn"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:border-cyan-500 hover:text-cyan-500"
              >
                {copiedToast ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedToast ? "복사 완료" : "Markdown 복사"}
              </button>
              <button
                type="button"
                onClick={() => {
                  saveReport(report);
                  setSavedToast(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
              >
                {savedToast ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                {savedToast ? "작업공간에 저장됨" : "리포트 저장"}
              </button>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-3.5">
              <div className="font-bold text-blue-400 mb-1">1. 핵심 결론</div>
              <p className="leading-relaxed">{report.sections.executiveConclusion}</p>
            </div>

            <div className="rounded-lg bg-[var(--bg-elevated)] p-3.5 space-y-2">
              <div className="font-bold text-cyan-500">
                2. 관련 원문 근거 (실제 검색된 문서 {report.sections.sourceEvidence.length}건)
              </div>
              {report.sections.sourceEvidence.map((ev, i) => (
                <div key={`${ev.locator}-${i}`} className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                  <div className="flex items-center justify-between font-mono text-[10px] text-cyan-500">
                    <span>{ev.locator} (기준일 {ev.asOf})</span>
                    <span>관련도 {ev.score}</span>
                  </div>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{ev.snippet}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-lg bg-[var(--bg-elevated)] p-3.5">
                <div className="font-bold text-cyan-500 mb-1">3. 기술적 분석</div>
                <pre className="whitespace-pre-wrap font-sans leading-relaxed text-slate-600 dark:text-slate-300">
                  {report.sections.technicalAnalysis}
                </pre>
              </div>
              <div className="rounded-lg bg-[var(--bg-elevated)] p-3.5">
                <div className="font-bold text-cyan-500 mb-1">4. 산업 적용 가능성</div>
                <pre className="whitespace-pre-wrap font-sans leading-relaxed text-slate-600 dark:text-slate-300">
                  {report.sections.industryApplicability}
                </pre>
              </div>
              <div className="rounded-lg bg-[var(--bg-elevated)] p-3.5">
                <div className="font-bold text-amber-400 mb-1">5. 리스크 및 제한사항</div>
                <pre className="whitespace-pre-wrap font-sans leading-relaxed text-slate-600 dark:text-slate-300">
                  {report.sections.risksAndLimitations}
                </pre>
              </div>
              <div className="rounded-lg bg-[var(--bg-elevated)] p-3.5">
                <div className="font-bold text-emerald-400 mb-1">6. 권고사항</div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                  {report.sections.recommendations.map((r) => <li key={r}>• {r}</li>)}
                </ul>
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-mono text-[11px] text-slate-400">
              7. 출처 및 기준일 — {report.sections.citationsSummary}
            </div>
          </div>
        </section>
      )}

      {/* 9 Role-Based AI Agent Service Modules & Execution Log */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="surface-card rounded-xl p-4 xl:col-span-7 space-y-3">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-violet-500" />
              9대 논리적 AI 에이전트 서비스 모듈 (Deterministic Service Runtime)
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              각 에이전트는 입력/출력 계약·권한·재시도·실행 기록이 정의된 실행 가능한 서비스 모듈로 구현되어 있습니다.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {agents.map((ag) => (
              <div key={ag.role} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-blue-400 truncate">{ag.role}</span>
                  <button
                    type="button"
                    disabled={runningRole === ag.role}
                    onClick={() => invokeAgent(ag.role)}
                    className="inline-flex items-center gap-1 rounded bg-blue-600 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-blue-500 shrink-0"
                  >
                    <Play className="h-2.5 w-2.5" />
                    {runningRole === ag.role ? "실행중" : "실행"}
                  </button>
                </div>
                <div className="font-medium">{ag.titleKo}</div>
                <div className="font-mono text-[10px] text-slate-400 truncate">
                  권한: {ag.permissions.join(", ")}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-xl p-4 xl:col-span-5 space-y-3">
          <h3 className="text-sm font-semibold">에이전트 실행 감사 로그 ({agentHistory.length})</h3>
          {agentHistory.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              좌측 에이전트 모듈의 &apos;실행&apos; 버튼을 눌러 실시간 실행 기록을 확인하세요.
            </p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {agentHistory.map((rec) => (
                <div key={rec.runId} className="rounded-lg bg-[var(--bg-elevated)] p-2.5 text-xs space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="font-bold text-cyan-400">{rec.role}</span>
                    <span className="text-emerald-400">
                      {rec.status} · {rec.durationMs}ms (try {rec.attempts})
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{rec.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
