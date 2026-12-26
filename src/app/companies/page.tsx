"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bookmark, Building2, CheckSquare, ExternalLink, GitCompare, RotateCcw, Search, Square, X } from "lucide-react";
import {
  cesDataset,
  getAwardsByCompany,
  getBoothsByCompany,
  getCompanyById,
  getProductsByCompany,
} from "@/lib/data";
import { DetailDrawer } from "@/components/ui/DetailDrawer";
import { ProvenanceBar, VerificationBadge } from "@/components/ui/VerificationBadge";
import { isSafeExternalUrl } from "@/lib/security";
import { useWorkspaceStore } from "@/store/workspace";
import type { Company } from "@/types/schema";

function CompanyExplorerInner() {
  const searchParams = useSearchParams();
  const {
    toggleBookmark,
    isBookmarked,
    compareCompanyIds,
    toggleCompareCompany,
    clearCompareCompanies,
  } = useWorkspaceStore();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [country, setCountry] = useState("ALL");
  const [industry, setIndustry] = useState("ALL");
  const [pillar, setPillar] = useState(searchParams.get("pillar") ?? "ALL");
  const [angle, setAngle] = useState(searchParams.get("angle") ?? "ALL");
  const [size, setSize] = useState("ALL");
  const [venue, setVenue] = useState("ALL");
  const [onlyStartup, setOnlyStartup] = useState(false);
  const [onlyAward, setOnlyAward] = useState(false);
  const [onlyPavilion, setOnlyPavilion] = useState(false);
  const [selected, setSelected] = useState<Company | null>(null);
  const [showCompare, setShowCompare] = useState(false);
  const [compareWarning, setCompareWarning] = useState<string | null>(null);

  useEffect(() => {
    const qParam = searchParams.get("q");
    const pillarParam = searchParams.get("pillar");
    const angleParam = searchParams.get("angle");
    if (qParam !== null) setQuery(qParam);
    if (pillarParam !== null) setPillar(pillarParam);
    if (angleParam !== null) setAngle(angleParam);
  }, [searchParams]);

  const hasActiveFilters =
    query.trim() !== "" ||
    country !== "ALL" ||
    industry !== "ALL" ||
    pillar !== "ALL" ||
    angle !== "ALL" ||
    size !== "ALL" ||
    venue !== "ALL" ||
    onlyStartup ||
    onlyAward ||
    onlyPavilion;

  const resetFilters = () => {
    setQuery("");
    setCountry("ALL");
    setIndustry("ALL");
    setPillar("ALL");
    setAngle("ALL");
    setSize("ALL");
    setVenue("ALL");
    setOnlyStartup(false);
    setOnlyAward(false);
    setOnlyPavilion(false);
  };

  const countries = useMemo(
    () => ["ALL", ...Array.from(new Set(cesDataset.companies.map((c) => c.country))).sort()],
    []
  );
  const industries = useMemo(
    () => ["ALL", ...Array.from(new Set(cesDataset.companies.map((c) => c.industry))).sort()],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cesDataset.companies.filter((c) => {
      if (country !== "ALL" && c.country !== country) return false;
      if (industry !== "ALL" && c.industry !== industry) return false;
      if (pillar !== "ALL" && !c.ctaPillars.includes(pillar as "Foundation" | "Transformation" | "Exploration"))
        return false;
      if (angle !== "ALL" && !c.enterpriseAngles.includes(angle)) return false;
      if (size !== "ALL" && c.companySize !== size) return false;
      if (venue !== "ALL" && !c.venueIds.includes(venue)) return false;
      if (onlyStartup && !c.isStartup) return false;
      if (onlyAward && !c.isAwardWinner) return false;
      if (onlyPavilion && !c.isKoreaPavilion) return false;
      if (q) {
        const hay = `${c.nameKo} ${c.nameEn} ${c.aliases.join(" ")} ${c.industry} ${c.overviewKo} ${c.coreTechnologies.join(" ")} ${c.kpmgKeywords.join(" ")} ${c.enterpriseAngles.join(" ")} ${c.boothNumbers.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, country, industry, pillar, angle, size, venue, onlyStartup, onlyAward, onlyPavilion]);

  const compareCompanies = useMemo(
    () => compareCompanyIds.map((id) => getCompanyById(id)).filter((c): c is Company => c !== null),
    [compareCompanyIds]
  );

  return (
    <div className="space-y-4">
      {/* Multi-Facet Filter Bar */}
      <div className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              data-testid="company-search-input"
              placeholder="기업명(한/영), 이표기, 기술 키워드, 부스 번호(예: 21108, 3741, 50423) 검색..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              data-testid="toggle-company-compare"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              <GitCompare className="h-3.5 w-3.5" />
              기업 비교 ({compareCompanies.length}/3)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 text-xs">
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            aria-label="국가 필터"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                {c === "ALL" ? "국가: 전체" : c}
              </option>
            ))}
          </select>

          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            aria-label="산업 필터"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
          >
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind === "ALL" ? "산업: 전체" : ind}
              </option>
            ))}
          </select>

          <select
            value={pillar}
            onChange={(e) => setPillar(e.target.value)}
            aria-label="CTA 기술축 필터"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
          >
            <option value="ALL">CTA 축: 전체</option>
            <option value="Foundation">Foundation (인프라)</option>
            <option value="Transformation">Transformation (전환)</option>
            <option value="Exploration">Exploration (탐험)</option>
          </select>

          <select
            value={size}
            onChange={(e) => setSize(e.target.value)}
            aria-label="기업 규모 필터"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
          >
            <option value="ALL">규모: 전체</option>
            <option value="Enterprise">Enterprise (대기업)</option>
            <option value="Mid-Market">Mid-Market (중견)</option>
            <option value="SME">SME (중소)</option>
            <option value="Startup">Startup (스타트업)</option>
            <option value="University/Research">대학·연구기관</option>
          </select>

          <select
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            aria-label="전시관 필터"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
          >
            <option value="ALL">전시관: 전체</option>
            {cesDataset.venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nameKo}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={onlyStartup} onChange={(e) => setOnlyStartup(e.target.checked)} />
              <span>스타트업만</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={onlyAward} onChange={(e) => setOnlyAward(e.target.checked)} />
              <span>혁신상 수상</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={onlyPavilion} onChange={(e) => setOnlyPavilion(e.target.checked)} />
              <span>통합한국관 참가</span>
            </label>
            {angle !== "ALL" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-600 dark:text-cyan-300">
                관점: {angle}
                <button
                  type="button"
                  onClick={() => setAngle("ALL")}
                  aria-label="엔터프라이즈 관점 필터 해제"
                  className="hover:text-rose-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                data-testid="company-reset-filters"
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] text-slate-500 hover:border-blue-500 hover:text-blue-500"
              >
                <RotateCcw className="h-3 w-3" />
                필터 초기화
              </button>
            )}
          </div>
          <span className="font-mono text-slate-400">
            검색 결과 {filtered.length} / {cesDataset.companies.length}개사
          </span>
        </div>

        {compareWarning && (
          <div className="rounded-md bg-amber-500/15 px-3 py-1.5 text-xs text-amber-400">
            {compareWarning}
          </div>
        )}
      </div>

      {/* 3-Company Side-by-Side Comparison Matrix */}
      {showCompare && (
        <div className="surface-card rounded-xl p-4 space-y-3 border-blue-500/40" data-testid="company-compare-panel">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <GitCompare className="h-4 w-4 text-blue-500" />
              선택 기업 비교 ({compareCompanies.length}/3)
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCompareCompanies}
                className="text-xs text-slate-400 hover:text-rose-400"
              >
                비교 초기화
              </button>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                aria-label="기업 비교 패널 닫기"
              >
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
          </div>

          {compareCompanies.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">
              아래 기업 카드에서 비교 체크박스를 선택해 최대 3개 기업을 나란히 비교할 수 있습니다.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)]">
                    <th className="py-2 pr-3 text-slate-400 w-32">비교 항목</th>
                    {compareCompanies.map((c) => (
                      <th key={c.id} className="py-2 px-3 font-semibold">
                        {c.nameKo} ({c.nameEn})
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  <tr>
                    <td className="py-2 pr-3 text-slate-400">국가 / 규모</td>
                    {compareCompanies.map((c) => (
                      <td key={c.id} className="py-2 px-3">{c.country} · {c.companySize}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-slate-400">산업 분야</td>
                    {compareCompanies.map((c) => (
                      <td key={c.id} className="py-2 px-3">{c.industry}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-slate-400">CTA / 엔터프라이즈</td>
                    {compareCompanies.map((c) => (
                      <td key={c.id} className="py-2 px-3">
                        {c.ctaPillars.join(", ")} {c.enterpriseAngles.length > 0 ? `/ ${c.enterpriseAngles.join(", ")}` : ""}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-slate-400">핵심 기술</td>
                    {compareCompanies.map((c) => (
                      <td key={c.id} className="py-2 px-3">{c.coreTechnologies.join(", ")}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-slate-400">혁신상 / 부스</td>
                    {compareCompanies.map((c) => (
                      <td key={c.id} className="py-2 px-3 font-mono">
                        {c.isBestOfInnovation ? "★ 최고혁신상" : c.isAwardWinner ? "혁신상" : "미확인"} ·{" "}
                        {c.boothNumbers.join(", ") || "부스 미확인"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-slate-400">출처</td>
                    {compareCompanies.map((c) => (
                      <td key={c.id} className="py-2 px-3 font-mono text-[11px] text-slate-400">{c.sourceLocator}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Company Cards Grid */}
      {filtered.length === 0 ? (
        <div
          className="surface-card rounded-xl border-dashed p-10 text-center space-y-3 text-xs text-slate-500"
          data-testid="company-empty-state"
        >
          <p>조건에 일치하는 기업이 없습니다. 검색어나 필터를 완화해 보세요.</p>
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
          {filtered.map((c) => {
            const inCompare = compareCompanyIds.includes(c.id);
            const bookmarked = isBookmarked("company", c.id);
            return (
              <div
                key={c.id}
                className="surface-card flex flex-col justify-between rounded-xl p-4 transition hover:border-blue-500/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelected(c)}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                        <h3 className="truncate text-sm font-semibold hover:text-blue-400">
                          {c.nameKo}
                        </h3>
                      </div>
                      <p className="truncate text-[11px] text-slate-400">
                        {c.nameEn} · {c.country} · {c.industry}
                      </p>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const res = toggleCompareCompany(c.id);
                          setCompareWarning(res.ok ? null : res.reason ?? null);
                        }}
                        title="비교 선택 (최대 3개)"
                        aria-label={`${c.nameKo} 비교 선택`}
                        aria-pressed={inCompare}
                        className={`rounded p-1 ${inCompare ? "text-blue-500 dark:text-blue-400" : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"}`}
                      >
                        {inCompare ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark("company", c.id, `${c.nameKo} (${c.nameEn})`)}
                        title="관심 기업 저장"
                        aria-label={`${c.nameKo} 관심 기업 저장`}
                        aria-pressed={bookmarked}
                        className="rounded p-1 text-slate-400 hover:text-amber-400"
                      >
                        <Bookmark className={`h-4 w-4 ${bookmarked ? "fill-amber-400 text-amber-400" : ""}`} />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {c.overviewKo}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {c.isBestOfInnovation && (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                        ★ 최고혁신상
                      </span>
                    )}
                    {!c.isBestOfInnovation && c.isAwardWinner && (
                      <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                        혁신상
                      </span>
                    )}
                    {c.isKoreaPavilion && (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        통합한국관
                      </span>
                    )}
                    {c.isStartup && (
                      <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] text-violet-600 dark:text-violet-400">
                        Startup
                      </span>
                    )}
                    {c.boothNumbers[0] && (
                      <Link
                        href={`/expo-navigator?booth=${encodeURIComponent(c.boothNumbers[0])}`}
                        className="rounded bg-slate-200/80 text-cyan-700 dark:bg-slate-800 dark:text-cyan-300 px-1.5 py-0.5 font-mono text-[10px] hover:underline"
                      >
                        Booth {c.boothNumbers[0]}
                      </Link>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5">
                  <span className="font-mono text-[10px] text-slate-400 truncate">{c.sourceLocator}</span>
                  <button
                    type="button"
                    onClick={() => setSelected(c)}
                    className="text-xs font-medium text-blue-500 hover:underline shrink-0"
                  >
                    상세 분석 →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Company Right Detail Drawer */}
      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.nameKo} (${selected.nameEn})` : ""}
        subtitle={selected ? `${selected.country} · ${selected.industry} · ${selected.companySize}` : ""}
        headerActions={
          selected && (
            <button
              type="button"
              onClick={() => toggleBookmark("company", selected.id, `${selected.nameKo} (${selected.nameEn})`)}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs"
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${
                  isBookmarked("company", selected.id) ? "fill-amber-400 text-amber-400" : ""
                }`}
              />
              저장
            </button>
          )
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <ProvenanceBar
              locator={selected.sourceLocator}
              asOf={selected.sourceAsOf}
              status={selected.verificationStatus}
            />

            <div>
              <h4 className="text-[11px] font-semibold uppercase text-slate-400 mb-1">기업 개요</h4>
              <p className="leading-relaxed">{selected.overviewKo}</p>
            </div>

            {selected.participationPurposeKo && (
              <div>
                <h4 className="text-[11px] font-semibold uppercase text-slate-400 mb-1">CES 2027 참가 목적</h4>
                <p>{selected.participationPurposeKo}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 rounded-lg bg-[var(--bg-elevated)] p-3">
              <div>
                <span className="text-[10px] text-slate-400">전시관 및 부스</span>
                <p className="mt-0.5 font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                  {selected.boothNumbers.length > 0 ? selected.boothNumbers.join(", ") : "미확인 (원문 미기재)"}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400">공식 출처 / 홈페이지</span>
                {selected.website && isSafeExternalUrl(selected.website) ? (
                  <a
                    href={selected.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 text-blue-600 dark:text-cyan-400 hover:underline break-all"
                  >
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span className="truncate max-w-[200px]">{selected.website.replace(/^https?:\/\//, "")}</span>
                  </a>
                ) : (
                  <p className="mt-0.5 text-slate-400">미확인 (원문 URL 미기재)</p>
                )}
              </div>
              <div>
                <span className="text-[10px] text-slate-400">지원 기관</span>
                <p className="mt-0.5">{selected.supportingOrgName ?? "해당 없음 / 미확인"}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400">보고된 수상 건수</span>
                <p className="mt-0.5">
                  {selected.reportedAwardTotal || selected.reportedBestTotal
                    ? `총 ${selected.reportedAwardTotal ?? "-"}건 / 최고혁신상 ${selected.reportedBestTotal ?? "-"}건`
                    : `${getAwardsByCompany(selected.id).length}건 확인`}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase text-slate-400 mb-1.5">핵심 기술 및 분류 태그</h4>
              <div className="flex flex-wrap gap-1.5">
                {selected.coreTechnologies.map((tk) => (
                  <span key={tk} className="rounded bg-blue-500/10 px-2 py-0.5 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                    {tk}
                  </span>
                ))}
                {selected.ctaPillars.map((cp) => (
                  <span key={cp} className="rounded bg-cyan-500/10 px-2 py-0.5 text-cyan-700 dark:text-cyan-400">
                    CTA: {cp}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase text-slate-400 mb-1.5">대표 제품 및 혁신상 이력</h4>
              {getProductsByCompany(selected.id).length > 0 ? (
                <div className="space-y-2">
                  {getProductsByCompany(selected.id).map((p) => (
                    <div key={p.id} className="rounded-lg border border-[var(--border-subtle)] p-2.5">
                      <div className="flex items-center justify-between">
                        <Link
                          href={`/awards?q=${encodeURIComponent(p.name)}`}
                          className="font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
                        >
                          {p.name}
                        </Link>
                        <VerificationBadge status={p.verificationStatus} compact />
                      </div>
                      <p className="mt-1 text-slate-500 dark:text-slate-400">{p.summaryKo}</p>
                      <p className="mt-1 text-[10px] text-amber-500">{p.preReleaseNote}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400">개별 제품 카드 미기재 (기업 개요 및 부스 관전포인트 참조)</p>
              )}
            </div>

            {getBoothsByCompany(selected.id).length > 0 && (
              <div>
                <h4 className="text-[11px] font-semibold uppercase text-slate-400 mb-1.5">부스 관전 포인트</h4>
                <div className="space-y-2">
                  {getBoothsByCompany(selected.id).map((b) => (
                    <Link
                      key={b.id}
                      href={`/expo-navigator?booth=${encodeURIComponent(b.boothNumber)}`}
                      className="block rounded bg-[var(--bg-elevated)] p-2.5 hover:border-cyan-500/50 border border-transparent transition"
                    >
                      <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                        {b.venueName} · Booth {b.boothNumber} →
                      </span>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-300">{b.watchPointKo}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {selected.collaborationAngles.length > 0 && (
              <div>
                <h4 className="text-[11px] font-semibold uppercase text-slate-400 mb-1">잠재 협업 분야 (자체 분석)</h4>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                  {selected.collaborationAngles.map((a) => (
                    <li key={a}>• {a}</li>
                  ))}
                </ul>
              </div>
            )}

            {selected.similarCompanyIds.length > 0 && (
              <div>
                <h4 className="text-[11px] font-semibold uppercase text-slate-400 mb-1.5">유사 기업</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selected.similarCompanyIds.map((sid) => {
                    const sim = getCompanyById(sid);
                    return sim ? (
                      <button
                        key={sid}
                        type="button"
                        onClick={() => setSelected(sim)}
                        className="rounded-md border border-[var(--border-subtle)] px-2 py-1 hover:border-blue-500"
                      >
                        {sim.nameKo}
                      </button>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}

export default function CompanyExplorerPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-400">기업 데이터 로딩 중...</div>}>
      <CompanyExplorerInner />
    </Suspense>
  );
}
