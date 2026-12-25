"use client";

import type { VerificationStatus } from "@/types/schema";
import { AlertTriangle, CheckCircle2, FileText, HelpCircle, ShieldCheck, Sparkles } from "lucide-react";

const STATUS_STYLE: Record<
  VerificationStatus,
  { bg: string; text: string; border: string; labelKo: string }
> = {
  "Source Reported": {
    bg: "bg-blue-500/10",
    text: "text-blue-400 dark:text-blue-300",
    border: "border-blue-500/30",
    labelKo: "원문 보고",
  },
  "Cross Checked": {
    bg: "bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-300",
    border: "border-emerald-500/30",
    labelKo: "교차 검증",
  },
  "Official Verified": {
    bg: "bg-cyan-500/10",
    text: "text-cyan-600 dark:text-cyan-300",
    border: "border-cyan-500/30",
    labelKo: "공식 확인",
  },
  Conflicting: {
    bg: "bg-amber-500/15",
    text: "text-amber-600 dark:text-amber-300",
    border: "border-amber-500/40",
    labelKo: "출처 상충",
  },
  Unverified: {
    bg: "bg-slate-500/15",
    text: "text-slate-600 dark:text-slate-300",
    border: "border-slate-500/30",
    labelKo: "미확인",
  },
  "AI Analysis": {
    bg: "bg-violet-500/15",
    text: "text-violet-600 dark:text-violet-300",
    border: "border-violet-500/40",
    labelKo: "자체 분석",
  },
};

export function VerificationBadge({
  status,
  compact = false,
}: {
  status: VerificationStatus;
  compact?: boolean;
}) {
  const s = STATUS_STYLE[status];
  const Icon =
    status === "Cross Checked"
      ? CheckCircle2
      : status === "Official Verified"
      ? ShieldCheck
      : status === "Conflicting"
      ? AlertTriangle
      : status === "AI Analysis"
      ? Sparkles
      : status === "Unverified"
      ? HelpCircle
      : FileText;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${s.bg} ${s.text} ${s.border}`}
      title={`${status} (${s.labelKo})`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{compact ? s.labelKo : `${s.labelKo} · ${status}`}</span>
    </span>
  );
}

export function ProvenanceBar({
  locator,
  asOf,
  status,
}: {
  locator: string;
  asOf: string;
  status: VerificationStatus;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
      <VerificationBadge status={status} compact />
      <span className="font-mono">{locator}</span>
      <span className="opacity-60">·</span>
      <span>기준일 {asOf}</span>
    </div>
  );
}
