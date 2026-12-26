"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bookmark, Check, Info, PlusCircle, Radar } from "lucide-react";
import { cesDataset, getCompanyById, getProductById } from "@/lib/data";
import { D3TechRadar, type RadarEntry } from "@/components/charts/D3TechRadar";
import { DetailDrawer } from "@/components/ui/DetailDrawer";
import { ProvenanceBar, VerificationBadge } from "@/components/ui/VerificationBadge";
import { useWorkspaceStore } from "@/store/workspace";
import type { TechnologyAssessment } from "@/types/schema";

const RINGS: Array<TechnologyAssessment["ring"]> = ["Adopt", "Trial", "Assess", "Hold"];
const RING_DESC: Record<TechnologyAssessment["ring"], string> = {
  Adopt: "도입 검토 (즉시 적용 권장)",
  Trial: "PoC 및 실증 (파일럿 검증)",
  Assess: "기술 검토 (아키텍처 연구)",
  Hold: "장기 관찰 (5~10년 트래킹)",
};

const DOMAINS = [
  "ALL",
  "AI & Computing",
  "Cloud & Data",
  "Robotics & Physical AI",
  "Cybersecurity",
  "Mobility",
  "Digital Health",
  "XR & Spatial Computing",
  "Energy & Sustainability",
  "Quantum & Frontier Technology",
];

