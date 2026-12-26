"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Building2, Calendar, Cpu, Lightbulb, MapPin, Search, TrendingUp, Trophy, X } from "lucide-react";
import { cesDataset } from "@/lib/data";

interface SearchHit {
  type: "company" | "product" | "technology" | "booth" | "event" | "opportunity" | "benchmark" | "conflict";
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

export function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        { type: "company", id: "cmp-nvidia", title: "엔비디아 (NVIDIA)", subtitle: "Vera CPU · DLSS 5 · Fontainebleau", href: "/companies?q=NVIDIA" },
        { type: "event", id: "evt-kn-wmg-kpmg", title: "WMG 기조연설 (1/6 08:30 공식 확정)", subtitle: "Stellantis 불참 확정 · live.ces.tech", href: "/timeline" },
        { type: "company", id: "cmp-aibiz", title: "에이아이비즈 (AIBIZ)", subtitle: "DutchBoy Semi · AI 최고혁신상 · 50423-18", href: "/companies?q=에이아이비즈" },
        { type: "booth", id: "booth-21108", title: "Booth 21108 — LG전자", subtitle: "LVCC Central Hall · LG CLOiD · OLED T6", href: "/expo-navigator?booth=21108" },
        { type: "technology", id: "tech-agent-security", title: "AI 에이전트 실행 제어 및 서명 전 보안", subtitle: "Technology Radar · Adopt", href: "/radar?tech=tech-agent-security" },
      ];
    }

    const out: SearchHit[] = [];
    for (const c of cesDataset.companies) {
      if (
        `${c.nameKo} ${c.nameEn} ${c.aliases.join(" ")} ${c.industry} ${c.boothNumbers.join(" ")}`
          .toLowerCase()
          .includes(q)
      ) {
        out.push({
          type: "company",
          id: c.id,
          title: `${c.nameKo} (${c.nameEn})`,
          subtitle: `${c.country} · ${c.industry}${c.boothNumbers[0] ? ` · Booth ${c.boothNumbers[0]}` : ""}`,
          href: `/companies?q=${encodeURIComponent(c.nameKo)}`,
        });
      }
      if (out.length >= 6) break;
    }

    for (const p of cesDataset.products) {
      if (`${p.name} ${p.nameKo ?? ""} ${p.companyName} ${p.categoryKo}`.toLowerCase().includes(q)) {
        out.push({
          type: "product",
          id: p.id,
          title: `${p.name} — ${p.companyName}`,
          subtitle: `${p.awardTier} · ${p.categoryKo}`,
          href: `/awards?q=${encodeURIComponent(p.name)}`,
        });
      }
      if (out.length >= 11) break;
    }

    for (const b of cesDataset.booths) {
      if (`${b.boothNumber} ${b.companyName} ${b.venueName}`.toLowerCase().includes(q)) {
        out.push({
          type: "booth",
          id: b.id,
          title: `Booth ${b.boothNumber} — ${b.companyName}`,
          subtitle: `${b.venueName} · ${b.watchPointKo}`,
          href: `/expo-navigator?booth=${encodeURIComponent(b.boothNumber)}`,
        });
      }
      if (out.length >= 15) break;
    }

    for (const tech of cesDataset.technologies) {
      if (`${tech.nameKo} ${tech.nameEn} ${tech.radarDomain}`.toLowerCase().includes(q)) {
        out.push({
          type: "technology",
          id: tech.id,
          title: tech.nameKo,
          subtitle: `${tech.radarDomain} · ${tech.ctaPillar}`,
          href: `/radar?tech=${tech.id}`,
        });
      }
      if (out.length >= 18) break;
    }

    for (const ev of cesDataset.events) {
      if (`${ev.titleKo} ${ev.titleEn} ${ev.venueName}`.toLowerCase().includes(q)) {
        out.push({
          type: "event",
          id: ev.id,
          title: ev.titleKo,
          subtitle: `${ev.eventType} · ${ev.venueName}`,
          href: `/timeline?q=${encodeURIComponent(ev.titleKo)}`,
        });
      }
      if (out.length >= 21) break;
    }

    for (const opp of cesDataset.businessOpportunities) {
      if (`${opp.titleKo} ${opp.priorityDomain}`.toLowerCase().includes(q)) {
        out.push({
          type: "opportunity",
          id: opp.id,
          title: opp.titleKo,
          subtitle: `Business Opportunity · ${opp.priorityDomain}`,
          href: `/opportunities?id=${encodeURIComponent(opp.id)}`,
        });
      }
      if (out.length >= 24) break;
    }

    for (const n8 of cesDataset.koreaNext8Benchmarks ?? []) {
      if (`${n8.nameKo} ${n8.nameEn} ${n8.tier} ${n8.koreaPositionSummary} korea next 8`.toLowerCase().includes(q)) {
        out.push({
          type: "benchmark",
          id: n8.id,
          title: `Korea Next 8: ${n8.nameKo}`,
          subtitle: `${n8.tier} · 삼일PwC 미래산업 2027`,
          href: `/?next8=${encodeURIComponent(n8.id)}#korea-next-8`,
        });
      }
      if (out.length >= 27) break;
    }

    for (const cf of cesDataset.dataConflicts) {
      if (`${cf.topicKo} ${cf.topicEn} ${cf.category} 상충 conflict`.toLowerCase().includes(q)) {
        out.push({
          type: "conflict",
          id: cf.id,
          title: cf.topicKo,
          subtitle: `[${cf.verificationStatus}] ${cf.category} · 출처 관리`,
          href: `/sources#conflicts`,
        });
      }
      if (out.length >= 30) break;
    }

    return out;
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown" && hits.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % hits.length);
      } else if (e.key === "ArrowUp" && hits.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + hits.length) % hits.length);
      } else if (e.key === "Enter" && hits[activeIndex]) {
        e.preventDefault();
        router.push(hits[activeIndex].href);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, hits, activeIndex, router]);

  if (!open) return null;

  const iconFor = (type: SearchHit["type"]) => {
    switch (type) {
      case "company":
        return <Building2 className="h-4 w-4 text-blue-400" />;
      case "product":
        return <Trophy className="h-4 w-4 text-amber-400" />;
      case "booth":
        return <MapPin className="h-4 w-4 text-emerald-400" />;
      case "technology":
        return <Cpu className="h-4 w-4 text-cyan-400" />;
      case "event":
        return <Calendar className="h-4 w-4 text-violet-400" />;
      case "opportunity":
        return <Lightbulb className="h-4 w-4 text-pink-400" />;
      case "benchmark":
        return <TrendingUp className="h-4 w-4 text-indigo-400" />;
      case "conflict":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="전역 통합 검색"
    >
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-[#243456] dark:bg-[#0B1120]">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-[#1B2742]">
          <Search className="h-4 w-4 text-blue-500" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="기업, 제품, 부스 번호, 기술, 일정, Korea Next 8, 출처 상충 검색..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search modal"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {hits.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              검색 결과가 없습니다. 다른 기업명·부스번호·기술 키워드를 입력해 보세요.
            </p>
          ) : (
            <ul className="space-y-1">
              {hits.map((h, idx) => (
                <li key={`${h.type}-${h.id}`}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      router.push(h.href);
                      onClose();
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition ${
                      idx === activeIndex
                        ? "bg-blue-500/15 dark:bg-[#162442]"
                        : "hover:bg-slate-100 dark:hover:bg-[#141F36]"
                    }`}
                  >
                    <span className="shrink-0">{iconFor(h.type)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {h.title}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {h.subtitle}
                      </p>
                    </div>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {h.type}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-1.5 text-[10px] font-mono text-slate-400 dark:border-[#1B2742]">
          <span>↑↓ 이동 · Enter 선택 · ESC 닫기</span>
          <span>{hits.length}건</span>
        </div>
      </div>
    </div>
  );
}
