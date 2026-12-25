import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  AGENT_REGISTRY,
  getAgentExecutionHistory,
  runAgent,
  type AgentRoleName,
} from "@/lib/agents/orchestrator";

const AgentInvokeSchema = z.object({
  role: z.enum([
    "DocumentExtractionAgent",
    "DataValidationAgent",
    "TechnologyClassificationAgent",
    "CompanyResearchAgent",
    "InnovationAnalysisAgent",
    "BusinessOpportunityAgent",
    "ArchitectureAdvisoryAgent",
    "ReportGenerationAgent",
    "Orchestrator",
  ]),
  params: z.record(z.string().optional()).optional(),
});

export async function GET() {
  return NextResponse.json({
    registry: AGENT_REGISTRY,
    history: getAgentExecutionHistory(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = AgentInvokeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "유효하지 않은 에이전트 실행 요청입니다." }, { status: 400 });
    }

    const res = await runAgent(parsed.data.role as AgentRoleName, parsed.data.params ?? {});
    return NextResponse.json({
      record: res.record,
      data: res.data,
      history: getAgentExecutionHistory(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "에이전트 실행 실패" },
      { status: 500 }
    );
  }
}
