"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Compass,
  Download,
  Info,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
} from "lucide-react";
import { cesDataset } from "@/lib/data";
import { ProvenanceBar } from "@/components/ui/VerificationBadge";
import { useWorkspaceStore } from "@/store/workspace";

const OPERATING_HOURS = [
  { day: "월 1/4", media: "Media Day 1 · Unveiled (미디어 전용)", cspace: "휴관", conf: "없음", exhibits: "휴관", foundry: "휴관" },
  { day: "화 1/5", media: "Media Day 2 (미디어 전용)", cspace: "09:00–18:00 (컨퍼런스)", conf: "10:00–17:00", exhibits: "휴관", foundry: "휴관" },
  { day: "수 1/6", media: "전시장 기자회견", cspace: "09:00–18:00", conf: "09:00–17:00", exhibits: "10:00–18:00", foundry: "10:00–18:00" },
  { day: "목 1/7", media: "전시장 기자회견", cspace: "09:00–18:00", conf: "09:00–17:00", exhibits: "09:00–18:00", foundry: "09:00–18:00" },
  { day: "금 1/8", media: "없음", cspace: "09:00–18:00", conf: "09:00–17:00", exhibits: "09:00–18:00", foundry: "09:00–18:00" },
  { day: "토 1/9", media: "없음", cspace: "휴관", conf: "없음", exhibits: "09:00–16:00", foundry: "휴관" },
];

const RECOMMENDED_ROUTES = [
  {
    id: "route-physical-ai",
    track: "피지컬 AI · 로보틱스",
    stops: [
      { venue: "Fontainebleau CES Foundry", detail: "NVIDIA (Isaac·에이전틱 AI·자율주행)" },
      { venue: "LVCC North Hall", detail: "Agility Robotics (10502) · Galbot (12516) · AgiBot (13322) · Siemens" },
      { venue: "LVCC South Hall 3", detail: "50,000 ft² 로보틱스 신설관 · KOREA M.AX 공동관 (40021) · Inspire Robots (40046) · Dexmal (40743)" },
    ],
    source: "삼정KPMG Slide 68 / KOTRA PDF p.71–74 / CTA 12/1",
  },
  {
    id: "route-ai-home",
    track: "AI 홈 · 디스플레이",
    stops: [
      { venue: "LVCC Central Hall", detail: "LG전자 (21108) · TCL (25008) · Hisense (27300) · BOSCH (22307)" },
      { venue: "Venetian Expo L2", detail: "Hall A-D 스마트홈 · 통합한국관 Global Pavilion (50423) · Amazon G-J" },
      { venue: "Wynn Hotel", detail: "삼성전자 독립 전시관 The First Look (사전등록 필수)" },
    ],
    source: "삼정KPMG Slide 68 / KOTRA PDF p.69–70, 77",
  },
  {
    id: "route-mobility",
    track: "모빌리티 · SDV · 자율주행",
    stops: [
      { venue: "LVCC West Hall", detail: "Waymo (3741) · Uber (3067) · Ford (6801) · Kia (5319) · Qualcomm (4901) · AUTOCRYPT (5469)" },
      { venue: "LVCC Central Plaza", detail: "AMD 첫 체험형 전시 · Valeo · NXP 반도체 야외 모빌리티 전시" },
    ],
    source: "삼정KPMG Slide 69 / KOTRA PDF p.67–68",
  },
  {
    id: "route-health-xr",
    track: "디지털 헬스 · XR · 스타트업",
    stops: [
      { venue: "LVCC North Hall", detail: "Abbott (11506) · 헬스케어·엔터프라이즈" },
      { venue: "Venetian Expo L2", detail: "CES 헬스 허브 (Abbott 54123a) · Kolmar (56139) · Global Pavilion (50423)" },
      { venue: "Eureka Park (L1)", detail: "통합한국관 스타트업 269개사 · 모디전스비전 (62817-62) · 276홀딩스 (63401)" },
      { venue: "LVCC Central Hall", detail: "XR·게이밍 권역 · XREAL (20160)" },
    ],
    source: "삼정KPMG Slide 69 / KOTRA PDF p.75–76",
  },
];

