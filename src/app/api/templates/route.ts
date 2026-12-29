import { NextResponse } from "next/server";
import { getPublicTemplates } from "@/lib/public-templates";

/**
 * Public read-only endpoint returning only active templates from Supabase Postgres.
 */
export async function GET() {
  const templates = await getPublicTemplates();
  return NextResponse.json({ templates });
}