function TechnologyRadarInner() {
  const searchParams = useSearchParams();
  const { toggleBookmark, isBookmarked, addPocCandidate } = useWorkspaceStore();
  const [domainFilter, setDomainFilter] = useState("ALL");
  const [ringFilter, setRingFilter] = useState<string>("ALL");
  const [selected, setSelected] = useState<RadarEntry | null>(null);
  const [pocAddedToast, setPocAddedToast] = useState(false);

  const allEntries = useMemo<RadarEntry[]>(() => {
    return cesDataset.technologies
      .map((tech) => {
        const assessment = cesDataset.technologyAssessments.find((a) => a.technologyId === tech.id);
        return assessment ? { tech, assessment } : null;
      })
      .filter((x): x is RadarEntry => x !== null);
  }, []);

  useEffect(() => {
    const techParam = searchParams.get("tech");
    if (!techParam) return;
    const match = allEntries.find((e) => e.tech.id === techParam);
    if (match) {
      setSelected(match);
      setPocAddedToast(false);
    }
  }, [searchParams, allEntries]);

  const filtered = useMemo(() => {
    return allEntries.filter((e) => {
      if (domainFilter !== "ALL" && e.tech.radarDomain !== domainFilter) return false;
      if (ringFilter !== "ALL" && e.assessment.ring !== ringFilter) return false;
      return true;
    });
  }, [allEntries, domainFilter, ringFilter]);

  return (
    <div className="space-y-4">
      {/* Explicit Analytical Model Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3 text-xs text-violet-800 dark:text-violet-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-violet-500" />
        <div>
          <span className="font-semibold">자체 분석 모델 명시 (AI Analysis Disclosure): </span>
          기술 레이더의 도입 단계(Adopt / Trial / Assess / Hold) 및 성숙도·영향도 점수는 4대 리포트(KOTRA·삼정KPMG·Deloitte·삼일PwC) 및 공식 ces.tech 원문 사실이 아닌
          CES 2027 INSIGHT 자체 기술 분석 평가입니다. 각 기술의 원문 근거와 관련 기업·제품은 상세 서랍에서 분리 확인할 수 있습니다.
        </div>
      </div>

      {/* Filters */}
      <div className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">도입 단계:</span>
          <button
            type="button"
            onClick={() => setRingFilter("ALL")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              ringFilter === "ALL" ? "bg-blue-600 text-white" : "bg-[var(--bg-elevated)] text-slate-500"
            }`}
          >
            전체 ({allEntries.length})
          </button>
          {RINGS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRingFilter(r)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                ringFilter === r ? "bg-cyan-600 text-white" : "bg-[var(--bg-elevated)] text-slate-500"
              }`}
            >
              {r} · {RING_DESC[r].split(" ")[0]} ({allEntries.filter((e) => e.assessment.ring === r).length})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 mr-1">9대 기술 영역:</span>
          {DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDomainFilter(d)}
              className={`rounded-md border px-2 py-1 text-[11px] transition ${
                domainFilter === d
                  ? "border-blue-500 bg-blue-500/15 text-blue-500 dark:text-cyan-300 font-semibold"
                  : "border-[var(--border-subtle)] text-slate-500 hover:border-slate-400"
              }`}
            >
              {d === "ALL" ? "전체 영역" : d}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Interactive D3 Radar + Indexed Directory */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="surface-card rounded-xl p-4 xl:col-span-7 flex flex-col items-center justify-center">
          <div className="w-full flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <Radar className="h-4 w-4 text-cyan-500" />
              Interactive D3 Technology Radar ({filtered.length}개 기술)
            </h2>
            <span className="text-[11px] text-slate-400">번호 클릭 시 우측 상세 분석 표시</span>
          </div>
          <D3TechRadar
            entries={filtered}
            selectedId={selected?.tech.id ?? null}
            onSelect={(e) => {
              setSelected(e);
              setPocAddedToast(false);
            }}
          />
        </div>

        <div className="surface-card rounded-xl p-4 xl:col-span-5 flex flex-col max-h-[720px]">
          <h3 className="text-sm font-semibold mb-3">기술 블립 목록 ({filtered.length})</h3>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filtered.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-slate-500 space-y-2">
                <p>선택한 조건에 해당하는 기술이 없습니다.</p>
                <button
                  type="button"
                  onClick={() => {
                    setDomainFilter("ALL");
                    setRingFilter("ALL");
                  }}
                  className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                >
                  필터 초기화
                </button>
              </div>
            ) : (
              filtered.map((entry, idx) => {
                const saved = isBookmarked("technology", entry.tech.id);
                return (
                  <button
                    key={entry.tech.id}
                    type="button"
                    onClick={() => {
                      setSelected(entry);
                      setPocAddedToast(false);
                    }}
                    className={`w-full rounded-lg border p-3 text-left transition ${
                      selected?.tech.id === entry.tech.id
                        ? "border-cyan-500 bg-cyan-500/10"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-blue-500/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 font-mono text-[10px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <span className="truncate text-xs font-semibold">{entry.tech.nameKo}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="rounded bg-slate-200/80 text-cyan-700 dark:bg-slate-800 dark:text-cyan-300 px-1.5 py-0.5 font-mono text-[10px]">
                          {entry.assessment.ring}
                        </span>
                        {saved && <Bookmark className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
                      </div>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{entry.tech.radarDomain}</span>
                      <span className="font-mono">
                        성숙 {entry.assessment.maturityScore} · 영향 {entry.assessment.enterpriseImpactScore}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Right Detail Drawer */}
      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.tech.nameKo ?? ""}
        subtitle={selected ? `${selected.tech.nameEn} · ${selected.tech.radarDomain} · ${selected.assessment.ring}` : ""}
        headerActions={
          selected && (
            <button
              type="button"
              onClick={() => toggleBookmark("technology", selected.tech.id, selected.tech.nameKo)}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:border-amber-400"
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${
                  isBookmarked("technology", selected.tech.id) ? "fill-amber-400 text-amber-400" : ""
                }`}
              />
              {isBookmarked("technology", selected.tech.id) ? "저장됨" : "관심 기술 저장"}
            </button>
          )
        }
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="rounded-lg border border-violet-500/30 bg-violet-500/10 p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <VerificationBadge status="AI Analysis" />
                <span className="font-mono font-bold text-cyan-500 dark:text-cyan-400">
                  {selected.assessment.ring} — {RING_DESC[selected.assessment.ring]}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                {selected.assessment.analysisDisclaimer}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1 font-mono">
                <div className="rounded bg-[var(--bg-surface)] p-2">
                  성숙도 점수: <strong className="text-blue-500 dark:text-blue-400">{selected.assessment.maturityScore}/100</strong>
                </div>
                <div className="rounded bg-[var(--bg-surface)] p-2">
                  엔터프라이즈 영향도: <strong className="text-cyan-600 dark:text-cyan-400">{selected.assessment.enterpriseImpactScore}/100</strong>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-400 uppercase text-[11px] mb-1">기술 정의</h4>
              <p className="leading-relaxed">{selected.tech.definitionKo}</p>
            </div>

            <div>
              <h4 className="font-semibold text-slate-400 uppercase text-[11px] mb-1.5">핵심 특징</h4>
              <div className="flex flex-wrap gap-1.5">
                {selected.tech.keyTraits.map((tr) => (
                  <span key={tr} className="rounded-md bg-blue-500/10 border border-blue-500/25 px-2 py-1 text-blue-600 dark:text-blue-400">
                    {tr}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
                <h4 className="font-semibold text-slate-400 uppercase text-[11px] mb-1.5">관련 기업</h4>
                <ul className="space-y-1">
                  {selected.tech.companyIds.map((cid) => {
                    const c = getCompanyById(cid);
                    return c ? (
                      <li key={cid} className="font-medium">
                        •{" "}
                        <Link
                          href={`/companies?q=${encodeURIComponent(c.nameKo)}`}
                          className="text-blue-600 dark:text-cyan-400 hover:underline"
                        >
                          {c.nameKo} ({c.country})
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
              <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
                <h4 className="font-semibold text-slate-400 uppercase text-[11px] mb-1.5">주요 제품</h4>
                {selected.tech.productIds.length > 0 ? (
                  <ul className="space-y-1">
                    {selected.tech.productIds.map((pid) => {
                      const p = getProductById(pid);
                      return p ? (
                        <li key={pid}>
                          •{" "}
                          <Link
                            href={`/awards?q=${encodeURIComponent(p.name)}`}
                            className="text-blue-600 dark:text-cyan-400 hover:underline"
                          >
                            <strong>{p.name}</strong> ({p.companyName})
                          </Link>
                        </li>
                      ) : null;
                    })}
                  </ul>
                ) : (
                  <p className="text-slate-400">원문 개별 제품명 미기재 (트렌드·세션 기준)</p>
                )}
              </div>
            </div>

            {[
              { title: "산업별 적용 사례", items: selected.assessment.industryUseCases },
              { title: "기술적 의존성", items: selected.assessment.technicalDependencies },
              { title: "도입 리스크", items: selected.assessment.adoptionRisks },
              { title: "예상 활용 시나리오", items: selected.assessment.expectedScenarios },
              { title: "PoC 권고사항", items: selected.assessment.pocRecommendations },
            ].map((sec) => (
              <div key={sec.title}>
                <h4 className="font-semibold text-slate-400 uppercase text-[11px] mb-1">{sec.title}</h4>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                  {sec.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
              <ProvenanceBar
                locator={selected.tech.sourceLocator}
                asOf={selected.tech.sourceAsOf}
                status={selected.tech.verificationStatus}
              />
              <button
                type="button"
                onClick={() => {
                  addPocCandidate({
                    title: `[Radar ${selected.assessment.ring}] ${selected.tech.nameKo}`,
                    relatedEntityId: selected.tech.id,
                    stage: "Scoping",
                    ownerNote: selected.assessment.pocRecommendations[0] ?? "",
                  });
                  setPocAddedToast(true);
                }}
                className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
              >
                {pocAddedToast ? <Check className="h-3.5 w-3.5" /> : <PlusCircle className="h-3.5 w-3.5" />}
                {pocAddedToast ? "PoC 후보 추가됨" : "PoC 후보 등록"}
              </button>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}

export default function TechnologyRadarPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-400">기술 레이더 로딩 중...</div>}>
      <TechnologyRadarInner />
    </Suspense>
  );
}
