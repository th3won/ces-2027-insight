import { NextResponse } from "next/server";
import { getOfficialSyncStatus } from "@/lib/ces-sync";

export async function GET() {
  return NextResponse.json(getOfficialSyncStatus());
}
