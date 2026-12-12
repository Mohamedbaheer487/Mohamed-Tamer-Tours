import "server-only";
import type { InquiryData } from "./inquiry-schema";
import { localeMeta } from "@/i18n/routing";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Sends the new-inquiry notification through Resend's HTTP API.
 * Returns false (without throwing) when not configured or on failure, so the
 * inquiry is still saved and the visitor still gets a confirmation.
 */
export async function notifyNewInquiry(d: InquiryData, id: string, estimate: number | null) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return false;
  const from = process.env.INQUIRY_FROM_EMAIL || "Mohamed Tamer Website <onboarding@resend.dev>";
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const rows: [string, string][] = [
    ["Name", d.fullName],
    ["Email", d.email],
    ["Phone / WhatsApp", d.phone ? `${d.phoneCode} ${d.phone}` : "—"],
    ["Country", d.country || "—"],
    ["Dates", d.datesFlexible && !d.dateFrom ? "Flexible" : `${d.dateFrom || "?"} → ${d.dateTo || "?"}${d.datesFlexible ? " (flexible)" : ""}`],
    ["Travelers", String(d.travelers)],
    ["Package", d.package + (estimate ? ` (est. €${estimate})` : "")],
    ["Hotel / pickup", d.hotel || "—"],
    ["Dietary", d.dietary || "—"],
    ["Accessibility", d.accessibility || "—"],
    ["Requests", d.requests || "—"],
    ["Contact by", d.contactMethod],
    ["Preferred language", d.contactLanguage || "—"],
    ["Site language", `${localeMeta[d.locale].native} (${d.locale})`],
  ];
  const html = `<div style="font-family:Georgia,serif;color:#1e1c1a;max-width:600px">
    <h2 style="font-weight:normal">New inquiry — ${esc(d.fullName)}</h2>
    <table style="border-collapse:collapse;width:100%;font-family:Arial,sans-serif;font-size:14px">
    ${rows.map(([k, v]) => `<tr><td style="padding:8px;border-bottom:1px solid #ece4d4;color:#6b645a;width:160px;vertical-align:top">${k}</td><td style="padding:8px;border-bottom:1px solid #ece4d4;white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}
    </table>
    ${site ? `<p style="font-family:Arial,sans-serif;font-size:14px"><a href="${site}/admin/inquiries/${id}">Open in the dashboard →</a></p>` : ""}
  </div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: d.email, subject: `New inquiry: ${d.fullName} · ${d.package} · ${d.travelers} pax`, html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Resend error", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (e) {
    console.error("Resend request failed", e);
    return false;
  }
}
