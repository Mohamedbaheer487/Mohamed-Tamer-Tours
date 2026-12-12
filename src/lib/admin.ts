import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const STATUSES = ["new", "contacted", "pending", "confirmed", "completed"] as const;
export type Status = (typeof STATUSES)[number];

export interface Inquiry {
  id: string; created_at: string; updated_at: string; status: Status;
  full_name: string; email: string; phone_code: string | null; phone: string | null; country: string | null;
  date_from: string | null; date_to: string | null; dates_flexible: boolean; travelers: number;
  package: "standard" | "upgrade" | "custom"; estimated_total: number | null;
  hotel: string | null; dietary: string | null; accessibility: string | null; requests: string | null;
  contact_method: "whatsapp" | "email"; contact_language: string | null; site_locale: string; email_notified: boolean;
}

/** Returns an authenticated admin Supabase client, or redirects to the login page. */
export async function requireAdmin() {
  if (!isSupabaseConfigured) return { configured: false as const };
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return { configured: true as const, supabase, user, isAdmin: Boolean(isAdmin) };
}
