"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { inquirySchema, type InquiryInput } from "@/lib/inquiry-schema";
import { createServiceClient } from "@/lib/supabase/server";
import { notifyNewInquiry } from "@/lib/email";
import { pricing } from "@/config/site";

export type SubmitResult =
  | { ok: true }
  | { ok: false; error: "validation" | "tooMany" | "server"; fields?: Record<string, string> };

const WINDOW_MIN = 15;
const MAX_PER_WINDOW = 3;

export async function submitInquiry(input: InquiryInput): Promise<SubmitResult> {
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { ok: false, error: "validation", fields };
  }
  const d = parsed.data;

  // Bots: filled honeypot or submitted implausibly fast → pretend success, store nothing.
  if (d.website || Date.now() - d.startedAt < 4000) return { ok: true };

  const today = new Date().toISOString().slice(0, 10);
  if (d.dateFrom && d.dateFrom < today) return { ok: false, error: "validation", fields: { dateFrom: "datePast" } };

  const db = createServiceClient();
  if (!db) {
    console.error("Inquiry not saved: Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).");
    return { ok: false, error: "server" };
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256").update(`${ip}:${process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(-12)}`).digest("hex").slice(0, 32);

  const since = new Date(Date.now() - WINDOW_MIN * 60_000).toISOString();
  const { count } = await db.from("inquiries").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  if ((count ?? 0) >= MAX_PER_WINDOW) return { ok: false, error: "tooMany" };

  const estimate = d.travelers === pricing.basedOnTravelers && d.package !== "custom"
    ? (d.package === "standard" ? pricing.standard : pricing.upgrade) * d.travelers
    : null;

  const { data, error } = await db
    .from("inquiries")
    .insert({
      full_name: d.fullName, email: d.email, phone_code: d.phoneCode || null, phone: d.phone || null,
      country: d.country || null, date_from: d.dateFrom || null, date_to: d.dateTo || null, dates_flexible: d.datesFlexible,
      travelers: d.travelers, package: d.package, estimated_total: estimate, hotel: d.hotel || null,
      dietary: d.dietary || null, accessibility: d.accessibility || null, requests: d.requests || null,
      contact_method: d.contactMethod, contact_language: d.contactLanguage || null, site_locale: d.locale,
      consent: d.consent, ip_hash: ipHash,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("Inquiry insert failed", error?.message);
    return { ok: false, error: "server" };
  }

  const notified = await notifyNewInquiry(d, data.id, estimate);
  if (notified) await db.from("inquiries").update({ email_notified: true }).eq("id", data.id);

  return { ok: true };
}
