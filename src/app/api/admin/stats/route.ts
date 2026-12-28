import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-guard";
import { getAdminStats } from "@/lib/admin/db-helpers";

export async function GET() {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { stats, dbError } = await getAdminStats();
  if (dbError || !stats) {
    return NextResponse.json(
      { error: dbError ?? "Unable to load stats." },
      { status: 503 }
    );
  }

  return NextResponse.json(stats);
}
