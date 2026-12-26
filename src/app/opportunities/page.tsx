"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bookmark, Info, Lightbulb, Plus, RotateCcw, Sliders, Trash2 } from "lucide-react";
import { cesDataset, getCompanyById } from "@/lib/data";
import { computeWeightedScore, getScoreGrade, type OpportunityWeights } from "@/lib/scoring";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import { useWorkspaceStore } from "@/store/workspace";
import type { BusinessOpportunity } from "@/types/schema";

const PRIORITY_DOMAINS: Array<BusinessOpportunity["priorityDomain"]> = [
  "IT 인프라",
  "공공 AI",
  "엔터프라이즈 AX",
  "AI 에이전트",
  "폐쇄망 RAG",
  "스마트 제조",
];

const WEIGHT_FIELDS: Array<{ key: keyof OpportunityWeights; label: string }> = [
  { key: "marketPotential", label: "시장 잠재력" },
  { key: "customerValue", label: "고객 문제 해결 가치" },
  { key: "techFeasibility", label: "기술 구현 가능성" },
  { key: "monetization", label: "수익화 가능성" },
  { key: "differentiation", label: "차별화 가능성" },
];

function BusinessOpportunityLabInner() {
  const searchParams = useSearchParams();
  const {
    opportunityWeights,
    setOpportunityWeights,
    resetOpportunityWeights,
    customOpportunities,
    addCustomOpportunity,
    deleteCustomOpportunity,
    toggleBookmark,
    isBookmarked,
  } = useWorkspaceStore();

  const [domainFilter, setDomainFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string>(cesDataset.businessOpportunities[0]?.id ?? "");
  const [showCreate, setShowCreate] = useState(false);

  // Custom idea form
  const [newTitle, setNewTitle] = useState("");
  const [newDomain, setNewDomain] = useState<BusinessOpportunity["priorityDomain"]>("AI 에이전트");
  const [newProblem, setNewProblem] = useState("");
  const [newDiff, setNewDiff] = useState("");
  const [newRev, setNewRev] = useState("B2B SaaS 구독");

  const allOpportunities = useMemo(
    () => [...customOpportunities, ...cesDataset.businessOpportunities],
    [customOpportunities]
  );

  useEffect(() => {
    const idParam = searchParams.get("id");
    if (!idParam) return;
    const match = allOpportunities.find((o) => o.id === idParam);
    if (match) {
      setDomainFilter("ALL");
      setSelectedId(match.id);
    }
  }, [searchParams, allOpportunities]);

  const ranked = useMemo(() => {
    return allOpportunities
      .filter((o) => domainFilter === "ALL" || o.priorityDomain === domainFilter)
      .map((o) => ({
        opp: o,
        weightedScore: computeWeightedScore(o.scores, opportunityWeights),
      }))
      .sort((a, b) => b.weightedScore - a.weightedScore);
  }, [allOpportunities, domainFilter, opportunityWeights]);

  const active =
    ranked.find((r) => r.opp.id === selectedId) ?? ranked[0] ?? null;

  const totalWeight = Object.values(opportunityWeights).reduce((a, b) => a + b, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newProblem.trim()) return;
    const now = new Date().toISOString();
    const created: BusinessOpportunity = {
      id: `opp-custom-${Date.now()}`,
      sourceId: "user-workspace",
      sourceLocator: "User Opportunity Lab",
      sourceAsOf: now.slice(0, 10),
      verificationStatus: "AI Analysis",
      updatedAt: now,
      titleKo: newTitle.trim(),
      titleEn: newTitle.trim(),
      priorityDomain: newDomain,
      customerProblem: newProblem.trim(),
      appliedTechnologies: ["CES 2027 Applied Tech"],
      targetCustomers: ["엔터프라이즈·공공 고객"],
      competitorsAndPeers: ["직접 조사 필요"],
      differentiationStrategy: newDiff.trim() || "현장 PoC 중심 빠른 차별화",
      revenueModel: newRev.trim() || "B2B SaaS",
      mvpScope: "핵심 기능 중심 8~12주 파일럿 MVP",
      requiredTechStack: ["Next.js", "TypeScript", "PostgreSQL"],
      developmentDifficulty: "Medium",
      pocPlan: "타깃 고객 1~2곳 대상 4주 파일럿 검증",
      marketEntryRisks: ["고객 검증 전 초기 가설 리스크"],
      referenceCompanyIds: [],
      referenceProductNames: [],
      nextSteps: ["고객 인터뷰 5건", "기술 타당성 검증"],
      scores: {
        marketPotential: 80,
        customerValue: 85,
        techFeasibility: 80,
        monetization: 75,
        differentiation: 80,
      },
      isCustomUserIdea: true,
    };
    addCustomOpportunity(created);
    setSelectedId(created.id);
    setNewTitle("");
    setNewProblem("");
    setNewDiff("");
    setShowCreate(false);
  };

  return (
    <div className="space-y-4">
      {/* Analytical Evaluation Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3 text-xs text-violet-800 dark:text-violet-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-violet-500" />
        <div>
          <strong>분석용 평가 모델 안내:</strong> 본 모듈의 0~100점 평가 점수와 가중 평균은 객관적 시장 통계가 아닌
          <strong> 의사결정 지원용 자체 분석 모델</strong>입니다. 조직의 전략 우선순위에 맞춰 아래 가중치 슬라이더를 직접 조정할 수 있습니다.
        </div>
      </div>

      {/* Interactive Weight Sliders */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <Sliders className="h-4 w-4 text-cyan-500" />
            평가 가중치 조정 (현재 합계: <span className="font-mono text-cyan-500">{totalWeight}%</span> · 자동 정규화 계산)
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetOpportunityWeights}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-slate-400 hover:border-blue-400"
            >
              <RotateCcw className="h-3 w-3" />
              기본값 복원 (25/25/20/15/15)
            </button>
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" />
              신규 아이디어 추가
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {WEIGHT_FIELDS.map(({ key, label }) => (
            <div key={key} className="rounded-lg bg-[var(--bg-elevated)] p-2.5 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-400">{label}</span>
                <span className="font-mono font-bold text-blue-400">{opportunityWeights[key]}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={5}
                aria-label={`${label} 가중치`}
                data-testid={`weight-slider-${key}`}
                value={opportunityWeights[key]}
                onChange={(e) =>
                  setOpportunityWeights({
                    ...opportunityWeights,
                    [key]: Number(e.target.value),
                  })
                }
                className="w-full accent-blue-500"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => setDomainFilter("ALL")}
            className={`rounded-md px-2.5 py-1 text-xs ${domainFilter === "ALL" ? "bg-blue-600 text-white" : "bg-[var(--bg-elevated)] text-slate-500 dark:text-slate-400"}`}
          >
            전체 영역 ({allOpportunities.length})
          </button>
          {PRIORITY_DOMAINS.map((dom) => (
            <button
              key={dom}
              type="button"
              onClick={() => setDomainFilter(dom)}
              className={`rounded-md px-2.5 py-1 text-xs ${domainFilter === dom ? "bg-cyan-600 text-white" : "bg-[var(--bg-elevated)] text-slate-500 dark:text-slate-400"}`}
            >
              {dom}
            </button>
          ))}
        </div>
      </section>

      {/* Custom Opportunity Creator */}
      {showCreate && (
        <form onSubmit={handleCreate} className="surface-card rounded-xl p-4 space-y-3 border-blue-500/40 text-xs">
          <h3 className="text-sm font-semibold">사용자 맞춤 사업 아이디어 등록 (Workspace 자동 저장)</h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="사업 아이디어명 *"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
            />
            <select
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value as BusinessOpportunity["priorityDomain"])}
              aria-label="아이디어 우선 영역"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
            >
              {PRIORITY_DOMAINS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <input
              value={newRev}
              onChange={(e) => setNewRev(e.target.value)}
              placeholder="예상 수익 모델"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
            />
          </div>
          <textarea
            required
            rows={2}
            value={newProblem}
            onChange={(e) => setNewProblem(e.target.value)}
            placeholder="해결할 고객 문제 *"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
          />
          <input
            value={newDiff}
            onChange={(e) => setNewDiff(e.target.value)}
            placeholder="차별화 전략"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="rounded-md px-3 py-1.5 text-slate-400">
              취소
            </button>
            <button type="submit" className="rounded-md bg-blue-600 px-4 py-1.5 font-medium text-white">
              아이디어 저장
            </button>
          </div>
        </form>
      )}

      {/* Split List + 14-Field Detail Canvas */}
      {ranked.length === 0 ? (
        <div className="surface-card rounded-xl border-dashed p-10 text-center space-y-3 text-xs text-slate-500">
          <p>선택한 영역에 등록된 사업 기회 모델이 없습니다.</p>
          <button
            type="button"
            onClick={() => setDomainFilter("ALL")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            전체 영역 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="surface-card rounded-xl p-4 xl:col-span-4 space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              가중 점수 순위 ({ranked.length}건)
            </h3>
            <div className="space-y-2 max-h-[680px] overflow-y-auto pr-1">
              {ranked.map(({ opp, weightedScore }, idx) => {
                const g = getScoreGrade(weightedScore);
                return (
                  <button
                    key={opp.id}
                    type="button"
                    onClick={() => setSelectedId(opp.id)}
                    className={`w-full rounded-lg border p-3 text-left transition ${
                      active?.opp.id === opp.id
                        ? "border-cyan-500 bg-cyan-500/10"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-blue-500/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] text-blue-600 dark:text-blue-400">
                          #{idx + 1} · {opp.priorityDomain}
                        </span>
                        <div className="mt-1 text-xs font-bold leading-snug">{opp.titleKo}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-base font-bold text-cyan-600 dark:text-cyan-400" data-testid={`opp-score-${opp.id}`}>
                          {weightedScore}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400">Grade {g.grade}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="surface-card rounded-xl p-5 xl:col-span-8 space-y-4">
            {active && (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                        {active.opp.priorityDomain}
                      </span>
                      <VerificationBadge status="AI Analysis" compact />
                      <span className="font-mono text-xs text-slate-400">
                        개발 난이도: {active.opp.developmentDifficulty}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold">{active.opp.titleKo}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-blue-600/15 border border-blue-500/30 px-3 py-1.5 text-right">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">가중 평가 점수</div>
                      <div className="font-mono text-xl font-bold text-cyan-600 dark:text-cyan-400" data-testid="active-opp-weighted-score">
                        {active.weightedScore}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark("opportunity", active.opp.id, active.opp.titleKo)}
                      className="rounded-lg border border-[var(--border-subtle)] p-2 hover:border-amber-400"
                      aria-label={`${active.opp.titleKo} 사업 아이디어 보관`}
                      aria-pressed={isBookmarked("opportunity", active.opp.id)}
                      title="사업 아이디어 보관"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          isBookmarked("opportunity", active.opp.id) ? "fill-amber-400 text-amber-400" : "text-slate-400"
                        }`}
                      />
                    </button>
                    {active.opp.isCustomUserIdea && (
                      <button
                        type="button"
                        onClick={() => deleteCustomOpportunity(active.opp.id)}
                        className="rounded-lg border border-rose-500/30 p-2 text-rose-500"
                        aria-label={`${active.opp.titleKo} 사용자 아이디어 삭제`}
                        title="사용자 아이디어 삭제"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 5 Score Breakdown Bars */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 text-xs">
                  {WEIGHT_FIELDS.map(({ key, label }) => (
                    <div key={key} className="rounded-lg bg-[var(--bg-elevated)] p-2.5">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{label}</div>
                      <div className="mt-1 font-mono text-base font-bold text-blue-600 dark:text-blue-400">
                        {active.opp.scores[key]}
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-cyan-500"
                          style={{ width: `${active.opp.scores[key]}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* All 14 Required Analysis Fields */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3 md:col-span-2">
                    <div className="font-semibold text-cyan-600 dark:text-cyan-500 mb-1">1. 해결할 고객 문제</div>
                    <p className="leading-relaxed">{active.opp.customerProblem}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
                    <div className="font-semibold text-cyan-600 dark:text-cyan-500 mb-1">2. 적용 기술</div>
                    <div className="flex flex-wrap gap-1">
                      {active.opp.appliedTechnologies.map((t) => (
                        <span key={t} className="rounded bg-blue-500/15 px-1.5 py-0.5 text-blue-600 dark:text-blue-400">{t}</span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
                    <div className="font-semibold text-cyan-600 dark:text-cyan-500 mb-1">3. 목표 고객</div>
                    <ul className="space-y-0.5">{active.opp.targetCustomers.map((c) => <li key={c}>• {c}</li>)}</ul>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
                    <div className="font-semibold text-cyan-600 dark:text-cyan-500 mb-1">4. 경쟁 및 유사 솔루션</div>
                    <ul className="space-y-0.5">{active.opp.competitorsAndPeers.map((c) => <li key={c}>• {c}</li>)}</ul>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
                    <div className="font-semibold text-cyan-600 dark:text-cyan-500 mb-1">5. 예상 수익 모델</div>
                    <p>{active.opp.revenueModel}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3 md:col-span-2">
                    <div className="font-semibold text-cyan-600 dark:text-cyan-500 mb-1">6. 차별화 전략</div>
                    <p className="leading-relaxed">{active.opp.differentiationStrategy}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
                    <div className="font-semibold text-cyan-600 dark:text-cyan-500 mb-1">7. MVP 구성</div>
                    <p className="leading-relaxed">{active.opp.mvpScope}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
                    <div className="font-semibold text-cyan-600 dark:text-cyan-500 mb-1">8. 필요한 기술 스택</div>
                    <div className="flex flex-wrap gap-1">
                      {active.opp.requiredTechStack.map((st) => (
                        <span key={st} className="rounded bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300 px-1.5 py-0.5 font-mono text-[10px]">{st}</span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3 md:col-span-2">
                    <div className="font-semibold text-cyan-600 dark:text-cyan-500 mb-1">9. PoC 검증 계획</div>
                    <p className="leading-relaxed">{active.opp.pocPlan}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
                    <div className="font-semibold text-rose-600 dark:text-rose-400 mb-1">10. 시장 진입 리스크</div>
                    <ul className="space-y-0.5">{active.opp.marketEntryRisks.map((r) => <li key={r}>• {r}</li>)}</ul>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
                    <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">11. 다음 실행 단계</div>
                    <ul className="space-y-0.5">{active.opp.nextSteps.map((n) => <li key={n}>• {n}</li>)}</ul>
                  </div>
                </div>

                {active.opp.referenceCompanyIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">참고 기업:</span>
                    {active.opp.referenceCompanyIds.map((cid) => {
                      const comp = getCompanyById(cid);
                      return comp ? (
                        <Link
                          key={cid}
                          href={`/companies?q=${encodeURIComponent(comp.nameKo)}`}
                          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-blue-600 dark:text-cyan-400 hover:border-cyan-500"
                        >
                          {comp.nameKo} →
                        </Link>
                      ) : null;
                    })}
                  </div>
                )}

                <div className="text-[11px] font-mono text-slate-400">
                  참고 제품: {active.opp.referenceProductNames.join(", ") || "직접 탐색"} · 근거: {active.opp.sourceLocator}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function BusinessOpportunityLabPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-400">사업 기회 모델 로딩 중...</div>}>
      <BusinessOpportunityLabInner />
    </Suspense>
  );
}
