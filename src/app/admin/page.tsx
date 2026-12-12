import Link from "next/link";
import { requireAdmin, STATUSES, type Inquiry } from "@/lib/admin";
import { localeMeta, routing, type Locale } from "@/i18n/routing";
import { AdminShell, NoAccess, NotConfigured, statusStyle } from "@/components/admin/AdminShell";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inquiries" };

const PACKAGES = { standard: "Standard €380", upgrade: "With meals €465", custom: "Custom" } as const;

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const auth = await requireAdmin();
  if (!auth.configured) return <AdminShell><NotConfigured /></AdminShell>;
  if (!auth.isAdmin) return <AdminShell email={auth.user.email}><NoAccess /></AdminShell>;

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const status = typeof sp.status === "string" && (STATUSES as readonly string[]).includes(sp.status) ? sp.status : "";
  const pkg = typeof sp.package === "string" && sp.package in PACKAGES ? sp.package : "";
  const lang = typeof sp.lang === "string" && (routing.locales as readonly string[]).includes(sp.lang) ? sp.lang : "";

  let query = auth.supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(500);
  if (status) query = query.eq("status", status);
  if (pkg) query = query.eq("package", pkg);
  if (lang) query = query.or(`site_locale.eq.${lang},contact_language.eq.${lang}`);
  if (q) {
    const safe = q.replace(/[%,()]/g, " ");
    query = query.or(`full_name.ilike.%${safe}%,email.ilike.%${safe}%,phone.ilike.%${safe}%,hotel.ilike.%${safe}%,country.ilike.%${safe}%`);
  }
  const { data, error } = await query;
  const rows = (data ?? []) as Inquiry[];

  const { data: all } = await auth.supabase.from("inquiries").select("status");
  const counts = Object.fromEntries(STATUSES.map((s) => [s, (all ?? []).filter((r) => r.status === s).length]));
  const exportQs = new URLSearchParams(Object.entries({ q, status, package: pkg, lang }).filter(([, v]) => v)).toString();

  return (
    <AdminShell email={auth.user.email}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl">Inquiries</h1>
          <p className="mt-1 text-sm text-stone">{rows.length} shown</p>
        </div>
        <a href={`/admin/export${exportQs ? `?${exportQs}` : ""}`} className="btn btn-ghost min-h-10"><span>Export CSV</span></a>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {STATUSES.map((s) => (
          <Link key={s} href={status === s ? "/admin" : `/admin?status=${s}`} className={cn("border px-4 py-3 transition-opacity", statusStyle[s], status && status !== s && "opacity-50")}>
            <span className="block text-[0.65rem] tracking-[0.18em] uppercase">{s}</span>
            <span className="font-serif text-3xl">{counts[s]}</span>
          </Link>
        ))}
      </div>

      <form className="mt-6 grid gap-3 border border-sand bg-ivory p-4 sm:grid-cols-[1fr_auto_auto_auto_auto]" role="search">
        <input name="q" defaultValue={q} placeholder="Search name, email, phone, hotel, country…" className="field !py-2" aria-label="Search" />
        <select name="status" defaultValue={status} className="field !py-2" aria-label="Status"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
        <select name="package" defaultValue={pkg} className="field !py-2" aria-label="Package"><option value="">All packages</option>{Object.entries(PACKAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="lang" defaultValue={lang} className="field !py-2" aria-label="Language"><option value="">All languages</option>{routing.locales.map((l) => <option key={l} value={l}>{localeMeta[l].native}</option>)}</select>
        <button className="btn btn-primary min-h-10">Filter</button>
      </form>

      {error && <p className="mt-6 text-sm text-[#9b3b2a]">Could not load inquiries.</p>}

      <div className="mt-6 overflow-x-auto border border-sand bg-ivory">
        <table className="w-full min-w-[56rem] text-sm">
          <thead className="border-b border-sand text-start text-xs tracking-[0.12em] uppercase text-stone">
            <tr>{["Received", "Name", "Contact", "Dates", "Pax", "Package", "Language", "Status"].map((h) => <th key={h} className="px-4 py-3 text-start font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-sand/60 hover:bg-limestone/50">
                <td className="whitespace-nowrap px-4 py-3 text-stone">{new Date(r.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo" })}</td>
                <td className="px-4 py-3"><Link href={`/admin/inquiries/${r.id}`} className="font-medium underline-offset-4 hover:underline">{r.full_name}</Link>{r.country && <span className="ms-2 text-xs text-stone">{r.country}</span>}</td>
                <td className="px-4 py-3"><div className="break-all">{r.email}</div>{r.phone && <div className="text-xs text-stone">{r.phone_code} {r.phone}</div>}</td>
                <td className="whitespace-nowrap px-4 py-3">{r.date_from ?? "—"}{r.date_to ? ` → ${r.date_to}` : ""}{r.dates_flexible && <span className="ms-1 text-xs text-stone">(flex)</span>}</td>
                <td className="px-4 py-3">{r.travelers}</td>
                <td className="px-4 py-3">{PACKAGES[r.package]}</td>
                <td className="px-4 py-3">{localeMeta[(r.contact_language || r.site_locale) as Locale]?.flag} {(r.contact_language || r.site_locale).toUpperCase()}</td>
                <td className="px-4 py-3"><span className={cn("border px-2 py-0.5 text-xs", statusStyle[r.status])}>{r.status}</span></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-stone">No inquiries match.</td></tr>}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
