"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Cpu, Layers, Server, Shield } from "lucide-react";
import { cesDataset } from "@/lib/data";
import { D3RelationshipGraph } from "@/components/charts/D3RelationshipGraph";
import { ProvenanceBar, VerificationBadge } from "@/components/ui/VerificationBadge";

const ARCH_LAYERS = [
  {
    key: "AI Infrastructure",
    titleKo: "1. AI 인프라",
    desc: "AI 데이터센터 CPU/GPU/NPU, HBM·유리 인터포저 패키징, 전력·배터리",
    color: "border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    key: "Model & Inference",
    titleKo: "2. 모델 및 추론",
    desc: "48 TOPS 온디바이스 AI, 10~20ms 엣지 3D 비전, 하이브리드 AI",
    color: "border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
  },
  {
    key: "Agent Orchestration",
    titleKo: "3. 에이전트 오케스트레이션",
    desc: "Agentic AI, Multi-Agent 워크플로우, 설계·Co-MLOps·SHAP 엔진",
    color: "border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    key: "Industry Applications",
    titleKo: "4. 산업 애플리케이션",
    desc: "Smart Manufacturing AX, 반도체 팹 진단, 휴머노이드, 디지털 트윈",
    color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  {
    key: "Governance & Ops",
    titleKo: "5. 거버넌스 및 운영",
    desc: "AI Governance, Agent Security(서명 전/서버 통제), FinOps, Cyber Trust Mark",
    color: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
] as const;

const FOCUS_DOMAINS = [
  "AI 데이터센터",
  "GPU·NPU·CPU",
  "HBM 및 첨단 패키징",
  "Hybrid AI",
  "Edge AI",
  "On-device AI",
  "Agentic AI",
  "Multi-Agent Orchestration",
  "AI Governance",
  "Agent Security",
  "Cloud Native",
  "Kubernetes",
  "AI FinOps",
  "Smart Manufacturing AX",
  "Digital Twin",
];

const HEATMAP_ANGLES = ["AI Infrastructure", "Cybersecurity", "AI Agent", "Physical AI", "Vertical AI"] as const;
const HEATMAP_PILLARS: Array<"Foundation" | "Transformation" | "Exploration"> = [
  "Foundation",
  "Transformation",
  "Exploration",
];

export default function EnterpriseAiInfraPage() {
  const [selectedLayer, setSelectedLayer] = useState<string>("ALL");

  const profiledProducts = useMemo(
    () => cesDataset.products.filter((p) => p.enterpriseProfile !== null),
    []
  );

  const visibleProducts = useMemo(() => {
    if (selectedLayer === "ALL") return profiledProducts;
    return profiledProducts.filter((p) => p.enterpriseProfile?.architectureLayer === selectedLayer);
  }, [profiledProducts, selectedLayer]);

  const [activeProductId, setActiveProductId] = useState<string>(profiledProducts[0]?.id ?? "");
  const activeProduct =
    visibleProducts.find((p) => p.id === activeProductId) ?? visibleProducts[0] ?? null;

  // Heatmap matrix: 5 enterprise angles x 3 CTA pillars
  const pillars = HEATMAP_PILLARS;

  const heatmap = useMemo(() => {
    return HEATMAP_ANGLES.map((ang) => ({
      angle: ang,
      counts: HEATMAP_PILLARS.map(
        (pil) =>
          cesDataset.companies.filter(
            (c) => c.enterpriseAngles.includes(ang) && c.ctaPillars.includes(pil)
          ).length
      ),
    }));
  }, []);

  return (
    <div className="space-y-5">
      {/* Architecture Layer Flow Diagram */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-500" />
              엔터프라이즈 AI 5계층 아키텍처 스택 (클릭하여 계층별 심층 분석 필터링)
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              AI 인프라 → 모델 및 추론 → 에이전트 오케스트레이션 → 산업 애플리케이션 → 거버넌스 및 운영
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedLayer("ALL")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              selectedLayer === "ALL" ? "bg-blue-600 text-white" : "bg-[var(--bg-elevated)] text-slate-500 dark:text-slate-400"
            }`}
          >
            전체 계층 ({profiledProducts.length})
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 lg:grid-cols-5">
          {ARCH_LAYERS.map((layer, idx) => {
            const count = profiledProducts.filter(
              (p) => p.enterpriseProfile?.architectureLayer === layer.key
            ).length;
            const active = selectedLayer === layer.key;
            return (
              <button
                key={layer.key}
                type="button"
                onClick={() => setSelectedLayer(active ? "ALL" : layer.key)}
                className={`relative rounded-xl border p-3 text-left transition ${
                  active ? "ring-2 ring-cyan-400 " + layer.color : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-blue-500/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{layer.titleKo}</span>
                  <span className="rounded bg-slate-200/80 text-slate-700 dark:bg-slate-900/60 dark:text-slate-200 px-1.5 py-0.5 font-mono text-[10px]">
                    {count}건
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-300 leading-snug">
                  {layer.desc}
                </p>
                {idx < 4 && (
                  <ArrowRight className="hidden lg:block absolute -right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 z-10" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {FOCUS_DOMAINS.map((dom) => (
            <span
              key={dom}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-slate-500 dark:text-slate-300"
            >
              {dom}
            </span>
          ))}
        </div>
      </section>

      {/* Deep-Dive AS-IS / TO-BE Selector + Panel */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="surface-card rounded-xl p-4 xl:col-span-4 space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Server className="h-4 w-4 text-cyan-500" />
            심층 아키텍처 분석 대상 ({visibleProducts.length}건)
          </h3>
          <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
            {visibleProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveProductId(p.id)}
                className={`w-full rounded-lg border p-3 text-left transition ${
                  activeProduct?.id === p.id
                    ? "border-cyan-500 bg-cyan-500/10"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-blue-500/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold truncate">{p.name}</span>
                  <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] text-blue-400 shrink-0">
                    {p.companyName}
                  </span>
                </div>
                <div className="mt-1 text-[10px] font-mono text-cyan-500">
                  {p.enterpriseProfile?.architectureLayer}
                </div>
                <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">{p.summaryKo}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-xl p-5 xl:col-span-8 space-y-4">
          {activeProduct && activeProduct.enterpriseProfile ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold">
                      {activeProduct.companyName} — {activeProduct.name}
                    </h3>
                    <VerificationBadge status="AI Analysis" compact />
                    <VerificationBadge status={activeProduct.verificationStatus} compact />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{activeProduct.summaryKo}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                    <Link
                      href={`/companies?q=${encodeURIComponent(activeProduct.companyName)}`}
                      className="text-blue-600 dark:text-cyan-400 hover:underline font-medium"
                    >
                      기업 상세 보기 →
                    </Link>
                    <Link
                      href={`/awards?q=${encodeURIComponent(activeProduct.name)}`}
                      className="text-amber-600 dark:text-amber-400 hover:underline font-medium"
                    >
                      수상·제품 검색 →
                    </Link>
                  </div>
                </div>
                <span className="rounded-md bg-cyan-500/15 px-2.5 py-1 font-mono text-xs text-cyan-700 dark:text-cyan-400">
                  {activeProduct.enterpriseProfile.architectureLayer}
                </span>
              </div>

              {/* Unverified Metrics Notice */}
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                <div>
                  <strong>검증 필요 항목 (Zero-Fabrication Notice):</strong>{" "}
                  {activeProduct.enterpriseProfile.unverifiedMetricsNote}
                </div>
              </div>

              {/* AS-IS vs TO-BE */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
                <div className="rounded-lg border border-rose-500/25 bg-rose-500/5 p-3.5">
                  <div className="font-mono text-[11px] font-bold text-rose-600 dark:text-rose-400 mb-1">AS-IS (기존 아키텍처 한계)</div>
                  <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeProduct.enterpriseProfile.asIs}
                  </p>
                </div>
                <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                  <div className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400 mb-1">TO-BE (CES 2027 전환 구조)</div>
                  <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeProduct.enterpriseProfile.toBe}
                  </p>
                </div>
              </div>

              {/* Architecture Matrix Details */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
                {[
                  { label: "기존 아키텍처 변화", val: activeProduct.enterpriseProfile.architectureShift },
                  { label: "기술 도입 필요성", val: activeProduct.enterpriseProfile.adoptionRationale },
                  { label: "인프라 요구사항", val: activeProduct.enterpriseProfile.infraRequirements },
                  { label: "보안 요구사항", val: activeProduct.enterpriseProfile.securityRequirements },
                  { label: "데이터 처리 구조", val: activeProduct.enterpriseProfile.dataFlowArchitecture },
                  { label: "시스템 통합 가능성", val: activeProduct.enterpriseProfile.integrationFeasibility },
                  { label: "비용 및 운영 리스크", val: activeProduct.enterpriseProfile.costAndOpsRisks },
                  { label: "엔터프라이즈 적용 전략", val: activeProduct.enterpriseProfile.enterpriseStrategy },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg bg-[var(--bg-elevated)] p-3">
                    <div className="font-semibold text-blue-600 dark:text-cyan-400 mb-1">{item.label}</div>
                    <p className="leading-relaxed text-slate-600 dark:text-slate-300">{item.val}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-blue-500/25 bg-blue-500/5 p-3.5 text-xs">
                <div className="font-semibold text-blue-600 dark:text-blue-400 mb-1.5 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> PoC 검증 체크리스트
                </div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                  {activeProduct.enterpriseProfile.pocChecklist.map((chk) => (
                    <li key={chk}>• {chk}</li>
                  ))}
                </ul>
              </div>

              <ProvenanceBar
                locator={activeProduct.sourceLocator}
                asOf={activeProduct.sourceAsOf}
                status={activeProduct.verificationStatus}
              />
            </>
          ) : (
            <p className="text-xs text-slate-400">선택된 계층의 분석 항목이 없습니다.</p>
          )}
        </div>
      </section>

      {/* Bottom Visualizations: D3 Relationship Network + Enterprise Coverage Heatmap */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="surface-card rounded-xl p-4 xl:col-span-7 space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Cpu className="h-4 w-4 text-violet-500" />
            핵심 기업–엔터프라이즈 기술 도메인 관계 그래프 (D3.js)
          </h3>
          <p className="text-[11px] text-slate-400">
            AI Infrastructure · Cybersecurity · AI Agent · Physical AI · Vertical AI 중심 핵심 기업 연결 구조
          </p>
          <D3RelationshipGraph />
        </div>

        <div className="surface-card rounded-xl p-4 xl:col-span-5 space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Shield className="h-4 w-4 text-emerald-500" />
            CTA 축 × 엔터프라이즈 관점 기업 밀도 히트맵
          </h3>
          <p className="text-[11px] text-slate-400">
            정규화 기업 {cesDataset.companies.length}개사의 다대다(M:N) 태그 교차 집계 (셀 클릭 시 기업 탐색)
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-slate-400">
                  <th className="py-2 text-left">엔터프라이즈 관점</th>
                  {pillars.map((p) => (
                    <th key={p} className="py-2 text-center font-mono text-[11px]">{p}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {heatmap.map((row) => (
                  <tr key={row.angle}>
                    <td className="py-2.5 font-medium">{row.angle}</td>
                    {row.counts.map((cnt, idx) => {
                      const intensity =
                        cnt === 0
                          ? "bg-slate-200/70 text-slate-500 dark:bg-slate-800/40 dark:text-slate-400"
                          : cnt <= 3
                          ? "bg-blue-500/15 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                          : cnt <= 10
                          ? "bg-cyan-500/25 text-cyan-800 dark:bg-cyan-500/30 dark:text-cyan-200 font-semibold"
                          : "bg-blue-600/80 text-white font-bold";
                      return (
                        <td key={pillars[idx]} className="p-1.5 text-center">
                          {cnt > 0 ? (
                            <Link
                              href={`/companies?pillar=${pillars[idx]}&angle=${encodeURIComponent(row.angle)}`}
                              title={`${row.angle} × ${pillars[idx]} 기업 ${cnt}개사 보기`}
                              className={`block rounded py-2 font-mono transition hover:ring-2 hover:ring-cyan-400 ${intensity}`}
                            >
                              {cnt}
                            </Link>
                          ) : (
                            <div className={`rounded py-2 font-mono ${intensity}`}>{cnt}</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
