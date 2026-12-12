import { NextResponse, type NextRequest } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { STATUSES } from "@/lib/admin";

const COLUMNS = ["created_at", "status", "full_name", "email", "phone_code", "phone", "country", "date_from", "date_to", "dates_flexible", "travelers", "package", "estimated_total", "hotel", "dietary", "accessibility", "requests", "contact_method", "contact_language", "site_locale"] as const;

/** CSV export for signed-in admins (RLS still applies). */
export async function GET(req: NextRequest) {
  if (!isSupabaseConfigured) return new NextResponse("Not configured", { status: 503 });
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return new NextResponse("Forbidden", { status: 403 });

  const sp = req.nextUrl.searchParams;
  let query = supabase.from("inquiries").select(COLUMNS.join(",")).order("created_at", { ascending: false });
  const status = sp.get("status");
  if (status && (STATUSES as readonly string[]).includes(status)) query = query.eq("status", status);
  const pkg = sp.get("package");
  if (pkg && ["standard", "upgrade", "custom"].includes(pkg)) query = query.eq("package", pkg);
  const { data, error } = await query;
  if (error) return new NextResponse("Error", { status: 500 });

  // Quote every cell; neutralise spreadsheet formula injection.
  const cell = (v: unknown) => { let s = v == null ? "" : String(v); if (/^[=+\-@]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
  const csv = "﻿" + [COLUMNS.join(","), ...(data as unknown as Record<string, unknown>[]).map((r) => COLUMNS.map((c) => cell(r[c])).join(","))].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
