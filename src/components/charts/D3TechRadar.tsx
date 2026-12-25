"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { Technology, TechnologyAssessment } from "@/types/schema";

export interface RadarEntry {
  tech: Technology;
  assessment: TechnologyAssessment;
}

const DOMAINS = [
  "AI & Computing",
  "Cloud & Data",
  "Robotics & Physical AI",
  "Cybersecurity",
  "Mobility",
  "Digital Health",
  "XR & Spatial Computing",
  "Energy & Sustainability",
  "Quantum & Frontier Technology",
] as const;

const DOMAIN_COLORS: Record<string, string> = {
  "AI & Computing": "#3B82F6",
  "Cloud & Data": "#6366F1",
  "Robotics & Physical AI": "#06B6D4",
  Cybersecurity: "#EF4444",
  Mobility: "#10B981",
  "Digital Health": "#EC4899",
  "XR & Spatial Computing": "#8B5CF6",
  "Energy & Sustainability": "#F59E0B",
  "Quantum & Frontier Technology": "#14B8A6",
};

const RING_RADII: Record<TechnologyAssessment["ring"], [number, number]> = {
  Adopt: [28, 86],
  Trial: [104, 148],
  Assess: [164, 206],
  Hold: [224, 265],
};

export function D3TechRadar({
  entries,
  selectedId,
  onSelect,
}: {
  entries: RadarEntry[];
  selectedId: string | null;
  onSelect: (entry: RadarEntry) => void;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const width = 760;
    const height = 680;
    const cx = width / 2;
    const cy = height / 2;
    const maxR = 275;

    const root = svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${cx},${cy})`);

    // Concentric rings
    const rings: Array<{ name: TechnologyAssessment["ring"]; r: number; fill: string }> = [
      { name: "Hold", r: 275, fill: "rgba(30, 44, 74, 0.14)" },
      { name: "Assess", r: 215, fill: "rgba(30, 44, 74, 0.22)" },
      { name: "Trial", r: 155, fill: "rgba(37, 99, 235, 0.12)" },
      { name: "Adopt", r: 95, fill: "rgba(6, 182, 212, 0.14)" },
    ];

    rings.forEach((ring) => {
      root
        .append("circle")
        .attr("r", ring.r)
        .attr("fill", ring.fill)
        .attr("stroke", "rgba(148, 163, 184, 0.28)")
        .attr("stroke-width", 1);

      root
        .append("text")
        .attr("y", -ring.r + 14)
        .attr("text-anchor", "middle")
        .attr("fill", "#94A3B8")
        .attr("font-size", "10px")
        .attr("font-family", "JetBrains Mono, monospace")
        .attr("font-weight", "600")
        .text(ring.name.toUpperCase());
    });

    // 9 sector spokes & labels
    const sliceAngle = (2 * Math.PI) / DOMAINS.length;
    DOMAINS.forEach((domain, i) => {
      const angle = i * sliceAngle - Math.PI / 2;
      root
        .append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", Math.cos(angle) * maxR)
        .attr("y2", Math.sin(angle) * maxR)
        .attr("stroke", "rgba(148, 163, 184, 0.18)")
        .attr("stroke-dasharray", "3,3");

      const midAngle = angle + sliceAngle / 2;
      const lx = Math.cos(midAngle) * (maxR + 18);
      const ly = Math.sin(midAngle) * (maxR + 18);

      root
        .append("text")
        .attr("x", lx)
        .attr("y", ly)
        .attr("text-anchor", lx > 15 ? "start" : lx < -15 ? "end" : "middle")
        .attr("dominant-baseline", "middle")
        .attr("fill", DOMAIN_COLORS[domain])
        .attr("font-size", "9.5px")
        .attr("font-weight", "600")
        .text(domain.split(" & ")[0]);
    });

    // Deterministic blip placement inside sector + ring (no sector bleed)
    const sectorRingTotal = new Map<string, number>();
    entries.forEach((entry) => {
      const domainIdx = Math.max(0, DOMAINS.indexOf(entry.tech.radarDomain as (typeof DOMAINS)[number]));
      const key = `${domainIdx}-${entry.assessment.ring}`;
      sectorRingTotal.set(key, (sectorRingTotal.get(key) ?? 0) + 1);
    });

    const sectorRingCount = new Map<string, number>();

    const blips = entries.map((entry, idx) => {
      const domainIdx = Math.max(0, DOMAINS.indexOf(entry.tech.radarDomain as (typeof DOMAINS)[number]));
      const key = `${domainIdx}-${entry.assessment.ring}`;
      const slot = sectorRingCount.get(key) ?? 0;
      const total = sectorRingTotal.get(key) ?? 1;
      sectorRingCount.set(key, slot + 1);

      const [rMin, rMax] = RING_RADII[entry.assessment.ring];
      const angleStart = domainIdx * sliceAngle - Math.PI / 2 + 0.08;
      const angleSpan = sliceAngle - 0.16;
      const angle = angleStart + ((slot + 0.5) / Math.max(1, total)) * angleSpan;
      const radius = rMin + (((idx * 37) % 100) / 100) * (rMax - rMin);

      return {
        entry,
        idx: idx + 1,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        color: DOMAIN_COLORS[entry.tech.radarDomain] ?? "#3B82F6",
      };
    });

    const blipGroups = root
      .selectAll("g.blip")
      .data(blips)
      .enter()
      .append("g")
      .attr("class", "blip")
      .attr("transform", (d) => `translate(${d.x},${d.y})`)
      .attr("role", "button")
      .attr("tabindex", "0")
      .attr("aria-label", (d) => `${d.entry.tech.nameKo} (${d.entry.assessment.ring} · ${d.entry.tech.radarDomain})`)
      .style("cursor", "pointer")
      .on("click", (_, d) => onSelect(d.entry))
      .on("keydown", (event: KeyboardEvent, d) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(d.entry);
        }
      });

    blipGroups
      .append("circle")
      .attr("r", (d) => (d.entry.tech.id === selectedId ? 13 : 10))
      .attr("fill", (d) => d.color)
      .attr("fill-opacity", (d) => (d.entry.tech.id === selectedId ? 1 : 0.85))
      .attr("stroke", (d) => (d.entry.tech.id === selectedId ? "#FFFFFF" : "#060913"))
      .attr("stroke-width", (d) => (d.entry.tech.id === selectedId ? 2.5 : 1.5));

    blipGroups
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("fill", "#FFFFFF")
      .attr("font-size", "9px")
      .attr("font-family", "JetBrains Mono, monospace")
      .attr("font-weight", "700")
      .text((d) => d.idx);

    blipGroups
      .append("title")
      .text(
        (d) =>
          `#${d.idx} ${d.entry.tech.nameKo} (${d.entry.assessment.ring} · ${d.entry.tech.radarDomain})\n성숙도 ${d.entry.assessment.maturityScore} / 영향도 ${d.entry.assessment.enterpriseImpactScore}`
      );
  }, [entries, selectedId, onSelect]);

  return (
    <div className="w-full overflow-x-auto">
      <svg
        ref={svgRef}
        data-testid="d3-tech-radar-svg"
        className="mx-auto h-auto w-full max-w-[660px] select-none"
        role="img"
        aria-label="CES 2027 Interactive Technology Radar"
      />
    </div>
  );
}
