import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { executeGroundedRag, getRagChunkCount } from "@/lib/rag";
import { getServerLlmStatus } from "@/lib/security";

const RagRequestSchema = z.object({
  query: z.string().min(2, "질문을 2자 이상 입력해 주세요.").max(600, "질문은 600자 이하로 입력해 주세요."),
});

// Simple sliding-window in-memory rate limiter per IP
const requestLog = new Map<string, number[]>();

function checkRateLimit(key: string): boolean {
  const limit = Number(process.env.RAG_MAX_REQUESTS_PER_MINUTE ?? 30);
  const now = Date.now();
  const recent = (requestLog.get(key) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= limit) return false;
  recent.push(now);
  requestLog.set(key, recent);
  return true;
}

export async function GET() {
  return NextResponse.json({
    status: "ok",
    chunkCount: getRagChunkCount(),
    llm: getServerLlmStatus(),
  });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = RagRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "잘못된 요청 형식입니다." },
        { status: 400 }
      );
    }

    const result = await executeGroundedRag(parsed.data.query);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "RAG 분석 처리 중 오류가 발생했습니다." }, { status: 500 });
  }
}
