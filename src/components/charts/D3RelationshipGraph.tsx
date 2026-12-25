"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import * as d3 from "d3";
import { cesDataset } from "@/lib/data";

interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  group: "angle" | "company";
  color: string;
}

interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
}

const ANGLE_COLORS: Record<string, string> = {
  "AI Infrastructure": "#3B82F6",
  Cybersecurity: "#EF4444",
  "AI Agent": "#A855F7",
  "Physical AI": "#06B6D4",
  "Vertical AI": "#F59E0B",
};

export function D3RelationshipGraph() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const width = 760;
    const height = 340;

    const angles = Object.keys(ANGLE_COLORS);
    const keyCompanyIds = [
      "cmp-nvidia",
      "cmp-rumien",
      "cmp-aibiz",
      "cmp-anam145",
      "cmp-unionbio",
      "cmp-alpacax",
      "cmp-autocrypt",
      "cmp-qualcomm",
      "cmp-lenovo",
      "cmp-siemens",
      "cmp-wizcore",
      "cmp-modigence",
      "cmp-galbot",
      "cmp-agility",
      "cmp-276holdings",
    ];

    const companies = cesDataset.companies.filter((c) => keyCompanyIds.includes(c.id));

    const nodes: GraphNode[] = [
      ...angles.map((a) => ({
        id: `angle-${a}`,
        label: a,
        group: "angle" as const,
        color: ANGLE_COLORS[a],
      })),
      ...companies.map((c) => ({
        id: c.id,
        label: c.nameKo,
        group: "company" as const,
        color: "#64748B",
      })),
    ];

    const links: GraphLink[] = [];
    for (const c of companies) {
      for (const ang of c.enterpriseAngles) {
        if (ANGLE_COLORS[ang]) {
          links.push({ source: c.id, target: `angle-${ang}` });
        }
      }
    }

    const sim = d3
      .forceSimulation(nodes)
      .force(
        "link",
        d3
          .forceLink<GraphNode, GraphLink>(links)
          .id((d) => d.id)
          .distance(76)
      )
      .force("charge", d3.forceManyBody().strength(-190))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius(26))
      .stop();

    for (let i = 0; i < 120; i++) sim.tick();

    // Clamp node coordinates in-place BEFORE drawing edges so every line anchors to node centers
    for (const n of nodes) {
      n.x = Math.max(48, Math.min(width - 48, n.x ?? width / 2));
      n.y = Math.max(28, Math.min(height - 28, n.y ?? height / 2));
    }

    const root = svg.attr("viewBox", `0 0 ${width} ${height}`).append("g");

    root
      .selectAll("line")
      .data(links)
      .enter()
      .append("line")
      .attr("x1", (d) => (d.source as GraphNode).x ?? 0)
      .attr("y1", (d) => (d.source as GraphNode).y ?? 0)
      .attr("x2", (d) => (d.target as GraphNode).x ?? 0)
      .attr("y2", (d) => (d.target as GraphNode).y ?? 0)
      .attr("stroke", "rgba(148, 163, 184, 0.32)")
      .attr("stroke-width", 1.2);

    const nodeG = root
      .selectAll("g.node")
      .data(nodes)
      .enter()
      .append("g")
      .attr("transform", (d) => `translate(${d.x ?? width / 2},${d.y ?? height / 2})`)
      .style("cursor", (d) => (d.group === "company" ? "pointer" : "default"))
      .on("click", (_, d) => {
        if (d.group === "company") {
          router.push(`/companies?q=${encodeURIComponent(d.label)}`);
        }
      });

    nodeG
      .append("circle")
      .attr("r", (d) => (d.group === "angle" ? 16 : 9))
      .attr("fill", (d) => d.color)
      .attr("fill-opacity", (d) => (d.group === "angle" ? 0.92 : 0.85))
      .attr("stroke", "var(--bg-surface)")
      .attr("stroke-width", 1.5);

    nodeG
      .append("text")
      .attr("dy", (d) => (d.group === "angle" ? -20 : 18))
      .attr("text-anchor", "middle")
      .attr("fill", (d) => (d.group === "angle" ? "var(--text-primary)" : "var(--text-secondary)"))
      .attr("font-size", (d) => (d.group === "angle" ? "10.5px" : "9.5px"))
      .attr("font-weight", (d) => (d.group === "angle" ? "700" : "500"))
      .text((d) => d.label);

    nodeG
      .append("title")
      .text((d) =>
        d.group === "company" ? `${d.label} (클릭하여 기업 탐색)` : `Enterprise Angle: ${d.label}`
      );
  }, [router]);

  return (
    <div className="w-full overflow-x-auto">
      <svg
        ref={svgRef}
        className="mx-auto h-auto w-full max-w-[760px]"
        role="img"
        aria-label="Enterprise AI Company-to-Domain Relationship Graph"
      />
    </div>
  );
}
