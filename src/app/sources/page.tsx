"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Database, ExternalLink, FileText, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { cesDataset } from "@/lib/data";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import { useWorkspaceStore } from "@/store/workspace";
import { isSafeExternalUrl } from "@/lib/security";
import type { OfficialSyncReport, OfficialSyncStatus } from "@/lib/ces-sync";

export default function SourceDataManagementPage() {
  const { dataIssueReports, reportDataIssue } = useWorkspaceStore();
  const [docFilter, setDocFilter] = useState("ALL");
  const [pageSearch, setPageSearch] = useState("");
  const [syncStatus, setSyncStatus] = useState<OfficialSyncStatus | null>(null);
  const [syncReport, setSyncReport] = useState<OfficialSyncReport | null>(null);
  const [diffLoading, setDiffLoading] = useState(false);
  const [diffError, setDiffError] = useState<string | null>(null);
  const [issueRef, setIssueRef] = useState("");
  const [issueDesc, setIssueDesc] = useState("");

  useEffect(() => {
    fetch("/api/sync")
      .then((r) => r.json())
      .then((d) => setSyncStatus(d))
      .catch(() => null);
  }, []);

  const runSyncDiff = async () => {
    setDiffLoading(true);
    setDiffError(null);
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liveProbe: Boolean(syncStatus?.enabled) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDiffError(data.error ?? "변경점 점검 실패");
      } else {
        setSyncReport(data as OfficialSyncReport);
      }
    } catch {
      setDiffError("네트워크 또는 서버 오류가 발생했습니다.");
    } finally {
      setDiffLoading(false);
    }
  };

  const stats = cesDataset.extractionStats;
  const openConflictsCount = cesDataset.dataConflicts.filter((c) => c.requiresOfficialVerification).length;
  const resolvedConflictsCount = cesDataset.dataConflicts.length - openConflictsCount;

  const filteredPages = useMemo(() => {
    const q = pageSearch.trim().toLowerCase();
    return cesDataset.sourcePages.filter((p) => {
      if (docFilter !== "ALL" && p.documentId !== docFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.section} ${p.summary} ${p.keywords.join(" ")} ${p.sourceLocator}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [docFilter, pageSearch]);

  return (
    <div className="space-y-5">
      {/* Extraction & Governance KPIs */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Database className="h-4 w-4 text-blue-500" />
              원본 출처 · 데이터 신뢰성 · 상충 관리 센터
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              사실(Source Reported / Cross Checked / Official Verified), 자체 분석(AI Analysis), 출처 상충(Conflicting), 미확인(Unverified)을 엄격히 구분합니다.
            </p>
          </div>
          <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-400">
            추출 완료율 {stats.extractionCompletionPercent}%
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-5 text-xs">
          <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
            <div className="text-slate-400">분석 완료 원본</div>
            <div className="mt-1 font-mono text-sm font-bold text-blue-400">
              {stats.kotraPagesAnalyzed}p + {stats.kpmgSlidesAnalyzed}s + {stats.deloittePagesAnalyzed ?? 0}p + {stats.pwcPagesAnalyzed ?? 0}p
            </div>
            <div className="text-[10px] text-slate-400">
              인덱스 {cesDataset.sourcePages.length}단위 · 공식 Web {stats.officialWebSourcesVerified ?? 0}건
            </div>
          </div>
          <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
            <div className="text-slate-400">기업 정규화 / 중복 제거</div>
            <div className="mt-1 font-mono text-lg font-bold text-cyan-400">
              {stats.deduplicatedCompanies}사
            </div>
            <div className="text-[10px] text-slate-400">
              원시 {stats.rawCompanyMentions}건 → 중복 {stats.duplicatesMerged}건 병합
            </div>
          </div>
          <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
            <div className="text-slate-400">개별 확인 혁신상</div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-400">
              {stats.confirmedBestOfInnovationProducts + stats.confirmedHonoreeProducts}건
            </div>
            <div className="text-[10px] text-slate-400">
              최고 {stats.confirmedBestOfInnovationProducts} · 일반 {stats.confirmedHonoreeProducts}
            </div>
          </div>
          <div className="rounded-lg bg-[var(--bg-elevated)] p-3">
            <div className="text-slate-400">확인 부스 매핑</div>
            <div className="mt-1 font-mono text-lg font-bold text-emerald-400">
              {stats.confirmedBoothMappings}건
            </div>
            <div className="text-[10px] text-slate-400">11개 전시 권역 연결</div>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
            <div className="text-amber-500 font-semibold">출처 상충 / 해소 현황</div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-400">
              {stats.conflictsDetected}건
            </div>
            <div className="text-[10px] text-slate-400">
              공식 해소·정리 {resolvedConflictsCount} · 확인 대기 {openConflictsCount}
            </div>
          </div>
        </div>
      </section>

      {/* Source Document Registry + Official Sync Module */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="surface-card rounded-xl p-4 xl:col-span-8 space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <FileText className="h-4 w-4 text-blue-500" />
            원본 문서 목록 및 저작권 보호 정책
          </h3>
          <div className="space-y-2.5">
            {cesDataset.sourceDocuments.map((doc) => (
              <div key={doc.id} className="rounded-lg bg-[var(--bg-elevated)] p-3.5 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm">{doc.title}</span>
                  <VerificationBadge status={doc.verificationStatus} compact />
                </div>
                <div className="font-mono text-[11px] text-cyan-500">
                  {doc.publisher} · {doc.fileType.toUpperCase()} ({doc.pageOrSlideCount}단위) · 기준일 {doc.sourceAsOf}
                  {doc.reportCode ? ` · ${doc.reportCode}` : ""}
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{doc.summary}</p>
                <p className="text-[11px] text-amber-500">{doc.copyrightNotice}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-xl p-4 xl:col-span-4 space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <RefreshCw className="h-4 w-4 text-cyan-500" />
            공식 CES 최신 정보 갱신 모듈 (Phase 2)
          </h3>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">동작 모드</span>
              <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] text-blue-400">
                {syncStatus?.mode ?? "local_snapshot_only"}
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-300 leading-relaxed">
              {syncStatus?.messageKo ?? "로컬 스냅샷 모드 확인 중..."}
            </p>
            <button
              type="button"
              data-testid="run-official-sync-diff"
              onClick={runSyncDiff}
              disabled={diffLoading}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-2 text-xs font-medium text-white hover:bg-cyan-500 disabled:opacity-60 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${diffLoading ? "animate-spin" : ""}`} />
              {diffLoading ? "변경점 Diff 점검 중..." : "공식 변경점 Diff 점검"}
            </button>
            {diffError && (
              <div className="rounded bg-rose-500/15 px-2.5 py-1.5 text-[11px] text-rose-400">
                {diffError}
              </div>
            )}
            <div className="border-t border-[var(--border-subtle)] pt-2 font-mono text-[10px] text-slate-400 space-y-0.5">
              <div>최종 데이터셋 생성: {cesDataset.generatedAt}</div>
              <div>공식 스냅샷 기준일: {syncStatus?.verifiedSnapshotAsOf ?? "2026-12-25"}</div>
            </div>
          </div>

          <div className="rounded-lg bg-[var(--bg-elevated)] p-3 text-xs space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              추적 중인 공식 엔드포인트 ({syncStatus?.trackedFeeds?.length ?? 4})
            </div>
            <ul className="space-y-1 pt-0.5 text-[11px]">
              {(syncStatus?.trackedFeeds ?? []).map((feed) => (
                <li key={feed.url} className="flex items-center justify-between gap-2">
                  {isSafeExternalUrl(feed.url) ? (
                    <a
                      href={feed.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan-500 hover:underline truncate"
                    >
                      <ExternalLink className="h-3 w-3 shrink-0" />
                      <span className="truncate">{feed.label}</span>
                    </a>
                  ) : (
                    <span className="truncate">{feed.label}</span>
                  )}
                  <span className="font-mono text-[10px] text-slate-400 shrink-0">{feed.lastCheckedAsOf}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg bg-[var(--bg-elevated)] p-3 text-xs space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              검증 상태 체계 (6단계)
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <VerificationBadge status="Source Reported" compact />
              <VerificationBadge status="Cross Checked" compact />
              <VerificationBadge status="Official Verified" compact />
              <VerificationBadge status="Conflicting" compact />
              <VerificationBadge status="Unverified" compact />
              <VerificationBadge status="AI Analysis" compact />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Official Change-Diff Report */}
      {syncReport && (
        <section
          className="surface-card rounded-xl border-cyan-500/35 p-4 space-y-3"
          data-testid="official-sync-diff-panel"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-1.5 text-cyan-500">
                <CheckCircle2 className="h-4 w-4" />
                공식 ces.tech 변경점 Diff 리포트 (기준일 {syncReport.snapshotAsOf})
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                총 {syncReport.summary.totalChanges}건 변경 감지 · 해소 {syncReport.summary.resolved} · 추가 {syncReport.summary.added} · 보정 {syncReport.summary.updated}
              </p>
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              점검 시각: {syncReport.checkedAt}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
            {syncReport.diffs.map((d) => (
              <div
                key={d.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-bold">{d.titleKo}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      d.status === "resolved"
                        ? "bg-cyan-500/20 text-cyan-400"
                        : d.status === "added"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-blue-500/20 text-blue-400"
                    }`}
                  >
                    {d.status === "resolved" ? "RESOLVED" : d.status === "added" ? "ADDED" : "UPDATED"}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  <strong>이전:</strong> {d.beforeSummary}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-200">
                  <strong>반영:</strong> {d.afterSummary}
                </div>
                <div className="flex items-center justify-between pt-1 text-[10px] font-mono">
                  <span className="text-slate-400">{d.category} · {d.verifiedAsOf}</span>
                  {isSafeExternalUrl(d.sourceUrl) && (
                    <a
                      href={d.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan-500 hover:underline"
                    >
                      원문 확인 <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
          {syncReport.feedProbes.length > 0 && (
            <div className="border-t border-[var(--border-subtle)] pt-2 text-[11px] font-mono flex flex-wrap gap-3 text-slate-400">
              {syncReport.feedProbes.map((fp) => (
                <span key={fp.url} className={fp.reachable ? "text-emerald-400" : "text-amber-400"}>
                  {new URL(fp.url).pathname}: {fp.reachable ? `OK (${fp.httpStatus})` : "unreachable"}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Cross-Source Conflicts Ledger */}
      <section id="conflicts" className="surface-card scroll-mt-20 rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-semibold flex items-center gap-1.5">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          출처 간 불일치 및 커버리지 갭 장부 ({cesDataset.dataConflicts.length}건 · 공식 해소 {resolvedConflictsCount}건)
        </h3>
        <div className="space-y-3">
          {cesDataset.dataConflicts.map((cf) => {
            const isResolved = cf.verificationStatus === "Official Verified";
            return (
              <div
                key={cf.id}
                className={`rounded-xl border p-3.5 text-xs space-y-2 ${
                  isResolved
                    ? "border-cyan-500/40 bg-cyan-500/5"
                    : "border-amber-500/30 bg-[var(--bg-elevated)]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sm">
                    [{cf.category}] {cf.topicKo}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isResolved && (
                      <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-600 dark:text-cyan-400">
                        공식 해소 완료
                      </span>
                    )}
                    <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${cf.severity === "High" ? "bg-rose-500/20 text-rose-600 dark:text-rose-400" : cf.severity === "Medium" ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300"}`}>
                      {cf.severity}
                    </span>
                    <VerificationBadge status={cf.verificationStatus} compact />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  <div className="rounded-lg bg-[var(--bg-surface)] p-2.5 border border-[var(--border-subtle)]">
                    <div className="font-mono text-[10px] text-blue-500 dark:text-blue-400">
                      출처 A: {cf.sourceAClaim.locator} ({cf.sourceAClaim.asOf})
                    </div>
                    <p className="mt-1">{cf.sourceAClaim.value}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-surface)] p-2.5 border border-[var(--border-subtle)]">
                    <div className="font-mono text-[10px] text-cyan-600 dark:text-cyan-400">
                      출처 B: {cf.sourceBClaim.locator} ({cf.sourceBClaim.asOf})
                    </div>
                    <p className="mt-1">{cf.sourceBClaim.value}</p>
                  </div>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  <strong>해결·표시 정책:</strong> {cf.resolutionPolicy}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Page & Slide Index Browser (Summaries Only — No Full Raw Text Dump) */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm font-semibold">
              자료별 페이지·슬라이드·공식 웹 인덱스 ({filteredPages.length} / {cesDataset.sourcePages.length})
            </h3>
            <p className="text-[11px] text-slate-400">
              저작권 준수를 위해 원문 전문 대신 구조화된 목차·요약·키워드 및 페이지/슬라이드 번호만 제공합니다.
            </p>
          </div>
          <div className="flex gap-2 text-xs">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                value={pageSearch}
                onChange={(e) => setPageSearch(e.target.value)}
                aria-label="페이지·슬라이드 키워드 검색"
                placeholder="페이지·슬라이드 키워드 검색..."
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1.5 pl-8 pr-3 text-xs w-52"
              />
            </div>
            <select
              value={docFilter}
              onChange={(e) => setDocFilter(e.target.value)}
              aria-label="출처 문서 필터"
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">문서: 전체 ({cesDataset.sourcePages.length})</option>
              <option value="src-kotra-2027">KOTRA PDF (84p)</option>
              <option value="src-kpmg-2027">삼정KPMG PPTX (71s)</option>
              <option value="src-deloitte-2027">Deloitte PDF (53p)</option>
              <option value="src-pwc-future-2027">삼일PwC 미래산업 PDF (48p)</option>
              <option value="src-ces-official-2027">공식 ces.tech 발표 (2026-12-25)</option>
            </select>
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto rounded-lg border border-[var(--border-subtle)]">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
              <tr>
                <th className="px-3 py-2 w-36">위치</th>
                <th className="px-3 py-2 w-44">섹션</th>
                <th className="px-3 py-2">제목 및 요약</th>
                <th className="px-3 py-2 w-24 text-right">기준일</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredPages.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-slate-400">
                    검색 조건에 일치하는 페이지·슬라이드가 없습니다.
                  </td>
                </tr>
              ) : (
                filteredPages.map((p) => (
                  <tr key={p.id} className="hover:bg-blue-500/5">
                    <td className="px-3 py-2 font-mono text-[11px] text-cyan-600 dark:text-cyan-500 whitespace-nowrap">
                      {p.sourceLocator}
                    </td>
                    <td className="px-3 py-2 text-[11px] text-slate-400">{p.section}</td>
                    <td className="px-3 py-2">
                      <div className="font-medium">{p.title}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">{p.summary}</div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-[10px] text-slate-400">{p.sourceAsOf}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Data Error Reporting Log */}
      <section className="surface-card rounded-xl p-4 space-y-3 text-xs">
        <h3 className="text-sm font-semibold">데이터 오류 신고 및 로컬 검수 기록 ({dataIssueReports.length})</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!issueRef.trim() || !issueDesc.trim()) return;
            reportDataIssue(issueRef.trim(), issueDesc.trim());
            setIssueRef("");
            setIssueDesc("");
          }}
          className="grid grid-cols-1 gap-2 md:grid-cols-12"
        >
          <input
            value={issueRef}
            onChange={(e) => setIssueRef(e.target.value)}
            placeholder="대상 항목 (예: KOTRA p.35 에이블인사이트)"
            className="md:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
          />
          <input
            value={issueDesc}
            onChange={(e) => setIssueDesc(e.target.value)}
            placeholder="오류 내용 또는 수정 제안..."
            className="md:col-span-6 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
          />
          <button type="submit" className="md:col-span-2 rounded-lg bg-blue-600 px-3 py-2 font-medium text-white hover:bg-blue-500">
            신고 기록
          </button>
        </form>
        {dataIssueReports.length > 0 && (
          <div className="space-y-1.5">
            {dataIssueReports.map((ir) => (
              <div key={ir.id} className="flex items-center justify-between rounded-lg bg-[var(--bg-elevated)] px-3 py-2">
                <div>
                  <span className="font-semibold text-amber-400">{ir.entityRef}</span> — {ir.description}
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> {ir.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
