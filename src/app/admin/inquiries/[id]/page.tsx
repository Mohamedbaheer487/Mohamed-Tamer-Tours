import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin, STATUSES, type Inquiry } from "@/lib/admin";
import { localeMeta, type Locale } from "@/i18n/routing";
import { addNote, updateStatus } from "@/app/admin/actions";
import { AdminShell, NoAccess, NotConfigured, statusStyle } from "@/components/admin/AdminShell";
import { whatsappUrl } from "@/config/site";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inquiry" };

/** Opens Google Translate in a new tab; the customer's original text is never changed. */
const translateUrl = (text: string) => `https://translate.google.com/?sl=auto&tl=en&op=translate&text=${encodeURIComponent(text)}`;

export default async function InquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  const { id } = await params;
  const auth = await requireAdmin();
  if (!auth.configured) return <AdminShell><NotConfigured /></AdminShell>;
  if (!auth.isAdmin) return <AdminShell email={auth.user.email}><NoAccess /></AdminShell>;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data } = await auth.supabase.from("inquiries").select("*").eq("id", id).single();
  if (!data) notFound();
  const r = data as Inquiry;
  const { data: notes } = await auth.supabase.from("inquiry_notes").select("id, body, created_at").eq("inquiry_id", id).order("created_at");
  const lang = (r.contact_language || r.site_locale) as Locale;
  const freeText = [r.requests, r.dietary, r.accessibility, r.hotel].filter(Boolean).join("\n\n");
  const phone = r.phone ? `${r.phone_code ?? ""}${r.phone}`.replace(/[^\d]/g, "") : "";
  const fmt = (d: string) => new Date(d).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo" });

  const field = (label: string, value: React.ReactNode) => (
    <div className="grid grid-cols-[10rem_1fr] gap-4 border-b border-sand/60 py-3 text-sm"><dt className="text-stone">{label}</dt><dd className="whitespace-pre-wrap break-words">{value || "—"}</dd></div>
  );

  return (
    <AdminShell email={auth.user.email}>
      <Link href="/admin" className="text-xs tracking-[0.18em] uppercase text-stone hover:text-ink">← All inquiries</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl">{r.full_name}</h1>
          <p className="mt-1 text-sm text-stone">Received {fmt(r.created_at)} (Cairo) · {localeMeta[lang]?.flag} prefers {localeMeta[lang]?.native ?? lang} · submitted in {r.site_locale.toUpperCase()}</p>
        </div>
        <span className={cn("border px-3 py-1 text-sm", statusStyle[r.status])}>{r.status}</span>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <section className="border border-sand bg-ivory p-6 lg:col-span-2">
          <h2 className="font-serif text-2xl">Inquiry</h2>
          <dl className="mt-4">
            {field("Email", <a className="underline" href={`mailto:${r.email}`}>{r.email}</a>)}
            {field("WhatsApp / phone", phone ? <a className="underline" href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer">{r.phone_code} {r.phone}</a> : null)}
            {field("Country", r.country)}
            {field("Preferred contact", r.contact_method)}
            {field("Dates", `${r.date_from ?? "?"}${r.date_to ? ` → ${r.date_to}` : ""}${r.dates_flexible ? " (flexible)" : ""}`)}
            {field("Travelers", r.travelers)}
            {field("Package", `${r.package}${r.estimated_total ? ` · estimate €${r.estimated_total}` : ""}`)}
            {field("Hotel / pickup", r.hotel)}
            {field("Dietary", r.dietary)}
            {field("Accessibility", r.accessibility)}
            {field("Special requests (original)", r.requests)}
            {field("Email notification", r.email_notified ? "Sent" : "Not sent")}
          </dl>
          {freeText && lang !== "en" && (
            <a href={translateUrl(freeText)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-6 min-h-10"><span>Translate to English (opens Google Translate)</span></a>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <a className="btn btn-primary min-h-10" href={`mailto:${r.email}?subject=${encodeURIComponent("Your private journey in Egypt")}`}>Reply by email</a>
            {phone && <a className="btn btn-gold min-h-10" href={whatsappUrl().replace(/wa\.me\/\d+/, `wa.me/${phone}`)} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>}
          </div>
        </section>

        <aside className="space-y-8">
          <section className="border border-sand bg-ivory p-6">
            <h2 className="font-serif text-2xl">Status</h2>
            <form action={updateStatus} className="mt-4 grid gap-2">
              <input type="hidden" name="id" value={r.id} />
              {STATUSES.map((s) => (
                <button key={s} name="status" value={s} className={cn("border px-3 py-2 text-start text-sm capitalize transition-opacity", statusStyle[s], r.status !== s && "opacity-60 hover:opacity-100")} aria-pressed={r.status === s}>
                  {r.status === s ? "● " : ""}{s}
                </button>
              ))}
            </form>
          </section>
          <section className="border border-sand bg-ivory p-6">
            <h2 className="font-serif text-2xl">Private notes</h2>
            <ul className="mt-4 space-y-3">
              {(notes ?? []).map((n) => (<li key={n.id} className="border-s-2 border-gold ps-3 text-sm"><p className="whitespace-pre-wrap">{n.body}</p><p className="mt-1 text-xs text-stone">{fmt(n.created_at)}</p></li>))}
              {(notes ?? []).length === 0 && <li className="text-sm text-stone">No notes yet.</li>}
            </ul>
            <form action={addNote} className="mt-4">
              <input type="hidden" name="id" value={r.id} />
              <label htmlFor="note" className="sr-only">New note</label>
              <textarea id="note" name="body" rows={3} required maxLength={5000} placeholder="Add a private note…" className="field resize-y" />
              <button className="btn btn-primary mt-3 min-h-10 w-full">Save note</button>
            </form>
          </section>
        </aside>
      </div>
    </AdminShell>
  );
}
