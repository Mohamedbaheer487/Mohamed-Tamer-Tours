"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { inquirySchema, type InquiryInput } from "@/lib/inquiry-schema";
import { createPublicClient } from "@/lib/supabase/server";
import { notifyNewInquiry } from "@/lib/email";
import { pricing } from "@/config/site";

export type SubmitResult =
  | { ok: true }
  | { ok: false; error: "validation" | "tooMany" | "server"; fields?: Record<string, string> };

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

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.IP_HASH_SALT ?? "mt-inquiries";
  const ipHash = createHash("sha256").update(`${ip}:${salt}`).digest("hex").slice(0, 32);

  const estimate = d.travelers === pricing.basedOnTravelers && d.package !== "custom"
    ? (d.package === "standard" ? pricing.standard : pricing.upgrade) * d.travelers
    : null;

  // Saved through a database function that validates and rate-limits; the public
  // key cannot read or change any stored inquiry (row-level security).
  const db = createPublicClient();
  const { data: id, error } = await db.rpc("submit_inquiry", {
    p: {
      full_name: d.fullName, email: d.email, phone_code: d.phoneCode, phone: d.phone, country: d.country,
      date_from: d.dateFrom, date_to: d.dateTo, dates_flexible: d.datesFlexible, travelers: d.travelers,
      package: d.package, estimated_total: estimate, hotel: d.hotel, dietary: d.dietary,
      accessibility: d.accessibility, requests: d.requests, contact_method: d.contactMethod,
      contact_language: d.contactLanguage, site_locale: d.locale, consent: d.consent, ip_hash: ipHash,
    },
  });

  if (error || !id) {
    if (error?.message?.includes("rate_limited")) return { ok: false, error: "tooMany" };
    console.error("Inquiry insert failed", error?.message);
    return { ok: false, error: "server" };
  }

  const notified = await notifyNewInquiry(d, id as string, estimate);
  if (notified) await db.rpc("mark_inquiry_notified", { p_id: id });

  return { ok: true };
}
