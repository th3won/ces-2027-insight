"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Award as AwardIcon, Bookmark, CheckSquare, GitCompare, RotateCcw, Search, Square, X } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, Treemap, XAxis, YAxis } from "recharts";
import { cesDataset, getProductById } from "@/lib/data";
import { RECHARTS_TOOLTIP_STYLE } from "@/lib/chart-theme";
import { DetailDrawer } from "@/components/ui/DetailDrawer";
import { ProvenanceBar, VerificationBadge } from "@/components/ui/VerificationBadge";
import { useWorkspaceStore } from "@/store/workspace";
import type { Award } from "@/types/schema";

const TREEMAP_COLORS = ["#3B82F6", "#06B6D4", "#8B5CF6", "#10B981", "#F59E0B", "#EC4899", "#6366F1", "#14B8A6"];

function AwardsExplorerInner() {
  const searchParams = useSearchParams();
  const {
    toggleBookmark,
    isBookmarked,
    compareProductIds,
    toggleCompareProduct,
    clearCompareProducts,
  } = useWorkspaceStore();

  const [snapshotDate, setSnapshotDate] = useState<"2026-11-15" | "2026-11-10" | "2026-11-09">("2026-11-15");
  const [tier, setTier] = useState<"ALL" | "Best of Innovation" | "Honoree">("ALL");
  const [category, setCategory] = useState("ALL");
  const [country, setCountry] = useState("ALL");
  const [waveFilter, setWaveFilter] = useState("ALL");
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [selectedAward, setSelectedAward] = useState<Award | null>(null);
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) setQuery(qParam);
  }, [searchParams]);

  const hasActiveFilters =
    tier !== "ALL" || category !== "ALL" || country !== "ALL" || waveFilter !== "ALL" || query.trim() !== "";

  const resetFilters = () => {
    setTier("ALL");
    setCategory("ALL");
    setCountry("ALL");
    setWaveFilter("ALL");
    setQuery("");
  };

  const activeSnap =
    cesDataset.awardSnapshots.find((s) => s.snapshotDate === snapshotDate) ??
    cesDataset.awardSnapshots[cesDataset.awardSnapshots.length - 1];
  const deloitteSnap = cesDataset.awardSnapshots.find((s) => s.snapshotDate === "2026-11-10");

  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(cesDataset.awards.map((a) => a.categoryKo))).sort()],
    []
  );
  const countries = useMemo(
    () => ["ALL", ...Array.from(new Set(cesDataset.awards.map((a) => a.country))).sort()],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cesDataset.awards.filter((a) => {
      if (tier !== "ALL" && a.tier !== tier) return false;
      if (category !== "ALL" && a.categoryKo !== category) return false;
      if (country !== "ALL" && a.country !== country) return false;
      if (waveFilter !== "ALL" && a.announcedWave !== waveFilter) return false;
      if (q) {
        const hay = `${a.productName} ${a.companyName} ${a.categoryKo} ${a.categoryEn} ${a.summaryKo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tier, category, country, waveFilter, query]);

  const categoryChartData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of filtered) {
      counts.set(a.categoryKo, (counts.get(a.categoryKo) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, size]) => ({ name, size }))
      .sort((a, b) => b.size - a.size);
  }, [filtered]);

  const countryComparisonData = useMemo(() => {
    const map = new Map<string, { country: string; best: number; honoree: number }>();
    for (const a of cesDataset.awards) {
      const cur = map.get(a.country) ?? { country: a.country, best: 0, honoree: 0 };
      if (a.tier === "Best of Innovation") cur.best++;
      else cur.honoree++;
      map.set(a.country, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.best + b.honoree - (a.best + a.honoree));
  }, []);

  const compareProducts = useMemo(
    () => compareProductIds.map((id) => getProductById(id)).filter((p) => p !== null),
    [compareProductIds]
  );

  const bestConfirmed = cesDataset.awards.filter((a) => a.tier === "Best of Innovation").length;
  const honoreeConfirmed = cesDataset.awards.filter((a) => a.tier === "Honoree").length;

  return (
    <div className="space-y-4">
      {/* Snapshot Version Control Header */}
      <div className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <AwardIcon className="h-4 w-4 text-amber-400" />
              혁신상 발표 시점별 통계 스냅샷 버전 관리 (혼합 금지)
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">{activeSnap.methodologyNote}</p>
          </div>
          <div className="inline-flex flex-wrap rounded-lg border border-[var(--border-subtle)] p-1 text-xs font-mono shrink-0 gap-0.5">
            <button
              type="button"
              data-testid="snap-btn-kpmg"
              onClick={() => setSnapshotDate("2026-11-09")}
              className={`rounded-md px-2.5 py-1.5 transition ${
                snapshotDate === "2026-11-09" ? "bg-blue-600 text-white font-semibold" : "text-slate-500"
              }`}
            >
              2026-11-09 (삼정KPMG)
            </button>
            <button
              type="button"
              data-testid="snap-btn-deloitte"
              onClick={() => setSnapshotDate("2026-11-10")}
              className={`rounded-md px-2.5 py-1.5 transition ${
                snapshotDate === "2026-11-10" ? "bg-emerald-600 text-white font-semibold" : "text-slate-500"
              }`}
            >
              2026-11-10 (Deloitte)
            </button>
            <button
              type="button"
              data-testid="snap-btn-kotra"
              onClick={() => setSnapshotDate("2026-11-15")}
              className={`rounded-md px-2.5 py-1.5 transition ${
                snapshotDate === "2026-11-15" ? "bg-cyan-600 text-white font-semibold" : "text-slate-500"
              }`}
            >
              2026-11-15 (KOTRA)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
            <div className="text-[11px] text-slate-400">전체 출품 / 카테고리</div>
            <div className="mt-1 font-mono text-lg font-bold">
              ~{activeSnap.estimatedSubmissions.toLocaleString()} / {activeSnap.totalCategories}
            </div>
            <div className="text-[10px] text-cyan-500">전년比 +{activeSnap.submissionGrowthYoYPercent}%</div>
          </div>
          <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
            <div className="text-[11px] text-slate-400">스냅샷 보고 혁신상 총계</div>
            <div className="mt-1 font-mono text-lg font-bold text-blue-400" data-testid="snap-total-honoree">
              {activeSnap.totalHonoreeCount}개
            </div>
            <div className="text-[10px] text-slate-400">
              기준일 {activeSnap.snapshotDate}
              {activeSnap.awardedCompaniesTotal ? ` · ${activeSnap.awardedCompaniesTotal}개사` : ""}
              {activeSnap.aiMentionedSharePercent ? ` · AI ${activeSnap.aiMentionedSharePercent}%` : ""}
            </div>
          </div>
          <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
            <div className="text-[11px] text-slate-400">스냅샷 보고 최고혁신상</div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-400" data-testid="snap-total-best">
              {activeSnap.totalBestOfInnovationCount}개
            </div>
            <div className="text-[10px] text-emerald-400">
              한국 {activeSnap.koreaBestOfInnovationCount}개 ({activeSnap.koreaBestSharePercent}%)
            </div>
          </div>
          <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
            <div className="text-[11px] text-slate-400">출품 급증 분야 (YoY)</div>
            <div className="mt-1 font-mono text-lg font-bold text-cyan-400">
              +{activeSnap.roboticsGrowthYoYPercent}%
            </div>
            <div className="text-[10px] text-slate-400">
              로보틱스·엔터프라이즈 각 +74%{activeSnap.aiGrowthYoYPercent ? ` · AI +${activeSnap.aiGrowthYoYPercent}%` : ""}
            </div>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
            <div className="text-[11px] text-amber-500 font-semibold">원문 확인 개별 제품 수</div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-400">
              {bestConfirmed + honoreeConfirmed}건
            </div>
            <div className="text-[10px] text-slate-400">
              최고혁신상 {bestConfirmed}건 · 혁신상 {honoreeConfirmed}건
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-[var(--bg-elevated)] px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
          <span>
            <strong>집계 총수 vs 확인 제품 목록 분리 원칙:</strong> 본 페이지에는 삼정KPMG 1차 최고혁신상 {bestConfirmed}건 전수와 KOTRA·Deloitte 보고서·공식 ces.tech 12월 Spotlight에 명시된 일반 혁신상 {honoreeConfirmed}건(총 {bestConfirmed + honoreeConfirmed}건)만 수록되어 있습니다. 보고서 미기재 나머지 수상작({Math.max(0, activeSnap.totalHonoreeCount - (bestConfirmed + honoreeConfirmed))}건)은 임의로 생성하지 않았습니다.
          </span>
        </div>
      </div>

      {/* Charts: Country Comparison Bar + Category Treemap */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card rounded-xl p-4 lg:col-span-6">
          <h3 className="text-sm font-semibold mb-1">확인된 수상작 국가별 분포 (한국 vs 글로벌)</h3>
          <p className="text-[11px] text-slate-400 mb-3">원문 개별 확인 {cesDataset.awards.length}건 기준 (최고혁신상 vs 일반혁신상)</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countryComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2C4A" opacity={0.35} />
                <XAxis dataKey="country" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <Tooltip {...RECHARTS_TOOLTIP_STYLE} />
                <Bar dataKey="best" name="최고혁신상" stackId="a" fill="#F59E0B" />
                <Bar dataKey="honoree" name="혁신상(Honoree)" stackId="a" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card rounded-xl p-4 lg:col-span-6">
          <h3 className="text-sm font-semibold mb-1">카테고리별 수상 집중도 Treemap</h3>
          <p className="text-[11px] text-slate-400 mb-3">현재 필터 조건({filtered.length}건) 기준 카테고리 분포</p>
          <div className="h-56 w-full">
            {categoryChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] text-xs text-slate-400">
                현재 필터 조건에 해당하는 수상 카테고리가 없습니다.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <Treemap
                  data={categoryChartData}
                  dataKey="size"
                  nameKey="name"
                  stroke="var(--bg-surface)"
                  fill="#3B82F6"
                >
                  <Tooltip {...RECHARTS_TOOLTIP_STYLE} />
                  {categoryChartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={TREEMAP_COLORS[idx % TREEMAP_COLORS.length]} />
                  ))}
                </Treemap>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Deloitte 2026-11-10 Official Rankings: TOP 10 Companies & TOP 10 Categories */}
      {deloitteSnap && deloitteSnap.topCompanies && deloitteSnap.topCategories && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="surface-card rounded-xl p-4 lg:col-span-6 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">딜로이트 집계 최다 수상 기업 TOP 10 (11/10 기준)</h3>
              <span className="font-mono text-[10px] text-emerald-500">총 349건 · 297개사 · AI 61%</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {deloitteSnap.topCompanies.map((item, i) => (
                <button
                  key={item.companyKo}
                  type="button"
                  title={`${item.highlight} (클릭하여 검색)`}
                  onClick={() => setQuery(item.companyKo)}
                  className="flex items-center justify-between rounded-lg bg-[var(--bg-elevated)] px-3 py-1.5 text-left transition hover:ring-1 hover:ring-cyan-500/60"
                >
                  <span className="truncate">
                    <span className="font-mono text-[10px] text-slate-400 mr-1.5">#{i + 1}</span>
                    <span className="font-medium">{item.companyKo}</span>
                  </span>
                  <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400 shrink-0">{item.count}건</span>
                </button>
              ))}
            </div>
            <ProvenanceBar locator="Deloitte PDF p.11–12" asOf="2026-11-10" status="Source Reported" />
          </div>

          <div className="surface-card rounded-xl p-4 lg:col-span-6 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">딜로이트 집계 최다 수상 카테고리 TOP 10 (11/10 기준)</h3>
              <span className="font-mono text-[10px] text-blue-500 dark:text-blue-400">37개 부문 중 상위 10</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {deloitteSnap.topCategories.map((item, i) => (
                <button
                  key={item.categoryKo}
                  type="button"
                  title={`${item.representative} (클릭하여 필터)`}
                  onClick={() => {
                    if (categories.includes(item.categoryKo)) {
                      setCategory(item.categoryKo);
                    } else {
                      setQuery(item.categoryKo);
                    }
                  }}
                  className="flex items-center justify-between rounded-lg bg-[var(--bg-elevated)] px-3 py-1.5 text-left transition hover:ring-1 hover:ring-blue-500/60"
                >
                  <span className="truncate">
                    <span className="font-mono text-[10px] text-slate-400 mr-1.5">#{i + 1}</span>
                    <span className="font-medium">{item.categoryKo}</span>
                  </span>
                  <span className="font-mono font-bold text-blue-500 dark:text-blue-400 shrink-0">{item.count}건</span>
                </button>
              ))}
            </div>
            <ProvenanceBar locator="Deloitte PDF p.11–12" asOf="2026-11-10" status="Source Reported" />
          </div>
        </div>
      )}

      {/* Filters + Product Compare */}
      <div className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="수상 제품·기업 검색"
              placeholder="수상 제품명, 기업명, 기술 특징 검색..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-2 text-xs text-slate-500 hover:border-blue-500 hover:text-blue-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                필터 초기화
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              <GitCompare className="h-3.5 w-3.5" />
              제품 비교 ({compareProducts.length}/3)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value as typeof tier)}
            aria-label="수상 등급 필터"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
          >
            <option value="ALL">등급: 전체 ({cesDataset.awards.length})</option>
            <option value="Best of Innovation">최고혁신상 ({bestConfirmed})</option>
            <option value="Honoree">혁신상 Honoree ({honoreeConfirmed})</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="수상 카테고리 필터"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c === "ALL" ? "카테고리: 전체" : c}</option>
            ))}
          </select>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            aria-label="수상 국가 필터"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
          >
            {countries.map((c) => (
              <option key={c} value={c}>{c === "ALL" ? "국가: 전체" : c}</option>
            ))}
          </select>
          <select
            value={waveFilter}
            onChange={(e) => setWaveFilter(e.target.value)}
            aria-label="발표 기준일 필터"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
          >
            <option value="ALL">발표 기준일: 전체</option>
            <option value="2026-11-09">2026-11-09 (KPMG 1차)</option>
            <option value="2026-11-10">2026-11-10 (Deloitte)</option>
            <option value="2026-11-15">2026-11-15 (KOTRA)</option>
          </select>
        </div>
      </div>

      {showCompare && (
        <div className="surface-card rounded-xl p-4 space-y-2 border-blue-500/40">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">선택 제품 비교 ({compareProducts.length}/3)</h3>
            <div className="flex gap-2">
              <button type="button" onClick={clearCompareProducts} className="text-xs text-slate-400 hover:text-rose-400">
                초기화
              </button>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                aria-label="제품 비교 패널 닫기"
              >
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
          </div>
          {compareProducts.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">비교할 수상 제품의 체크박스를 선택하세요.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)]">
                    <th className="py-2 pr-3 w-28 text-slate-400">항목</th>
                    {compareProducts.map((p) => (
                      <th key={p.id} className="py-2 px-3 font-semibold">{p.name} ({p.companyName})</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  <tr>
                    <td className="py-2 pr-3 text-slate-400">수상 등급</td>
                    {compareProducts.map((p) => <td key={p.id} className="py-2 px-3">{p.awardTier}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-slate-400">카테고리</td>
                    {compareProducts.map((p) => <td key={p.id} className="py-2 px-3">{p.categoryKo}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-slate-400">핵심 특징</td>
                    {compareProducts.map((p) => <td key={p.id} className="py-2 px-3">{p.keyFeatures.join(" · ")}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-slate-400">요약</td>
                    {compareProducts.map((p) => <td key={p.id} className="py-2 px-3">{p.summaryKo}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Award Product Cards */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-xl border-dashed p-10 text-center space-y-3 text-xs text-slate-500">
          <p>조건에 일치하는 수상작이 없습니다. 검색어나 필터를 초기화해 보세요.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((a) => {
            const inComp = compareProductIds.includes(a.productId);
            const saved = isBookmarked("product", a.productId);
            return (
              <div key={a.id} className="surface-card flex flex-col justify-between rounded-xl p-4 hover:border-amber-500/40 transition">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button type="button" onClick={() => setSelectedAward(a)} className="text-left min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            a.tier === "Best of Innovation"
                              ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                              : "bg-blue-500/15 text-blue-600 dark:text-blue-400"
                          }`}
                        >
                          {a.tier === "Best of Innovation" ? "★ 최고혁신상" : "혁신상"}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">{a.country} · {a.announcedWave}</span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-semibold truncate hover:text-amber-500">
                        {a.productName}
                      </h3>
                      <p className="text-xs text-slate-400">{a.companyName} · {a.categoryKo}</p>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleCompareProduct(a.productId)}
                        title="제품 비교 선택"
                        aria-label={`${a.productName} 제품 비교 선택`}
                        aria-pressed={inComp}
                        className={`rounded p-1 ${inComp ? "text-blue-500 dark:text-blue-400" : "text-slate-400"}`}
                      >
                        {inComp ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark("product", a.productId, `${a.productName} (${a.companyName})`)}
                        title="관심 제품 저장"
                        aria-label={`${a.productName} 관심 제품 저장`}
                        aria-pressed={saved}
                        className="rounded p-1 text-slate-400 hover:text-amber-400"
                      >
                        <Bookmark className={`h-4 w-4 ${saved ? "fill-amber-400 text-amber-400" : ""}`} />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {a.summaryKo}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 text-[10px] font-mono text-slate-400 gap-2">
                  <span className="truncate">{a.sourceLocator}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/companies?q=${encodeURIComponent(a.companyName)}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-sans"
                    >
                      기업
                    </Link>
                    {a.boothNumber && (
                      <Link
                        href={`/expo-navigator?booth=${encodeURIComponent(a.boothNumber)}`}
                        className="text-cyan-600 dark:text-cyan-400 hover:underline"
                      >
                        Booth {a.boothNumber}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Detail Drawer */}
      <DetailDrawer
        open={Boolean(selectedAward)}
        onClose={() => setSelectedAward(null)}
        title={selectedAward?.productName ?? ""}
        subtitle={selectedAward ? `${selectedAward.companyName} · ${selectedAward.categoryKo} (${selectedAward.categoryEn})` : ""}
      >
        {selectedAward && (() => {
          const prod = getProductById(selectedAward.productId);
          return (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <VerificationBadge status={selectedAward.verificationStatus} />
                <span className="rounded bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-600 dark:text-amber-400">
                  {selectedAward.tier}
                </span>
                <span className="font-mono text-slate-400">발표 기준: {selectedAward.announcedWave}</span>
              </div>
              <p className="leading-relaxed">{selectedAward.summaryKo}</p>
              {prod && (
                <>
                  <div>
                    <h4 className="font-semibold text-slate-400 uppercase text-[11px] mb-1.5">핵심 기술 특징</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {prod.keyFeatures.map((f) => (
                        <span key={f} className="rounded bg-blue-500/10 px-2 py-1 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3 space-y-1.5">
                    <div>
                      <strong>수상 기업:</strong>{" "}
                      <Link
                        href={`/companies?q=${encodeURIComponent(selectedAward.companyName)}`}
                        className="text-blue-600 dark:text-cyan-400 hover:underline"
                      >
                        {selectedAward.companyName} →
                      </Link>
                    </div>
                    <div><strong>CTA 축:</strong> {prod.ctaPillar}</div>
                    <div>
                      <strong>부스 번호:</strong>{" "}
                      {selectedAward.boothNumber ? (
                        <Link
                          href={`/expo-navigator?booth=${encodeURIComponent(selectedAward.boothNumber)}`}
                          className="font-mono text-cyan-600 dark:text-cyan-400 hover:underline"
                        >
                          {selectedAward.boothNumber} →
                        </Link>
                      ) : (
                        "미확인 / 미운영"
                      )}
                    </div>
                    <div><strong>KOTRA 지원 여부:</strong> {selectedAward.kotraSupported ? `예 (${selectedAward.supportingOrgName ?? "KOTRA"})` : "해당 없음 / 미확인"}</div>
                    <div className="text-amber-600 dark:text-amber-500 pt-1">{prod.preReleaseNote}</div>
                  </div>
                </>
              )}
              <ProvenanceBar
                locator={selectedAward.sourceLocator}
                asOf={selectedAward.sourceAsOf}
                status={selectedAward.verificationStatus}
              />
            </div>
          );
        })()}
      </DetailDrawer>
    </div>
  );
}

export default function InnovationAwardsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-400">혁신상 데이터 로딩 중...</div>}>
      <AwardsExplorerInner />
    </Suspense>
  );
}
