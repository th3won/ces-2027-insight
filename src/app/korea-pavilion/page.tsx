"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Building2, CheckCircle2, Flag, Handshake, RotateCcw, Search, Sparkles } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cesDataset } from "@/lib/data";
import { RECHARTS_TOOLTIP_STYLE } from "@/lib/chart-theme";
import { ProvenanceBar, VerificationBadge } from "@/components/ui/VerificationBadge";
import { useWorkspaceStore } from "@/store/workspace";

export default function KoreaPavilionPage() {
  const { toggleBookmark, isBookmarked } = useWorkspaceStore();
  const pav = cesDataset.koreaPavilion;
  const [zoneFilter, setZoneFilter] = useState("ALL");
  const [integrationFilter, setIntegrationFilter] = useState("ALL");
  const [orgSearch, setOrgSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [onlyAwardCompanies, setOnlyAwardCompanies] = useState(false);

  const pavilionCompanies = useMemo(() => {
    return cesDataset.companies.filter((c) => c.isKoreaPavilion);
  }, []);

  const filteredCompanies = useMemo(() => {
    return pavilionCompanies.filter((c) => {
      if (trackFilter !== "ALL" && c.pavilionTrack !== trackFilter) return false;
      if (onlyAwardCompanies && !c.isAwardWinner) return false;
      return true;
    });
  }, [pavilionCompanies, trackFilter, onlyAwardCompanies]);

  const filteredOrgs = useMemo(() => {
    const q = orgSearch.trim().toLowerCase();
    return cesDataset.supportingOrganizations.filter((o) => {
      if (zoneFilter !== "ALL" && o.zone !== zoneFilter) return false;
      if (integrationFilter !== "ALL" && o.integrationType !== integrationFilter) return false;
      if (q && !o.nameKo.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [zoneFilter, integrationFilter, orgSearch]);

  return (
    <div className="space-y-5">
      {/* KPI Header */}
      <section className="surface-card rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Flag className="h-4 w-4 text-blue-500" />
              CES 2027 KOTRA 통합한국관 인텔리전스
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              산업통상부·KOTRA 주도 57개 기관 542개사 역대 최대 규모 참가 (CES 2026: 38개 기관 470개사 대비 확대)
            </p>
          </div>
          <ProvenanceBar locator={pav.sourceLocator} asOf={pav.sourceAsOf} status={pav.verificationStatus} />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
            <div className="text-[11px] text-slate-400">총 참여 기관 / 기업</div>
            <div className="mt-1 font-mono text-xl font-bold text-blue-400">
              {pav.totalOrganizations}기관 · {pav.totalCompanies}사
            </div>
            <div className="text-[10px] text-emerald-400">전년 대비 +19기관 · +72개사</div>
          </div>
          {pav.zones.map((z) => (
            <div key={z.zone} className="rounded-lg bg-[var(--bg-elevated)] p-3">
              <div className="text-[11px] text-slate-400">{z.zone}</div>
              <div className="mt-1 font-mono text-lg font-bold text-cyan-400">
                {z.organizations}기관 · {z.companies}사
              </div>
              <div className="text-[10px] text-slate-400">
                완전통합 {z.fullIntegrationCompanies} / 부분통합 {z.partialIntegrationCompanies}
              </div>
            </div>
          ))}
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
            <div className="text-[11px] text-amber-500 font-semibold">상세 확보 개별 기업</div>
            <div className="mt-1 font-mono text-xl font-bold text-amber-400">
              {pavilionCompanies.length}개사
            </div>
            <div className="text-[10px] text-slate-400">전체 542사 중 KOTRA 원문 수록분</div>
          </div>
        </div>
      </section>

      {/* Zone Chart + 57 Supporting Organizations Explorer */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="surface-card rounded-xl p-4 xl:col-span-5 space-y-3">
          <h3 className="text-sm font-semibold">권역별 완전통합 vs 부분통합(BI) 참가 기업 분포</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pav.zones}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2C4A" opacity={0.35} />
                <XAxis dataKey="zone" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <Tooltip {...RECHARTS_TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="fullIntegrationCompanies" name="완전통합 (38기관 184사)" stackId="a" fill="#06B6D4" />
                <Bar dataKey="partialIntegrationCompanies" name="부분통합 BI (19기관 358사)" stackId="a" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card rounded-xl p-4 xl:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">참여 지원기관 57곳 전수 목록 (합계 542개사)</h3>
            <div className="flex flex-wrap gap-2 text-xs">
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  value={orgSearch}
                  onChange={(e) => setOrgSearch(e.target.value)}
                  aria-label="지원 기관명 검색"
                  placeholder="기관명 검색..."
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1 pl-7 pr-2 text-xs w-36"
                />
              </div>
              <select
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                aria-label="전시 권역 필터"
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-xs"
              >
                <option value="ALL">권역: 전체</option>
                <option value="Eureka Park">Eureka Park</option>
                <option value="Global Pavilion">Global Pavilion</option>
                <option value="LVCC">LVCC</option>
              </select>
              <select
                value={integrationFilter}
                onChange={(e) => setIntegrationFilter(e.target.value)}
                aria-label="통합 유형 필터"
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-xs"
              >
                <option value="ALL">유형: 전체</option>
                <option value="완전통합">완전통합 (38)</option>
                <option value="부분통합(BI통합)">부분통합 BI (19)</option>
              </select>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto border border-[var(--border-subtle)] rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="px-3 py-2">지원 기관명</th>
                  <th className="px-3 py-2">전시 권역</th>
                  <th className="px-3 py-2">통합 유형</th>
                  <th className="px-3 py-2 text-right">참가 기업</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredOrgs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-slate-400">
                      검색 조건에 일치하는 지원기관이 없습니다.
                    </td>
                  </tr>
                ) : (
                  filteredOrgs.map((org) => (
                    <tr key={org.id} className="hover:bg-blue-500/5">
                      <td className="px-3 py-1.5 font-medium">{org.nameKo}</td>
                      <td className="px-3 py-1.5 text-slate-400">{org.zone}</td>
                      <td className="px-3 py-1.5">
                        <span className={`rounded px-1.5 py-0.5 text-[10px] ${org.integrationType === "완전통합" ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400" : "bg-blue-500/15 text-blue-600 dark:text-blue-400"}`}>
                          {org.integrationType}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono font-semibold">{org.companyCount}사</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Profiled Korea Pavilion Startups Explorer + Meeting List */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-cyan-500" />
              주목할 한국 스타트업·혁신상 기업 ({filteredCompanies.length}개사 상세 확보)
            </h3>
            <p className="text-[11px] text-slate-400">
              6대 기술 트랙 필터 · 부스번호 확인 · 미팅 리스트(관심기업) 즉시 추가
            </p>
          </div>
          <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={onlyAwardCompanies}
              onChange={(e) => setOnlyAwardCompanies(e.target.checked)}
            />
            <span>혁신상 수상 기업만 보기</span>
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTrackFilter("ALL")}
            className={`rounded-md px-2.5 py-1 text-xs ${trackFilter === "ALL" ? "bg-blue-600 text-white" : "bg-[var(--bg-elevated)] text-slate-500"}`}
          >
            전체 트랙
          </button>
          {pav.technologyTracks.map((tr) => (
            <button
              key={tr}
              type="button"
              onClick={() => setTrackFilter(tr)}
              className={`rounded-md px-2.5 py-1 text-xs ${trackFilter === tr ? "bg-cyan-600 text-white" : "bg-[var(--bg-elevated)] text-slate-500"}`}
            >
              {tr}
            </button>
          ))}
        </div>

        {filteredCompanies.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-8 text-center text-xs text-slate-500 space-y-2">
            <p>선택한 트랙/조건에 해당하는 기업이 없습니다.</p>
            <button
              type="button"
              onClick={() => {
                setTrackFilter("ALL");
                setOnlyAwardCompanies(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              필터 초기화
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredCompanies.map((c) => {
              const saved = isBookmarked("company", c.id);
              return (
                <div key={c.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Link
                            href={`/companies?q=${encodeURIComponent(c.nameKo)}`}
                            className="font-semibold text-sm hover:text-blue-500 hover:underline"
                          >
                            {c.nameKo}
                          </Link>
                          {c.isBestOfInnovation && (
                            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                              ★ 최고혁신상
                            </span>
                          )}
                          {!c.isBestOfInnovation && c.isAwardWinner && (
                            <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] text-blue-600 dark:text-blue-400">
                              혁신상
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {c.supportingOrgName ?? "통합한국관"} · {c.pavilionTrack ?? c.industry}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmark("company", c.id, `${c.nameKo} (${c.boothNumbers[0] ?? "한국관"})`)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] shrink-0 ${
                          saved
                            ? "border-amber-400 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                            : "border-[var(--border-subtle)] text-slate-400 hover:border-blue-400"
                        }`}
                      >
                        <Bookmark className={`h-3 w-3 ${saved ? "fill-amber-400" : ""}`} />
                        {saved ? "미팅 추가됨" : "미팅 리스트"}
                      </button>
                    </div>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {c.overviewKo}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 font-mono text-[10px] text-slate-400">
                    {c.boothNumbers[0] ? (
                      <Link
                        href={`/expo-navigator?booth=${encodeURIComponent(c.boothNumbers[0])}`}
                        className="text-cyan-600 dark:text-cyan-400 hover:underline"
                      >
                        Booth {c.boothNumbers[0]}
                      </Link>
                    ) : (
                      <span>부스 미운영/미확인</span>
                    )}
                    <span>{c.sourceLocator}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* KOTRA Pre / On-site / Post Support + CES Success Cases */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card rounded-xl p-4 lg:col-span-6 space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Handshake className="h-4 w-4 text-emerald-500" />
            KOTRA 사전 · 현장 · 사후 전주기 지원 안내 (p.51–55)
          </h3>
          <div className="space-y-2">
            {pav.supportPrograms.map((sp) => (
              <div key={sp.titleKo} className="rounded-lg bg-[var(--bg-elevated)] p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{sp.titleKo}</span>
                  <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] text-blue-400 shrink-0">
                    {sp.phase}
                  </span>
                </div>
                <p className="mt-1 text-slate-500 dark:text-slate-300 leading-relaxed">{sp.descriptionKo}</p>
                <div className="mt-1 font-mono text-[10px] text-slate-400">{sp.locator}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-xl p-4 lg:col-span-6 space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-amber-400" />
            KOTRA 수록 CES 참가 성공사례 3선 (p.56–63)
          </h3>
          <div className="space-y-3">
            {pav.successCases.map((sc) => (
              <div key={sc.id} className="rounded-lg border border-emerald-500/25 bg-[var(--bg-elevated)] p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm">
                    {sc.companyNameKo} <span className="text-xs font-normal text-slate-400">({sc.companyNameEn})</span>
                  </div>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                    {sc.successPoint}
                  </span>
                </div>
                <div className="text-[11px] text-cyan-400 font-medium">
                  주력 제품: {sc.mainProduct} · 참가: {sc.cesYears.join(", ")}
                </div>
                <p className="text-slate-600 dark:text-slate-200 leading-relaxed">
                  <CheckCircle2 className="inline h-3.5 w-3.5 text-emerald-400 mr-1" />
                  <strong>주요 성과:</strong> {sc.keyOutcome}
                </p>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                  <strong>전략 포인트:</strong> {sc.strategySummary}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <VerificationBadge status="Source Reported" compact />
                  <span className="font-mono text-[10px] text-slate-400">{sc.locator}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
