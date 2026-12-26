"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Bookmark, Calendar, CheckCircle2, Clock, Download, Mic, Radio, RotateCcw, Search } from "lucide-react";
import { cesDataset } from "@/lib/data";
import {
  detectScheduleOverlaps,
  formatEventInTimezone,
  generateIcsCalendar,
  getCesCountdown,
} from "@/lib/timezone";
import { ProvenanceBar, VerificationBadge } from "@/components/ui/VerificationBadge";
import { useWorkspaceStore } from "@/store/workspace";
import { isSafeExternalUrl } from "@/lib/security";
import type { EventItem } from "@/types/schema";

function downloadTextFile(filename: string, content: string, mime = "text/calendar;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function KeynoteEventTimelineInner() {
  const searchParams = useSearchParams();
  const { locale, timezone, setTimezone, bookmarks, toggleBookmark, isBookmarked } = useWorkspaceStore();
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") ?? "");
  const [onlySaved, setOnlySaved] = useState(false);
  const [onlyLivestream, setOnlyLivestream] = useState(false);
  const [hideCancelled, setHideCancelled] = useState(false);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) setSearchQuery(qParam);
  }, [searchParams]);

  const [countdown, setCountdown] = useState<ReturnType<typeof getCesCountdown> | null>(null);
  useEffect(() => {
    setCountdown(getCesCountdown());
  }, []);

  const enrichedEvents = useMemo(() => {
    return cesDataset.events.map((ev) => ({
      ev,
      fmt: formatEventInTimezone(ev.startIsoPst, ev.endIsoPst, timezone, locale, ev.timeTbd),
    }));
  }, [timezone, locale]);

  const uniqueDates = useMemo(
    () => ["ALL", ...Array.from(new Set(enrichedEvents.map((x) => x.fmt.dateKey))).sort()],
    [enrichedEvents]
  );

  const savedEvents = useMemo<EventItem[]>(() => {
    const savedIds = new Set(bookmarks.filter((b) => b.entityType === "event").map((b) => b.entityId));
    return cesDataset.events.filter((e) => savedIds.has(e.id));
  }, [bookmarks]);

  const savedOverlaps = useMemo(() => detectScheduleOverlaps(savedEvents), [savedEvents]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedEvents.filter(({ ev, fmt }) => {
      if (typeFilter !== "ALL" && ev.eventType !== typeFilter) return false;
      if (dateFilter !== "ALL" && fmt.dateKey !== dateFilter) return false;
      if (onlySaved && !isBookmarked("event", ev.id)) return false;
      if (onlyLivestream && !ev.livestreamUrl) return false;
      if (hideCancelled && ev.isCancelled) return false;
      if (q) {
        const hay = `${ev.titleKo} ${ev.titleEn} ${ev.descriptionKo} ${ev.venueName} ${ev.industry}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedEvents, typeFilter, dateFilter, searchQuery, onlySaved, onlyLivestream, hideCancelled, isBookmarked]);

  const conflict = cesDataset.dataConflicts.find((c) => c.id === "conflict-keynote-jan6");
  const isConflictResolved = conflict?.verificationStatus === "Official Verified";

  return (
    <div className="space-y-5">
      {/* Top Bar: Timezone Switcher + D-Day + ICS Bulk Download */}
      <section className="surface-card rounded-xl p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <Calendar className="h-4 w-4 text-violet-500" />
            CES 2027 기조연설 및 전체 행사 타임라인 ({countdown ? `D-${countdown.days}` : "D-Day"})
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            IANA Timezone (America/Los_Angeles ↔ Asia/Seoul) 실시간 변환 · 공식 생중계(live.ces.tech) 및 IPS 정책 세션 통합
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] p-0.5 font-mono text-xs">
            <button
              type="button"
              data-testid="tz-btn-pst"
              onClick={() => setTimezone("America/Los_Angeles")}
              className={`rounded-md px-3 py-1.5 ${
                timezone === "America/Los_Angeles" ? "bg-blue-600 text-white font-semibold" : "text-slate-400"
              }`}
            >
              라스베이거스 (PST)
            </button>
            <button
              type="button"
              data-testid="tz-btn-kst"
              onClick={() => setTimezone("Asia/Seoul")}
              className={`rounded-md px-3 py-1.5 ${
                timezone === "Asia/Seoul" ? "bg-cyan-600 text-white font-semibold" : "text-slate-400"
              }`}
            >
              서울 (KST)
            </button>
          </div>

          <button
            type="button"
            data-testid="download-all-ics"
            onClick={() => {
              const target =
                savedEvents.length > 0
                  ? savedEvents
                  : cesDataset.events.filter((e) => e.eventType === "Keynote" && !e.isCancelled);
              downloadTextFile("ces-2027-insight-schedule.ics", generateIcsCalendar(target));
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white hover:bg-violet-500"
          >
            <Download className="h-3.5 w-3.5" />
            {savedEvents.length > 0 ? `관심 일정 ICS (${savedEvents.length})` : "확정 기조연설 ICS 다운로드"}
          </button>
        </div>
      </section>

      {/* Prominent Source Conflict / Official Resolution Banner for Jan 6 Keynotes */}
      {conflict && (
        <section
          className={`rounded-xl border p-4 text-xs space-y-2 ${
            isConflictResolved
              ? "border-cyan-500/40 bg-cyan-500/10"
              : "border-amber-500/40 bg-amber-500/10"
          }`}
          data-testid="keynote-conflict-banner"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div
              className={`flex items-center gap-2 font-bold ${
                isConflictResolved ? "text-cyan-600 dark:text-cyan-300" : "text-amber-500"
              }`}
            >
              {isConflictResolved ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              )}
              <span>
                {isConflictResolved ? "[공식 해소 완료 · 12/25] " : ""}
                {conflict.topicKo}
              </span>
            </div>
            <VerificationBadge status={conflict.verificationStatus} />
          </div>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <div
              className={`rounded-lg bg-[var(--bg-surface)] p-3 border ${
                isConflictResolved ? "border-cyan-500/25" : "border-amber-500/25"
              }`}
            >
              <div className="font-mono text-[10px] text-blue-400 font-semibold">
                {conflict.sourceAClaim.locator} (기준일 {conflict.sourceAClaim.asOf})
              </div>
              <p className="mt-1">{conflict.sourceAClaim.value}</p>
            </div>
            <div
              className={`rounded-lg bg-[var(--bg-surface)] p-3 border ${
                isConflictResolved ? "border-emerald-500/35" : "border-amber-500/25"
              }`}
            >
              <div className="font-mono text-[10px] text-cyan-400 font-semibold">
                {conflict.sourceBClaim.locator} (기준일 {conflict.sourceBClaim.asOf})
              </div>
              <p className="mt-1">{conflict.sourceBClaim.value}</p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-300">
            <strong>처리 원칙:</strong> {conflict.resolutionPolicy}
          </p>
        </section>
      )}

      {/* Overlap Warning for User's Saved Schedule */}
      {savedOverlaps.size > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            저장한 관심 행사 중 <strong>{savedOverlaps.size}개 일정의 시간 충돌</strong>이 감지되었습니다. 아래 타임라인의 &apos;시간 충돌&apos; 배지를 확인하세요.
          </span>
        </div>
      )}

      {/* Keynote Speakers Strip */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-semibold flex items-center gap-1.5">
          <Mic className="h-4 w-4 text-cyan-500" />
          CES 2027 주요 기조연설자 {cesDataset.keynotes.length}인 (KOTRA · 삼정KPMG · Deloitte · 공식 ces.tech 12/25 통합)
        </h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {cesDataset.keynotes.map((kn) => {
            const spk = cesDataset.speakers.find((s) => s.id === kn.speakerId);
            const isWithdrawn = kn.id === "kn-stellantis";
            const isSelectedSpeaker = searchQuery.toLowerCase() === kn.companyName.toLowerCase();
            return (
              <button
                key={kn.id}
                type="button"
                onClick={() => setSearchQuery(isSelectedSpeaker ? "" : kn.companyName)}
                className={`rounded-lg border p-3 text-left text-xs space-y-1.5 transition ${
                  isSelectedSpeaker
                    ? "border-cyan-500 bg-cyan-500/10 ring-1 ring-cyan-500/50"
                    : isWithdrawn
                    ? "border-rose-500/35 bg-rose-500/5 opacity-85 hover:border-rose-500/60"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-cyan-500/40"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`font-bold ${isWithdrawn ? "line-through text-rose-500 dark:text-rose-400" : ""}`}>
                    {spk?.nameKo}
                  </span>
                  {isWithdrawn ? (
                    <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                      불참 확정
                    </span>
                  ) : (
                    <VerificationBadge status={kn.verificationStatus} compact />
                  )}
                </div>
                <div className="text-[11px] text-cyan-600 dark:text-cyan-400 font-medium">
                  {kn.companyName} · {spk?.titleKo}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">{kn.themeKo}</p>
                <div className="space-y-0.5 pt-1 font-mono text-[10px] text-slate-400">
                  {kn.kotraSchedule && <div>초기(KOTRA): {kn.kotraSchedule}</div>}
                  {kn.kpmgSchedule && <div>확정/최신: {kn.kpmgSchedule}</div>}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filters */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {uniqueDates.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDateFilter(d)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs ${
                  dateFilter === d ? "bg-blue-600 text-white" : "bg-[var(--bg-elevated)] text-slate-500 dark:text-slate-400"
                }`}
              >
                {d === "ALL" ? `전체 날짜 (${timezone === "Asia/Seoul" ? "KST" : "PST"})` : d}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="relative">
              <Search className="absolute left-2.5 top-1.5 h-3.5 w-3.5 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="세션·연사·기관 검색"
                data-testid="timeline-search-input"
                placeholder="세션·연사·기관 검색 (예: Qualcomm, FDA)..."
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1 pl-8 pr-3 text-xs w-56"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="행사 유형 필터"
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1"
            >
              <option value="ALL">유형: 전체</option>
              <option value="Keynote">기조연설 (Keynote)</option>
              <option value="Media Day">Media Days</option>
              <option value="Press Conference">기자회견</option>
              <option value="Conference">산업·정책 컨퍼런스</option>
              <option value="CES Foundry">CES Foundry</option>
              <option value="Startup Pitching">스타트업 피칭</option>
              <option value="Networking">네트워킹</option>
            </select>
            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyLivestream}
                onChange={(e) => setOnlyLivestream(e.target.checked)}
              />
              <span>생중계만</span>
            </label>
            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={hideCancelled}
                onChange={(e) => setHideCancelled(e.target.checked)}
              />
              <span>취소·변경 숨기기</span>
            </label>
            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />
              <span>관심 ({savedEvents.length})</span>
            </label>
          </div>
        </div>

        {/* Chronological Event List */}
        <div className="space-y-2.5">
          {filtered.length === 0 && (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] py-8 text-center text-xs text-slate-500 space-y-2">
              <p>조건에 맞는 행사 일정이 없습니다.</p>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("ALL");
                  setDateFilter("ALL");
                  setSearchQuery("");
                  setOnlySaved(false);
                  setOnlyLivestream(false);
                  setHideCancelled(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                필터 초기화
              </button>
            </div>
          )}
          {filtered.map(({ ev, fmt }) => {
            const saved = isBookmarked("event", ev.id);
            const hasOverlap = saved && savedOverlaps.has(ev.id);
            const isCancelled = Boolean(ev.isCancelled);
            return (
              <div
                key={ev.id}
                className={`rounded-xl border p-3.5 transition ${
                  isCancelled
                    ? "border-rose-500/35 bg-rose-500/5 opacity-80"
                    : ev.verificationStatus === "Conflicting"
                    ? "border-amber-500/40 bg-amber-500/5"
                    : hasOverlap
                    ? "border-rose-500/50 bg-rose-500/5"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                }`}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-cyan-600 dark:text-cyan-500">
                        <Clock className="h-3.5 w-3.5" />
                        {fmt.dateLabel} · {fmt.timeRange} {fmt.tzShort}
                      </span>
                      {fmt.dayShiftNote && (
                        <span className="rounded bg-blue-500/15 px-1.5 py-0.5 font-mono text-[10px] text-blue-600 dark:text-blue-400">
                          {fmt.dayShiftNote}
                        </span>
                      )}
                      <span className="rounded bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300 px-1.5 py-0.5 text-[10px]">
                        {ev.eventType}
                      </span>
                      {isCancelled && (
                        <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                          취소·변경 이력
                        </span>
                      )}
                      {ev.livestreamUrl && isSafeExternalUrl(ev.livestreamUrl) && (
                        <a
                          href={ev.livestreamUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/25"
                        >
                          <Radio className="h-3 w-3" />
                          live.ces.tech
                        </a>
                      )}
                      {hasOverlap && (
                        <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                          ⚠ 저장 일정 시간 충돌
                        </span>
                      )}
                    </div>
                    <h4 className={`text-sm font-semibold ${isCancelled ? "line-through text-slate-400" : ""}`}>
                      {ev.titleKo}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ev.descriptionKo}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-400">
                      <span>장소: {ev.venueName}{ev.room ? ` (${ev.room})` : ""}</span>
                      <span>분야: {ev.industry}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleBookmark("event", ev.id, `${fmt.dateLabel} ${ev.titleKo}`)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs ${
                        saved
                          ? "border-amber-400 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          : "border-[var(--border-subtle)] text-slate-500 dark:text-slate-400 hover:border-blue-400"
                      }`}
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-amber-400" : ""}`} />
                      {saved ? "저장됨" : "저장"}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadTextFile(`${ev.id}.ics`, generateIcsCalendar([ev]))}
                      title="ICS 캘린더 파일 다운로드"
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-slate-500 dark:text-slate-400 hover:border-violet-400 hover:text-violet-500"
                    >
                      <Download className="h-3.5 w-3.5" />
                      ICS
                    </button>
                  </div>
                </div>
                <div className="mt-2.5 border-t border-[var(--border-subtle)] pt-2">
                  <ProvenanceBar
                    locator={ev.sourceLocator}
                    asOf={ev.sourceAsOf}
                    status={ev.verificationStatus}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default function KeynoteEventTimelinePage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-400">타임라인 로딩 중...</div>}>
      <KeynoteEventTimelineInner />
    </Suspense>
  );
}
