"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Bookmark,
  Building2,
  Calendar,
  Cpu,
  Flag,
  Layers,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cesDataset } from "@/lib/data";
import { RECHARTS_TOOLTIP_STYLE } from "@/lib/chart-theme";
import { t } from "@/lib/i18n";
import { formatEventInTimezone, getCesCountdown } from "@/lib/timezone";
import { useWorkspaceStore } from "@/store/workspace";
import { ProvenanceBar, VerificationBadge } from "@/components/ui/VerificationBadge";

function ExecutiveDashboardInner() {
  const searchParams = useSearchParams();
  const { locale, timezone, bookmarks } = useWorkspaceStore();
  const [snapshotDate, setSnapshotDate] = useState<"2026-11-09" | "2026-11-10" | "2026-11-15">("2026-11-15");
  const [activeNext8Id, setActiveNext8Id] = useState<string>("pwc-next-1");
  const [countdown, setCountdown] = useState<ReturnType<typeof getCesCountdown> | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    setCountdown(getCesCountdown());
    const id = setInterval(() => setCountdown(getCesCountdown()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const next8Param = searchParams.get("next8");
    if (!next8Param) return;
    const match = (cesDataset.koreaNext8Benchmarks ?? []).find((x) => x.id === next8Param);
    if (match) {
      setActiveNext8Id(match.id);
      requestAnimationFrame(() => {
        document.getElementById("korea-next-8")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [searchParams]);

  const ov = cesDataset.eventOverview;
  const activeSnap =
    cesDataset.awardSnapshots.find((s) => s.snapshotDate === snapshotDate) ??
    cesDataset.awardSnapshots[cesDataset.awardSnapshots.length - 1];
  const kotraSnap =
    cesDataset.awardSnapshots.find((s) => s.snapshotDate === "2026-11-15") ??
    cesDataset.awardSnapshots[cesDataset.awardSnapshots.length - 1];

  const donutData = [
    {
      name: t(locale, "한국 최고혁신상", "Korea Best of Innovation"),
      value: activeSnap.koreaBestOfInnovationCount,
      color: "#06B6D4",
    },
    {
      name: t(locale, "글로벌(기타) 최고혁신상", "Global Others"),
      value: activeSnap.totalBestOfInnovationCount - activeSnap.koreaBestOfInnovationCount,
      color: "#334155",
    },
  ];

  const ctaPillars = cesDataset.technologyCategories.filter((c) => c.taxonomy === "CTA_PILLAR");
  const kpmgKeywords = cesDataset.technologyCategories.filter((c) => c.taxonomy === "KPMG_KEYWORD");
  const deloitteWatchpoints = cesDataset.technologyCategories.filter((c) => c.taxonomy === "DELOITTE_WATCHPOINT");
  const koreaNext8 = cesDataset.koreaNext8Benchmarks ?? [];
  const selectedNext8 = koreaNext8.find((x) => x.id === activeNext8Id) ?? koreaNext8[0] ?? null;
  const spotlightCompanies = cesDataset.companies.filter((c) =>
    ["cmp-nvidia", "cmp-samsung", "cmp-lg", "cmp-mobis", "cmp-qualcomm", "cmp-aibiz", "cmp-rumien", "cmp-galbot"].includes(c.id)
  );
  const keyEvents = cesDataset.events.filter((e) => e.eventType === "Keynote" && !e.isCancelled).slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Hero Banner + Live Countdown */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-500/25 bg-gradient-to-br from-[#0B152B] via-[#0D1A35] to-[#131432] p-5 sm:p-6 text-slate-100 subtle-grid-bg">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                CES 60TH ANNIVERSARY · LAS VEGAS
              </span>
              <VerificationBadge status="Cross Checked" compact />
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              CES 2027 INSIGHT — <span className="text-cyan-400">{ov.slogan}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {ov.subSlogan}{" "}
              {t(
                locale,
                "KOTRA(84p)·삼정KPMG(71s)·Deloitte(53p)·삼일PwC 미래산업 2027(48p) 4대 리포트와 공식 ces.tech(2026-12-25) 발표를 교차 검증해 기업·혁신상·아키텍처·국가 산업경쟁력 인텔리전스를 제공합니다.",
                "Cross-checked intelligence from KOTRA (84p), Samjong KPMG (71s), Deloitte (53p), Samil PwC Korea Next 8 (48p), and official ces.tech (2026-12-25) announcements."
              )}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-mono text-slate-300">
              <span>Media Days: {ov.mediaDaysPst}</span>
              <span className="text-slate-500">|</span>
              <span>Expo: {ov.expoDaysPst}</span>
              <span className="text-slate-500">|</span>
              <span>KST: {ov.expoDaysKst}</span>
            </div>
          </div>

          {/* Countdown Box */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 rounded-xl border border-blue-400/25 bg-[#070D1D]/80 p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[11px] font-medium uppercase tracking-wider text-cyan-300">
                {t(locale, "개막 카운트다운 (1/6 PST)", "Expo Opening Countdown")}
              </span>
              <span className="rounded bg-blue-500/20 px-1.5 py-0.5 font-mono text-[10px] text-blue-300">
                Media D-{countdown ? countdown.mediaDays : "--"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-900/90 px-3 py-2 border border-slate-800">
                <div className="font-mono text-2xl font-bold text-white">{countdown ? countdown.days : "--"}</div>
                <div className="text-[10px] text-slate-400">DAYS</div>
              </div>
              <div className="rounded-lg bg-slate-900/90 px-3 py-2 border border-slate-800">
                <div className="font-mono text-2xl font-bold text-cyan-300">{countdown ? countdown.hours : "--"}</div>
                <div className="text-[10px] text-slate-400">HRS</div>
              </div>
              <div className="rounded-lg bg-slate-900/90 px-3 py-2 border border-slate-800">
                <div className="font-mono text-2xl font-bold text-blue-300">{countdown ? countdown.minutes : "--"}</div>
                <div className="text-[10px] text-slate-400">MIN</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clickable Executive KPI Strip */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {[
          {
            href: "/awards",
            label: t(locale, "혁신상 출품작", "Award Submissions"),
            value: "~4,000",
            sub: t(locale, "37개 부문 · 전년比 +10%", "37 categories · +10% YoY"),
            accent: "text-blue-500",
            loc: "KOTRA p.21 / KPMG S07",
          },
          {
            href: "/awards",
            label: t(locale, "로보틱스·엔터프라이즈", "Robotics & Enterprise"),
            value: "+74%",
            sub: t(locale, "전년 대비 출품 급증 (AI +15%)", "YoY submission surge (AI +15%)"),
            accent: "text-cyan-500",
            loc: "KOTRA p.32 / KPMG S07",
          },
          {
            href: "/awards",
            label: t(locale, "한국 최고혁신상 비중", "Korea Best of Innovation"),
            value: "65.2%",
            sub: t(locale, "30/46(11/15) · 24/38(11/9·10)", "30/46 (Nov 15) · 24/38 (Nov 9–10)"),
            accent: "text-emerald-500",
            loc: "KOTRA p.29 / Deloitte p.11 / KPMG S07",
          },
          {
            href: "/korea-pavilion",
            label: t(locale, "통합한국관 참여", "Korea Pavilion"),
            value: "542개사",
            sub: t(locale, "57개 기관 (유레카 269)", "57 orgs (Eureka 269)"),
            accent: "text-violet-500",
            loc: "KOTRA p.37–40",
          },
          {
            href: "/companies",
            label: t(locale, "CES 2026 기준 규모", "CES 2026 Baseline"),
            value: "148,392",
            sub: t(locale, "141개국 · 4,100사 · 임원 52%", "141 countries · 4,100 cos · 52% exec"),
            accent: "text-amber-500",
            loc: "KOTRA p.5–6",
          },
          {
            href: "/sources",
            label: t(locale, "검출된 출처 상충", "Cross-Source Conflicts"),
            value: `${cesDataset.dataConflicts.length}건`,
            sub: t(locale, "공식 해소·집계 분리 관리", "Resolved & snapshot diffs"),
            accent: "text-rose-500",
            loc: "Source Audit · 12/25",
          },
        ].map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="surface-card group rounded-xl p-3.5 transition hover:border-blue-500/50"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span className="truncate">{kpi.label}</span>
              <ArrowRight className="h-3 w-3 opacity-0 transition group-hover:opacity-100 text-blue-400 shrink-0" />
            </div>
            <div className={`mt-1.5 font-mono text-xl font-bold sm:text-2xl ${kpi.accent}`}>
              {kpi.value}
            </div>
            <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 truncate">{kpi.sub}</div>
            <div className="mt-1.5 font-mono text-[10px] text-slate-400 truncate">{kpi.loc}</div>
          </Link>
        ))}
      </section>

      {/* Dec 25, 2026 Official Update Highlights Strip */}
      <section className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-3.5 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between text-xs">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-500">
              2026-12-25 공식 업데이트 하이라이트
            </span>
            <VerificationBadge status="Official Verified" compact />
          </div>
          <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
            <strong>①</strong> 스텔란티스(12/22) 불참·키노트 취소 확정 → 1/6 08:30 AM WMG 합동 무대로 4자 상충 해소 ·{" "}
            <strong>②</strong> LVCC South Hall 3 50,000 ft² 로보틱스 전용관 신설(CTA 12/1) ·{" "}
            <strong>③</strong> 美·글로벌 정책 리더 150+명 IPS &amp; <span className="font-mono">live.ces.tech</span> 생중계 세션 반영
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/timeline"
            className="rounded-lg bg-cyan-600 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-cyan-500"
          >
            확정 일정 보기
          </Link>
          <Link
            href="/sources"
            className="rounded-lg border border-cyan-500/40 px-3 py-1.5 text-[11px] font-medium text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/10"
          >
            변경점 Diff 점검
          </Link>
        </div>
      </section>

      {/* Bento Row 1: Korea Best Share Donut + Award YoY Growth Bar Chart + Today's Insight */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Donut: Korea Best of Innovation Share (Snapshot Switchable) */}
        <div className="surface-card rounded-xl p-4 lg:col-span-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <Award className="h-4 w-4 text-cyan-500" />
                {t(locale, "한국 최고혁신상 비중", "Korea Best of Innovation Share")}
              </h3>
              <div className="inline-flex rounded-md border border-[var(--border-subtle)] p-0.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setSnapshotDate("2026-11-09")}
                  className={`rounded px-1.5 py-0.5 ${snapshotDate === "2026-11-09" ? "bg-blue-600 text-white" : "text-slate-500"}`}
                >
                  11/09 KPMG
                </button>
                <button
                  type="button"
                  onClick={() => setSnapshotDate("2026-11-10")}
                  className={`rounded px-1.5 py-0.5 ${snapshotDate === "2026-11-10" ? "bg-emerald-600 text-white" : "text-slate-500"}`}
                >
                  11/10 Deloitte
                </button>
                <button
                  type="button"
                  onClick={() => setSnapshotDate("2026-11-15")}
                  className={`rounded px-1.5 py-0.5 ${snapshotDate === "2026-11-15" ? "bg-cyan-600 text-white" : "text-slate-500"}`}
                >
                  11/15 KOTRA
                </button>
              </div>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {activeSnap.publisher} · 전체 혁신상 {activeSnap.totalHonoreeCount}건 / 최고혁신상 {activeSnap.totalBestOfInnovationCount}건
            </p>
          </div>

          <div className="h-48 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={3}
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip {...RECHARTS_TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-cyan-500 font-semibold">
                한국 {activeSnap.koreaBestOfInnovationCount}건 ({activeSnap.koreaBestSharePercent}%)
              </span>
              <Link href="/awards" className="text-[11px] text-blue-500 hover:underline">
                혁신상 탐색 →
              </Link>
            </div>
            <ProvenanceBar
              locator={activeSnap.sourceLocator}
              asOf={activeSnap.snapshotDate}
              status={activeSnap.verificationStatus}
            />
          </div>
        </div>

        {/* Bar Chart: Category YoY Award Changes (KOTRA p.32) */}
        <div className="surface-card rounded-xl p-4 lg:col-span-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              {t(locale, "부문별 혁신상 수상 건수 전년 대비 증감률 (%)", "Award Count YoY Change by Category (%)")}
            </h3>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              건강·돌봄 및 산업 현장 기술 수상 급증, 차량·PC 하드웨어 부문 수상 감소 (KOTRA p.32)
            </p>
          </div>

          <div className="h-56 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={kotraSnap.categoryYoYChanges}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2C4A" opacity={0.35} />
                <XAxis type="number" tick={{ fontSize: 10, fill: "#94A3B8" }} unit="%" />
                <YAxis
                  type="category"
                  dataKey={locale === "ko" ? "categoryKo" : "categoryEn"}
                  width={120}
                  tick={{ fontSize: 10, fill: "#94A3B8" }}
                />
                <Tooltip
                  formatter={(v: number) => [`${v > 0 ? "+" : ""}${v}%`, "YoY"]}
                  {...RECHARTS_TOOLTIP_STYLE}
                />
                <Bar dataKey="changePercent" radius={[0, 4, 4, 0]}>
                  {kotraSnap.categoryYoYChanges.map((item) => (
                    <Cell
                      key={item.categoryEn}
                      fill={item.changePercent >= 0 ? "#3B82F6" : "#F43F5E"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ProvenanceBar locator="KOTRA PDF p.32" asOf="2026-11-15" status="Source Reported" />
        </div>

        {/* Today's Technical Insight & Saved Items Quick Access */}
        <div className="surface-card rounded-xl p-4 lg:col-span-3 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-violet-500" />
                {t(locale, "오늘의 기술 인사이트", "Today's Technical Insight")}
              </h3>
              <VerificationBadge status="AI Analysis" compact />
            </div>
            <div className="rounded-lg border border-violet-500/25 bg-violet-500/5 p-3 text-xs leading-relaxed">
              <p className="font-semibold text-violet-400">
                “시연에서 산업 현장 성과 증명(AX·토크노믹스)으로”
              </p>
              <p className="mt-1.5 text-slate-600 dark:text-slate-300">
                로보틱스·엔터프라이즈 테크 출품이 각각 +74% 급증했고, 딜로이트 집계(11/10) 기준 수상작 61%(KOTRA 70%)가 AI를 전면에 내세웠습니다.
                엔비디아 Vera CPU(40W·1.5TB)·삼성 SOCAMM2·에이아이비즈(예방정비 90% 단축)·LG엔솔 Re.Pulse(7시간→10분)처럼 정량 ROI를 입증한 기술이 2027년 핵심 관전 포인트입니다.
              </p>
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Bookmark className="h-3.5 w-3.5 text-blue-500" />
                {t(locale, "내 관심 기업·기술", "Saved Intelligence")}
              </span>
              <Link href="/workspace" className="text-[11px] text-blue-500 hover:underline">
                작업공간 ({hydrated ? bookmarks.length : 0}) →
              </Link>
            </div>
            <div className="space-y-1">
              {(hydrated ? bookmarks.slice(0, 3) : []).map((bm) => (
                <div
                  key={bm.id}
                  className="flex items-center justify-between rounded-md bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[11px]"
                >
                  <span className="truncate font-medium">{bm.label}</span>
                  <span className="font-mono text-[10px] uppercase text-slate-400">{bm.entityType}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bento Row 2: CTA 3 Technology Pillars + KPMG 5 Industry Keywords */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card rounded-xl p-4 lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-blue-500" />
              {t(locale, "CTA 3대 기술 축 (CES 2027 공식 프레임워크)", "CTA 3 Technology Pillars")}
            </h3>
            <Link href="/radar" className="text-xs text-blue-500 hover:underline">
              Technology Radar →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {ctaPillars.map((p) => (
              <Link
                key={p.id}
                href={`/companies?pillar=${encodeURIComponent(p.nameEn.split(" ")[0])}`}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 transition hover:border-blue-500/50"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: p.colorToken }}
                  />
                  <h4 className="text-xs font-bold truncate">
                    {locale === "ko" ? p.nameKo : p.nameEn}
                  </h4>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {locale === "ko" ? p.descriptionKo : p.descriptionEn}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {p.subtopics.slice(0, 4).map((sub) => (
                    <span
                      key={sub}
                      className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-xl p-4 lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-cyan-500" />
              {t(locale, "삼정KPMG 5대 핵심 산업 키워드", "Samjong KPMG 5 Industry Keywords")}
            </h3>
            <span className="font-mono text-[10px] text-slate-400">KPMG Slide 14–20</span>
          </div>
          <div className="space-y-2">
            {kpmgKeywords.map((kw, i) => (
              <Link
                key={kw.id}
                href={`/companies?q=${encodeURIComponent(kw.nameKo)}`}
                className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 transition hover:border-cyan-500/50"
              >
                <span className="font-mono text-xs font-bold text-cyan-500 mt-0.5">0{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold">
                    {locale === "ko" ? kw.nameKo : kw.nameEn}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {locale === "ko" ? kw.descriptionKo : kw.descriptionEn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Deloitte 7 Watch Points (p.18–29) */}
      {deloitteWatchpoints.length > 0 && (
        <section className="surface-card rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-emerald-500" />
              {t(locale, "딜로이트(Deloitte) CES 2027 7대 핵심 관전 포인트", "Deloitte CES 2027 7 Key Watch Points")}
            </h3>
            <ProvenanceBar locator="Deloitte PDF p.18–29" asOf="2026-12-01" status="Source Reported" />
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {deloitteWatchpoints.map((wp, idx) => (
              <Link
                key={wp.id}
                href={`/companies?q=${encodeURIComponent(wp.subtopics[0] ?? wp.nameKo)}`}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 transition hover:border-emerald-500/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-emerald-500">WP 0{idx + 1}</span>
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: wp.colorToken }}
                    />
                  </div>
                  <div className="mt-1 text-xs font-bold leading-snug">
                    {locale === "ko" ? wp.nameKo : wp.nameEn}
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {locale === "ko" ? wp.descriptionKo : wp.descriptionEn}
                  </p>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {wp.subtopics.slice(0, 2).map((sub) => (
                    <span
                      key={sub}
                      className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] text-emerald-500 truncate max-w-full"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Samil PwC Korea Next 8 — National Future Industry Growth Map (p.9–45) */}
      {koreaNext8.length > 0 && selectedNext8 && (
        <section
          id="korea-next-8"
          className="surface-card scroll-mt-20 rounded-xl p-4 space-y-3"
          data-testid="pwc-korea-next-8-section"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-amber-500" />
                {t(
                  locale,
                  "삼일PwC 『미래산업 리포트 2027』 — 대한민국 미래 성장지도 (Korea Next 8)",
                  "Samil PwC Future Industry Report 2027 — Korea Next 8"
                )}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                경제복잡성(ECI) · Near Jump(기존 강점 활용) &amp; Big Jump(미래 선점) 기준 8대 성장축별 기술격차·핵심과제
              </p>
            </div>
            <ProvenanceBar locator="삼일PwC 미래산업 2027 p.9–45" asOf="2026-12-01" status="Source Reported" />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {koreaNext8.map((item) => {
              const active = item.id === selectedNext8.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNext8Id(item.id)}
                  data-testid={`next8-tab-${item.rank}`}
                  className={`rounded-lg border p-2.5 text-left transition ${
                    active
                      ? "border-amber-500 bg-amber-500/15"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-amber-500/40"
                  }`}
                >
                  <div className="font-mono text-[10px] font-bold text-amber-500">NEXT {item.rank}</div>
                  <div className="mt-0.5 text-xs font-semibold truncate">
                    {locale === "ko" ? item.nameKo : item.nameEn}
                  </div>
                  <div className="mt-0.5 text-[9px] text-slate-400 truncate">
                    {item.tier.split(" (")[0]} · {item.ctaPillar}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-xs">
            <div className="lg:col-span-5 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-500">
                  Next {selectedNext8.rank} · {selectedNext8.tier}
                </span>
                <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] text-blue-400">
                  CTA {selectedNext8.ctaPillar}
                </span>
              </div>
              <h4 className="text-sm font-bold">{selectedNext8.nameKo} ({selectedNext8.nameEn})</h4>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selectedNext8.koreaPositionSummary}</p>
              <div className="rounded-lg bg-[var(--bg-surface)] p-2.5 border border-[var(--border-subtle)]">
                <div className="font-semibold text-cyan-500 text-[11px] mb-1">국가별 기술격차·지표 벤치마크</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-300">{selectedNext8.techGapSummary}</p>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-2">
              <div className="font-semibold text-[11px] text-blue-400">핵심 정량 지표 (삼일PwC 2027)</div>
              <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                {selectedNext8.keyMetrics.map((m) => (
                  <li key={m}>• {m}</li>
                ))}
              </ul>
              <div className="pt-1 text-[11px]">
                <span className="font-semibold text-slate-400">한국 대표:</span>{" "}
                <span>{selectedNext8.representativeKoreaCompanies.join(", ")}</span>
              </div>
              <div className="text-[11px]">
                <span className="font-semibold text-slate-400">글로벌 대표:</span>{" "}
                <span>{selectedNext8.representativeGlobalCompanies.join(", ")}</span>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-2 border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] pt-2 lg:pt-0 lg:pl-3">
              <div>
                <div className="font-semibold text-[11px] text-emerald-500 mb-1">정부 핵심 과제</div>
                <ul className="space-y-1 text-[11px] text-slate-500 dark:text-slate-300">
                  {selectedNext8.govPriorities.slice(0, 2).map((g) => (
                    <li key={g}>• {g}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-[11px] text-violet-400 mb-1">기업 전략 과제</div>
                <ul className="space-y-1 text-[11px] text-slate-500 dark:text-slate-300">
                  {selectedNext8.corpPriorities.slice(0, 2).map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>
              <div className="font-mono text-[10px] text-slate-400 pt-1">{selectedNext8.sourceLocator}</div>
            </div>
          </div>
        </section>
      )}

      {/* Bento Row 3: Spotlight Companies + Keynotes Preview */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card rounded-xl p-4 lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-blue-500" />
              {t(locale, "국내외 주목 핵심 기업 (사전 발표 기준)", "Spotlight Global & Korean Companies")}
            </h3>
            <Link href="/companies" className="text-xs text-blue-500 hover:underline">
              전체 {cesDataset.companies.length}개사 탐색 →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {spotlightCompanies.map((c) => (
              <Link
                key={c.id}
                href={`/companies?q=${encodeURIComponent(c.nameKo)}`}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 transition hover:border-blue-500/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold text-xs truncate">
                    {c.nameKo} <span className="text-slate-400 font-normal">({c.nameEn})</span>
                  </div>
                  <span className="rounded bg-blue-500/15 px-1.5 py-0.5 font-mono text-[10px] text-blue-400 shrink-0">
                    {c.country}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                  {c.overviewKo}
                </p>
                <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>{c.boothNumbers[0] ? `Booth ${c.boothNumbers[0]}` : "부스 미확인"}</span>
                  <span>{c.isBestOfInnovation ? "★ Best of Innovation" : c.industry}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-xl p-4 lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-violet-500" />
              {t(locale, "주요 기조연설 일정", "Keynote Schedule Preview")}
              <span className="font-mono text-[10px] text-cyan-500">
                ({timezone === "Asia/Seoul" ? "KST" : "PST"})
              </span>
            </h3>
            <Link href="/timeline" className="text-xs text-blue-500 hover:underline">
              전체 일정·ICS →
            </Link>
          </div>
          <div className="space-y-2">
            {keyEvents.map((ev) => {
              const fmt = formatEventInTimezone(ev.startIsoPst, ev.endIsoPst, timezone, locale, ev.timeTbd);
              return (
                <Link
                  key={ev.id}
                  href="/timeline"
                  className="block rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 transition hover:border-violet-500/50"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-cyan-500">
                      {fmt.dateLabel} · {fmt.timeRange} {fmt.tzShort}
                    </span>
                    {ev.verificationStatus === "Conflicting" ? (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-400">
                        <AlertTriangle className="h-3 w-3" /> 출처 상충
                      </span>
                    ) : (
                      <VerificationBadge status={ev.verificationStatus} compact />
                    )}
                  </div>
                  <div className="mt-1 text-xs font-medium truncate">{ev.titleKo}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500 truncate">
                    {ev.venueName} {ev.room ? `· ${ev.room}` : ""}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CES 60th Anniversary Historical Timeline (1967–2027) */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Flag className="h-4 w-4 text-emerald-500" />
            {t(locale, "CES 60주년 기술 발전 타임라인 (1967 뉴욕 → 2027 라스베이거스)", "CES 60th Anniversary Technology Timeline (1967–2027)")}
          </h3>
          <ProvenanceBar locator="KOTRA PDF p.7, p.22" asOf="2026-11-15" status="Source Reported" />
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {ov.anniversaryTimeline.map((item) => (
            <div
              key={item.year}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-blue-500">{item.year}</span>
                {item.debutedTech && (
                  <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[10px] text-cyan-500 truncate max-w-[140px]">
                    {item.debutedTech}
                  </span>
                )}
              </div>
              <div className="mt-1 text-xs font-semibold">
                {locale === "ko" ? item.titleKo : item.titleEn}
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {item.detailKo}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function ExecutiveDashboardPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-400">대시보드 로딩 중...</div>}>
      <ExecutiveDashboardInner />
    </Suspense>
  );
}