function ExpoNavigatorInner() {
  const searchParams = useSearchParams();
  const {
    bookmarks,
    toggleBookmark,
    isBookmarked,
    visitedBoothIds,
    toggleVisitedBooth,
    boothMemos,
    setBoothMemo,
  } = useWorkspaceStore();

  const [selectedVenueId, setSelectedVenueId] = useState<string>("ALL");
  const [boothQuery, setBoothQuery] = useState(searchParams.get("booth") ?? "");
  const [onlyMyBookmarks, setOnlyMyBookmarks] = useState(false);
  const [onlyUnvisited, setOnlyUnvisited] = useState(false);
  const [showHours, setShowHours] = useState(false);

  useEffect(() => {
    const boothParam = searchParams.get("booth");
    if (boothParam !== null) setBoothQuery(boothParam);
  }, [searchParams]);

  const bookmarkedCompanyIds = useMemo(
    () => new Set(bookmarks.filter((b) => b.entityType === "company").map((b) => b.entityId)),
    [bookmarks]
  );

  const filteredBooths = useMemo(() => {
    const q = boothQuery.trim().toLowerCase();
    return cesDataset.booths.filter((b) => {
      if (selectedVenueId !== "ALL" && b.venueId !== selectedVenueId) return false;
      if (onlyMyBookmarks && !bookmarkedCompanyIds.has(b.companyId)) return false;
      if (onlyUnvisited && visitedBoothIds.includes(b.id)) return false;
      if (q) {
        const hay = `${b.boothNumber} ${b.companyName} ${b.venueName} ${b.watchPointKo} ${b.supportingOrgName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedVenueId, boothQuery, onlyMyBookmarks, onlyUnvisited, bookmarkedCompanyIds, visitedBoothIds]);

  const activeVenue = cesDataset.venues.find((v) => v.id === selectedVenueId) ?? null;
  const totalBooths = cesDataset.booths.length;
  const progressPct = totalBooths > 0 ? Math.round((visitedBoothIds.length / totalBooths) * 100) : 0;

  const exportFieldChecklistCsv = () => {
    const header = "BoothNumber,CompanyName,Venue,Visited,MeetingMemo,Source";
    const rows = cesDataset.booths.map((b) => {
      const visited = visitedBoothIds.includes(b.id) ? "YES" : "NO";
      const memo = (boothMemos[b.id] ?? "").replace(/"/g, '""');
      return `"${b.boothNumber}","${b.companyName.replace(/"/g, '""')}","${b.venueName}",${visited},"${memo}","${b.sourceLocator}"`;
    });
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ces2027-expo-field-checklist.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Honesty Notice: Conceptual Map, Not Indoor GPS */}
      <div className="flex items-start gap-2.5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-xs text-blue-700 dark:text-blue-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-blue-500" />
        <div>
          <strong>개념도 및 방문 순서 가이드 안내:</strong> 정확한 실내 GIS 좌표 및 실시간 도보 소요시간 데이터가 없으므로, 본 화면은
          실제 실내 경로 탐색(Turn-by-Turn GPS)이 아닌 <strong>권역별 개념도·검증 부스 목록({totalBooths}건)·추천 관람 순서</strong>를 제공합니다.
          (현장 교통 — Deloitte p.30·41: LVCC 무료 Vegas Loop[외부역 유료] · CES 공식 무료 셔틀 1~8번 &amp; Tech Express 9번 · 공항 셔틀 $10 · 배지 수령 Harry Reid T1/T3 및 LVCC W102 · 공식 Innovation Awards Showcase #50243 · Deloitte Skybox W235/W234)
        </div>
      </div>

      {/* Expandable Official Operating Hours Guide (ces.tech 2026-12-25) */}
      <section className="surface-card rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowHours((prev) => !prev)}
          data-testid="toggle-operating-hours"
          className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold hover:bg-blue-500/5 transition"
        >
          <span className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-cyan-500" />
            CES 2027 공식 구역별 운영 시간표 (Jan 4–9 PST · ces.tech 2026-12-25 기준)
          </span>
          {showHours ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
        </button>
        {showHours && (
          <div className="border-t border-[var(--border-subtle)] overflow-x-auto p-3">
            <table className="w-full text-left text-xs min-w-[600px]">
              <thead className="border-b border-[var(--border-subtle)] text-slate-400">
                <tr>
                  <th className="py-2 pr-3">날짜</th>
                  <th className="py-2 pr-3">Media Events</th>
                  <th className="py-2 pr-3">Exhibits</th>
                  <th className="py-2 pr-3">C Space</th>
                  <th className="py-2 pr-3">Conference</th>
                  <th className="py-2">CES Foundry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono text-[11px]">
                {OPERATING_HOURS.map((row) => (
                  <tr key={row.day}>
                    <td className="py-2 pr-3 font-sans font-semibold text-cyan-500">{row.day}</td>
                    <td className="py-2 pr-3 font-sans">{row.media}</td>
                    <td className="py-2 pr-3">{row.exhibits}</td>
                    <td className="py-2 pr-3">{row.cspace}</td>
                    <td className="py-2 pr-3">{row.conf}</td>
                    <td className="py-2">{row.foundry}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Conceptual Campus Map + Active Venue Details */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="surface-card rounded-xl p-4 xl:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <Compass className="h-4 w-4 text-cyan-500" />
              CES 2027 11개 주요 전시관·권역 개념도 (클릭하여 필터)
            </h2>
            <button
              type="button"
              onClick={() => setSelectedVenueId("ALL")}
              className="text-xs text-blue-500 hover:underline"
            >
              전체 권역 보기
            </button>
          </div>

          <div className="relative h-80 w-full rounded-xl border border-[var(--border-subtle)] bg-[#070D1D] subtle-grid-bg overflow-hidden">
            {/* Campus Region Labels */}
            <span className="absolute left-3 top-2 font-mono text-[10px] uppercase text-blue-400/70">
              LVCC Campus + Fontainebleau
            </span>
            <span className="absolute right-3 top-2 font-mono text-[10px] uppercase text-cyan-400/70">
              Venetian Campus + Sphere
            </span>
            <span className="absolute right-3 bottom-2 font-mono text-[10px] uppercase text-violet-400/70">
              C Space (Tech South)
            </span>

            {cesDataset.venues.map((v) => {
              const count = cesDataset.booths.filter((b) => b.venueId === v.id).length;
              const active = selectedVenueId === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVenueId(active ? "ALL" : v.id)}
                  style={{
                    left: `${v.conceptualCoords.x}%`,
                    top: `${v.conceptualCoords.y}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border px-2 py-1 text-left transition ${
                    active
                      ? "z-20 border-cyan-400 bg-cyan-500/25 text-white shadow-lg scale-105"
                      : "z-10 border-slate-700 bg-slate-900/90 text-slate-200 hover:border-blue-400"
                  }`}
                >
                  <div className="text-[10px] font-bold whitespace-nowrap">{v.nameKo.split(" (")[0]}</div>
                  <div className="font-mono text-[9px] text-cyan-400">{count}개 확인 부스</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="surface-card rounded-xl p-4 xl:col-span-5 space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Navigation className="h-4 w-4 text-emerald-500" />
            {activeVenue ? `${activeVenue.nameKo} 상세 브리핑` : "기술 분야별 추천 관람 순서 (KPMG S68–69)"}
          </h3>

          {activeVenue ? (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {activeVenue.focusThemes.map((th) => (
                  <span key={th} className="rounded bg-blue-500/15 px-2 py-0.5 text-blue-400">
                    {th}
                  </span>
                ))}
              </div>
              <p className="leading-relaxed text-slate-600 dark:text-slate-300">{activeVenue.ces2027ChangesKo}</p>
              {activeVenue.transportTipKo && (
                <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 p-2.5 text-emerald-500">
                  <strong>이동 팁:</strong> {activeVenue.transportTipKo}
                </div>
              )}
              <ProvenanceBar
                locator={activeVenue.sourceLocator}
                asOf={activeVenue.sourceAsOf}
                status={activeVenue.verificationStatus}
              />
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {RECOMMENDED_ROUTES.map((r) => (
                <div key={r.id} className="rounded-lg bg-[var(--bg-elevated)] p-3 text-xs space-y-1.5">
                  <div className="font-bold text-cyan-500">{r.track}</div>
                  <ol className="space-y-1">
                    {r.stops.map((st, idx) => (
                      <li key={st.venue} className="text-[11px]">
                        <span className="font-mono font-bold text-blue-400">{idx + 1}.</span>{" "}
                        <strong>{st.venue}</strong> — <span className="text-slate-500 dark:text-slate-300">{st.detail}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="font-mono text-[10px] text-slate-400">{r.source}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Booth Directory + Visit Progress + Field Checklist Export */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-slate-500 dark:text-slate-300">현장 부스 방문 진척도</span>
            <span className="font-mono font-semibold text-emerald-500">
              {visitedBoothIds.length} / {totalBooths} ({progressPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={boothQuery}
              onChange={(e) => setBoothQuery(e.target.value)}
              data-testid="booth-search-input"
              placeholder="부스 번호(예: 21108, 3741, 10502, 40021, 50243) 또는 기업명 검색..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyMyBookmarks}
                onChange={(e) => setOnlyMyBookmarks(e.target.checked)}
              />
              <span>관심 기업만</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyUnvisited}
                onChange={(e) => setOnlyUnvisited(e.target.checked)}
              />
              <span>미방문만</span>
            </label>
            <button
              type="button"
              onClick={exportFieldChecklistCsv}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 text-[11px] hover:border-emerald-500 hover:text-emerald-500"
            >
              <Download className="h-3.5 w-3.5" />
              체크리스트 CSV
            </button>
          </div>
        </div>

        {filteredBooths.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-10 text-center space-y-3 text-xs text-slate-500">
            <p>조건에 일치하는 부스가 없습니다. 검색어나 필터를 초기화해 보세요.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedVenueId("ALL");
                setBoothQuery("");
                setOnlyMyBookmarks(false);
                setOnlyUnvisited(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              필터 초기화
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredBooths.map((b) => {
              const visited = visitedBoothIds.includes(b.id);
              const savedCompany = isBookmarked("company", b.companyId);
              const memo = boothMemos[b.id] ?? "";
              return (
                <div
                  key={b.id}
                  className={`rounded-xl border p-3.5 text-xs space-y-2 transition ${
                    visited
                      ? "border-emerald-500/40 bg-emerald-500/5"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
                        <span className="font-mono text-sm font-bold text-cyan-600 dark:text-cyan-500">
                          #{b.boothNumber}
                        </span>
                        <Link
                          href={`/companies?q=${encodeURIComponent(b.companyName)}`}
                          className="font-bold text-sm truncate hover:text-blue-500 hover:underline"
                        >
                          {b.companyName}
                        </Link>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {b.venueName} {b.hallDetail ? `· ${b.hallDetail}` : ""}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleBookmark("company", b.companyId, b.companyName)}
                        aria-label={`Bookmark ${b.companyName}`}
                        title="관심 기업 북마크"
                        className={`rounded-md border p-1 ${
                          savedCompany
                            ? "border-amber-400 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                            : "border-[var(--border-subtle)] text-slate-400 hover:border-amber-400"
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${savedCompany ? "fill-amber-400" : ""}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleVisitedBooth(b.id)}
                        data-testid={`visit-toggle-${b.boothNumber}`}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] ${
                          visited
                            ? "border-emerald-500 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                            : "border-[var(--border-subtle)] text-slate-500 dark:text-slate-400 hover:border-emerald-400"
                        }`}
                      >
                        {visited ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                        {visited ? "방문 완료" : "방문 체크"}
                      </button>
                    </div>
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{b.watchPointKo}</p>

                  <div>
                    <input
                      value={memo}
                      onChange={(e) => setBoothMemo(b.id, e.target.value)}
                      aria-label={`${b.companyName} (Booth ${b.boothNumber}) 현장 미팅 메모`}
                      placeholder="현장 미팅 메모 입력 (자동 저장)..."
                      className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="font-mono text-[10px] text-slate-400 flex justify-between">
                    <span>{b.sourceLocator}</span>
                    {b.supportingOrgName && <span>{b.supportingOrgName}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ExpoNavigatorPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-400">전시장 가이드 로딩 중...</div>}>
      <ExpoNavigatorInner />
    </Suspense>
  );
}
