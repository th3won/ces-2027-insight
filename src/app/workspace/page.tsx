"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, Download, FileSpreadsheet, FileText, Plus, Printer, Trash2, Upload } from "lucide-react";
import { cesDataset, getCompanyById, getProductById } from "@/lib/data";
import { useWorkspaceStore, type PocCandidate } from "@/store/workspace";
import type { UserBookmark } from "@/types/schema";

function bookmarkHref(b: UserBookmark): string {
  switch (b.entityType) {
    case "company": {
      const c = getCompanyById(b.entityId);
      return c ? `/companies?q=${encodeURIComponent(c.nameKo)}` : `/companies`;
    }
    case "product": {
      const p = getProductById(b.entityId);
      return p ? `/awards?q=${encodeURIComponent(p.name)}` : `/awards`;
    }
    case "technology":
      return `/radar?tech=${encodeURIComponent(b.entityId)}`;
    case "event":
      return `/timeline`;
    case "opportunity":
      return `/opportunities?id=${encodeURIComponent(b.entityId)}`;
    default:
      return `/`;
  }
}

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function MyIntelligenceWorkspacePage() {
  const {
    bookmarks,
    toggleBookmark,
    compareCompanyIds,
    notes,
    addNote,
    deleteNote,
    pocCandidates,
    addPocCandidate,
    updatePocStage,
    deletePocCandidate,
    visitedBoothIds,
    boothMemos,
    savedReports,
    deleteReport,
    exportWorkspaceJson,
    importWorkspaceJson,
  } = useWorkspaceStore();

  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [pocTitle, setPocTitle] = useState("");
  const [pocNote, setPocNote] = useState("");
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const buildMarkdownReport = () => {
    const lines = [
      "# CES 2027 INSIGHT — Personal Intelligence Briefing",
      `생성 일시: ${new Date().toISOString()}`,
      "",
      "## 1. 저장한 관심 항목",
      ...bookmarks.map((b) => `- [${b.entityType.toUpperCase()}] ${b.label}`),
      "",
      "## 2. 기업 비교 목록",
      ...compareCompanyIds.map((id) => {
        const c = getCompanyById(id);
        return c ? `- ${c.nameKo} (${c.nameEn}) · ${c.country} · ${c.industry} · Booth ${c.boothNumbers.join(",") || "미확인"}` : `- ${id}`;
      }),
      "",
      "## 3. PoC 후보 관리",
      ...pocCandidates.map((p) => `- [${p.stage}] ${p.title} — ${p.ownerNote}`),
      "",
      "## 4. 개인 기술 메모",
      ...notes.map((n) => `### ${n.title}\n${n.content}\n`),
      "",
      "## 5. 전시장 방문 완료 및 미팅 메모",
      ...visitedBoothIds.map((bid) => {
        const b = cesDataset.booths.find((x) => x.id === bid);
        return `- [방문완료] ${b ? `${b.companyName} (Booth ${b.boothNumber})` : bid}${boothMemos[bid] ? ` — 메모: ${boothMemos[bid]}` : ""}`;
      }),
      "",
      "## 6. 보관된 AI 리서치 리포트",
      ...savedReports.map(
        (rep) => `### ${rep.title}\n- 결론: ${rep.sections.executiveConclusion}\n- 출처: ${rep.sections.citationsSummary}\n`
      ),
    ];
    return lines.join("\n");
  };

  const buildCsvExport = () => {
    const header = "Type,ID,Label,CreatedAt";
    const rows = bookmarks.map(
      (b) => `${b.entityType},"${b.entityId}","${b.label.replace(/"/g, '""')}",${b.createdAt}`
    );
    return [header, ...rows].join("\n");
  };

  const buildPocCsvExport = () => {
    const header = "Summary,Description,Status,Labels";
    const rows = pocCandidates.map(
      (p) =>
        `"${p.title.replace(/"/g, '""')}","${(p.ownerNote || "CES 2027 PoC 후보").replace(/"/g, '""')}","${p.stage}","ces2027,poc"`
    );
    return [header, ...rows].join("\n");
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importWorkspaceJson(text);
    setImportMsg(res.ok ? "작업공간 JSON 백업이 성공적으로 복원되었습니다." : res.error ?? "복원 실패");
  };

  return (
    <div className="space-y-5">
      {/* Export & Backup Toolbar */}
      <section className="surface-card rounded-xl p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-amber-400" />
            My Intelligence Workspace (로컬 브라우저 자동 영속화)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            관심 기업·기술·제품·일정·메모·PoC 후보·관람 계획을 보관하고 Markdown / JSON / Jira·Linear CSV / 인쇄 보고서로 내보냅니다.
          </p>
        </div>
        <div className="no-print flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            data-testid="export-md-btn"
            onClick={() => triggerDownload("ces2027-insight-briefing.md", buildMarkdownReport(), "text/markdown;charset=utf-8")}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-500"
          >
            <FileText className="h-3.5 w-3.5" /> Markdown
          </button>
          <button
            type="button"
            data-testid="export-json-btn"
            onClick={() => triggerDownload("ces2027-workspace-backup.json", exportWorkspaceJson(), "application/json;charset=utf-8")}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 hover:border-cyan-500"
          >
            <Download className="h-3.5 w-3.5" /> JSON 백업
          </button>
          <button
            type="button"
            data-testid="export-csv-btn"
            onClick={() => triggerDownload("ces2027-bookmarks.csv", buildCsvExport(), "text/csv;charset=utf-8")}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 hover:border-emerald-500"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> CSV
          </button>
          <button
            type="button"
            data-testid="export-poc-csv-btn"
            onClick={() => triggerDownload("ces2027-poc-jira-linear.csv", buildPocCsvExport(), "text/csv;charset=utf-8")}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 hover:border-amber-500"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> PoC CSV (Jira/Linear)
          </button>
          <label className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 cursor-pointer hover:border-blue-500">
            <Upload className="h-3.5 w-3.5" /> JSON 복원
            <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-1.5 font-medium text-white hover:bg-violet-500"
          >
            <Printer className="h-3.5 w-3.5" /> 인쇄 보고서
          </button>
        </div>
      </section>

      {importMsg && (
        <div className="rounded-lg bg-blue-500/15 px-4 py-2 text-xs text-blue-400">{importMsg}</div>
      )}

      {/* Bookmarks by Category */}
      <section className="surface-card rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-semibold">저장한 관심 항목 ({bookmarks.length})</h3>
        {bookmarks.length === 0 ? (
          <p className="text-xs text-slate-400">저장된 항목이 없습니다. 각 탐색 메뉴에서 북마크 아이콘을 눌러 추가하세요.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-elevated)] px-3 py-2 text-xs">
                <Link href={bookmarkHref(b)} className="min-w-0 flex-1 hover:text-blue-500">
                  <span className="font-mono text-[10px] uppercase text-cyan-600 dark:text-cyan-500">{b.entityType}</span>
                  <div className="truncate font-medium hover:underline">{b.label}</div>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleBookmark(b.entityType, b.entityId, b.label)}
                  className="no-print text-slate-400 hover:text-rose-400 shrink-0"
                  aria-label={`${b.label} 북마크 삭제`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Personal Notes + PoC Candidate Tracker */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Notes */}
        <div className="surface-card rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold">개인 기술 메모 ({notes.length})</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!noteTitle.trim() || !noteBody.trim()) return;
              addNote({
                entityType: "general",
                entityId: "ces-2027",
                title: noteTitle.trim(),
                content: noteBody.trim(),
                tags: ["Memo"],
              });
              setNoteTitle("");
              setNoteBody("");
            }}
            className="no-print space-y-2 text-xs"
          >
            <input
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              data-testid="workspace-note-title"
              placeholder="메모 제목"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5"
            />
            <textarea
              rows={2}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              data-testid="workspace-note-body"
              placeholder="기술 검토 의견 또는 미팅 후속 조치..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5"
            />
            <button
              type="submit"
              data-testid="workspace-note-add"
              className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 font-medium text-white"
            >
              <Plus className="h-3.5 w-3.5" /> 메모 저장
            </button>
          </form>

          <div className="space-y-2">
            {notes.map((n) => (
              <div key={n.id} className="rounded-lg bg-[var(--bg-elevated)] p-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{n.title}</span>
                  <button
                    type="button"
                    onClick={() => deleteNote(n.id)}
                    aria-label={`${n.title} 메모 삭제`}
                    className="no-print text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="whitespace-pre-wrap text-slate-600 dark:text-slate-300 leading-relaxed">{n.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* PoC Candidates */}
        <div className="surface-card rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold">PoC 후보 관리 ({pocCandidates.length})</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!pocTitle.trim()) return;
              addPocCandidate({
                title: pocTitle.trim(),
                relatedEntityId: "custom",
                stage: "Idea",
                ownerNote: pocNote.trim(),
              });
              setPocTitle("");
              setPocNote("");
            }}
            className="no-print space-y-2 text-xs"
          >
            <input
              value={pocTitle}
              onChange={(e) => setPocTitle(e.target.value)}
              placeholder="PoC 과제명 (예: 엣지 3D 비전 물류 검수 파일럿)"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5"
            />
            <input
              value={pocNote}
              onChange={(e) => setPocNote(e.target.value)}
              placeholder="담당 부서 / 검증 목표"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5"
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded-md bg-cyan-600 px-3 py-1.5 font-medium text-white">
              <Plus className="h-3.5 w-3.5" /> PoC 후보 등록
            </button>
          </form>

          <div className="space-y-2">
            {pocCandidates.map((p) => (
              <div key={p.id} className="rounded-lg bg-[var(--bg-elevated)] p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{p.title}</span>
                  <button
                    type="button"
                    onClick={() => deletePocCandidate(p.id)}
                    aria-label={`${p.title} PoC 후보 삭제`}
                    className="no-print text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {p.ownerNote && <p className="text-slate-500 dark:text-slate-300">{p.ownerNote}</p>}
                <div className="flex items-center gap-1.5">
                  {(["Idea", "Scoping", "Ready for PoC", "In Review"] as PocCandidate["stage"][]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updatePocStage(p.id, st)}
                      className={`rounded px-2 py-0.5 text-[10px] font-mono ${
                        p.stage === st ? "bg-blue-600 text-white" : "bg-[var(--bg-surface)] text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Saved AI Research Reports */}
      {savedReports.length > 0 && (
        <section className="surface-card rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold">보관된 AI 리서치 리포트 ({savedReports.length})</h3>
          <div className="space-y-2">
            {savedReports.map((rep) => (
              <div key={rep.id} className="rounded-lg bg-[var(--bg-elevated)] p-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{rep.title}</span>
                  <button
                    type="button"
                    onClick={() => deleteReport(rep.id)}
                    aria-label={`${rep.title} 리포트 삭제`}
                    className="no-print text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{rep.sections.executiveConclusion}</p>
                <div className="font-mono text-[10px] text-slate-400">{rep.sections.citationsSummary}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
