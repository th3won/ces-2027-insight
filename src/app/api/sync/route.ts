import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getOfficialSyncStatus, runOfficialSyncDiff } from "@/lib/ces-sync";

const SyncDiffRequestSchema = z.object({
  liveProbe: z.boolean().optional(),
});

export async function GET() {
  return NextResponse.json(getOfficialSyncStatus());
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json().catch(() => ({}));
    const parsed = SyncDiffRequestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "유효하지 않은 동기화 점검 요청입니다." },
        { status: 400 }
      );
    }

    const report = await runOfficialSyncDiff({
      liveProbe: parsed.data.liveProbe ?? false,
    });
    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "공식 CES 변경점 Diff 점검 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
