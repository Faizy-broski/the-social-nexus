import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/require-session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const CONTENT_TABLES = [
  "portfolio_items",
  "logo_images",
  "social_media_images",
  "services",
  "service_features",
  "faqs",
  "pricing_plans",
  "pricing_comparison_rows",
  "leads",
] as const;

const csvCell = (value: unknown) => {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Admin-only data export: ?type=leads gives a CSV, ?type=all a JSON backup of
 *  every content table (image paths included, so media can be re-fetched). */
export async function GET(request: Request) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const type = new URL(request.url).searchParams.get("type") ?? "leads";
  const supabase = getSupabaseAdmin();
  const stamp = new Date().toISOString().slice(0, 10);

  if (type === "all") {
    const backup: Record<string, unknown[]> = {};
    for (const table of CONTENT_TABLES) {
      const { data, error } = await supabase.from(table).select("*");
      if (error) return NextResponse.json({ error: `${table}: ${error.message}` }, { status: 500 });
      backup[table] = data ?? [];
    }
    return new NextResponse(JSON.stringify(backup, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="site-backup-${stamp}.json"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const { data, error } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const columns = ["id", "created_at", "source", "status", "name", "email", "phone", "company", "message", "payload"];
  const lines = [columns.join(","), ...(data ?? []).map((row) => columns.map((c) => csvCell((row as Record<string, unknown>)[c])).join(","))];
  return new NextResponse("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
