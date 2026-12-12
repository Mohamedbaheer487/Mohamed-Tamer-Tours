"use client";

import { useMemo, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pricing, whatsappUrl, type PackageId } from "@/config/site";
import { countries, dialCodes } from "@/content/countries";
import { routing, localeMeta, type Locale } from "@/i18n/routing";
import { inquirySchema, type InquiryInput } from "@/lib/inquiry-schema";
import { submitInquiry } from "@/app/[locale]/plan/actions";
import { Link } from "@/i18n/navigation";
import { formatEuro, cn } from "@/lib/utils";

type Form = Omit<InquiryInput, "consent" | "locale" | "startedAt" | "website"> & { consent: boolean };
const STEP_FIELDS: (keyof Form)[][] = [
  ["package", "dateFrom", "dateTo", "datesFlexible", "travelers"],
  ["fullName", "email", "phoneCode", "phone", "country", "contactMethod", "contactLanguage"],
  ["hotel", "dietary", "accessibility", "requests"],
  ["consent"],
];

/** Four-step inquiry wizard with a journey-brief review before sending. */
export function InquiryWizard({ initialPackage, initialTravelers }: { initialPackage?: PackageId; initialTravelers?: number }) {
  const t = useTranslations("plan");
  const tp = useTranslations("packages");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  const [startedAt] = useState(() => Date.now());
  const [honeypot, setHoneypot] = useState("");
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const regionNames = useMemo(() => new Intl.DisplayNames([locale], { type: "region" }), [locale]);
  const sortedCountries = useMemo(() => [...countries].sort((a, b) => regionNames.of(a[0])!.localeCompare(regionNames.of(b[0])!, locale)), [regionNames, locale]);

  const [f, setF] = useState<Form>({
    package: initialPackage ?? "standard",
    dateFrom: "", dateTo: "", datesFlexible: false,
    travelers: initialTravelers ?? 2,
    fullName: "", email: "", phoneCode: "+44", phone: "", country: "",
    hotel: "", dietary: "", accessibility: "", requests: "",
    contactMethod: "whatsapp", contactLanguage: locale, consent: false,
  });
  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setF((p) => ({ ...p, [k]: v })); setErrors((e) => { const n = { ...e }; delete n[k as string]; return n; }); };

  const travelers = Number(f.travelers) || 0;
  const estimate = travelers === pricing.basedOnTravelers && f.package !== "custom"
    ? (f.package === "standard" ? pricing.standard : pricing.upgrade) * travelers : null;
  const pkgLabel = (p: PackageId) => (p === "custom" ? t("fields.packageCustom") : tp(`${p}.name`));
  const datesLabel = f.dateFrom ? `${f.dateFrom}${f.dateTo ? ` → ${f.dateTo}` : ""}${f.datesFlexible ? ` (${t("flexible")})` : ""}` : t("flexible");

  function validate(upTo: number) {
    const res = inquirySchema.safeParse({ ...f, consent: f.consent ? true : undefined, locale, startedAt, website: "" });
    const fields = new Set(STEP_FIELDS.slice(0, upTo + 1).flat());
    const errs: Record<string, string> = {};
    if (!res.success) for (const i of res.error.issues) { const k = String(i.path[0]); if (fields.has(k as keyof Form)) errs[k] ??= i.message === "Required" || i.code === "invalid_type" || i.code === "too_small" ? (k === "travelers" ? "travelers" : k === "consent" ? "consent" : "required") : i.message; }
    // Cross-field rules run per step (the schema's superRefine only runs once every field is valid).
    if (fields.has("dateFrom")) {
      if (!f.datesFlexible && !f.dateFrom) errs.dateFrom = "dates";
      else if (f.dateFrom && f.dateFrom < today) errs.dateFrom = "datePast";
      if (f.dateFrom && f.dateTo && f.dateTo < f.dateFrom) errs.dateTo = "dateOrder";
    }
    if (fields.has("phone") && f.contactMethod === "whatsapp" && !f.phone) errs.phone ??= "phone";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function next() { if (validate(step)) { setStep((s) => s + 1); window.scrollTo({ top: (document.getElementById("wizard")?.offsetTop ?? 0) - 90, behavior: "smooth" }); } }
  function back() { setStep((s) => Math.max(0, s - 1)); }

  function submit() {
    if (!validate(3)) return;
    setFormError(null);
    startTransition(async () => {
      const r = await submitInquiry({ ...f, consent: true, locale, startedAt, website: honeypot });
      if (r.ok) { setSent(true); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      if (r.error === "validation" && r.fields) {
        setErrors(r.fields);
        const firstStep = STEP_FIELDS.findIndex((s) => s.some((k) => r.fields![k as string]));
        if (firstStep >= 0) setStep(firstStep);
      }
      setFormError(r.error === "tooMany" ? t("errors.tooMany") : r.error === "server" ? t("errors.server") : null);
    });
  }

  const err = (k: string) => errors[k] ? <p id={`${k}-err`} role="alert" className="mt-2 text-xs text-[#9b3b2a]">{t(`errors.${errors[k]}` as "errors.required")}</p> : null;
  const aria = (k: string) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-err` : undefined });

  if (sent) {
    const brief = t("whatsappBrief", { name: f.fullName, package: pkgLabel(f.package), dates: datesLabel, travelers });
    return (
      <div className="card p-8 text-center md:p-14 fade-up" role="status">
        <span className="mx-auto block h-3 w-3 rotate-45 bg-gold" aria-hidden />
        <h2 className="h-section mt-6">{t("successTitle", { name: f.fullName.split(" ")[0] })}</h2>
        <p className="lead mx-auto mt-4 max-w-lg">{t("successBody")}</p>
        <p className="mt-10 text-sm text-stone">{t("successWhatsappNote")}</p>
        <a href={whatsappUrl(brief)} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4">{t("successWhatsapp")}</a>
      </div>
    );
  }

  const input = "field";
  return (
    <div id="wizard" className="card p-6 sm:p-10">
      {/* Progress */}
      <div className="mb-10">
        <p className="text-xs text-stone">{t("stepOf", { current: step + 1, total: 4 })}</p>
        <ol className="mt-3 grid grid-cols-4 gap-2">
          {(t.raw("steps") as string[]).map((s, i) => (
            <li key={s} className="min-w-0">
              <span className={cn("block h-0.5 transition-colors duration-700", i <= step ? "bg-gold" : "bg-sand")} />
              <span className={cn("mt-2 block truncate text-[0.65rem] tracking-[0.14em] uppercase [html[lang=ar]_&]:tracking-normal [html[lang=ar]_&]:text-xs", i === step ? "text-ink" : "hidden text-stone sm:block")}>{s}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Honeypot (hidden from people and assistive tech) */}
      <div aria-hidden className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></label>
      </div>

      {step === 0 && (
        <div className="space-y-8 fade-up">
          <fieldset>
            <legend className="label">{t("fields.package")}</legend>
            <div className="mt-4 grid gap-3">
              {(["standard", "upgrade", "custom"] as const).map((p) => (
                <label key={p} className={cn("flex cursor-pointer items-center justify-between gap-4 border p-4 transition-colors", f.package === p ? "border-obsidian bg-limestone/50" : "border-sand hover:border-sandstone")}>
                  <span className="flex items-center gap-3">
                    <input type="radio" name="package" value={p} checked={f.package === p} onChange={() => set("package", p)} className="accent-[#85583a]" />
                    <span>{pkgLabel(p)}</span>
                  </span>
                  {p !== "custom" && <span className="font-serif text-xl whitespace-nowrap">{formatEuro(p === "standard" ? pricing.standard : pricing.upgrade, locale)} <span className="text-xs text-stone">{tc("perPerson")}</span></span>}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="label">{t("fields.dates")}</legend>
            <div className="mt-2 grid gap-6 sm:grid-cols-2">
              <div><label htmlFor="dateFrom" className="text-xs text-stone">{t("fields.dateFrom")}</label><input id="dateFrom" type="date" min={today} value={f.dateFrom} onChange={(e) => set("dateFrom", e.target.value)} className={input} {...aria("dateFrom")} />{err("dateFrom")}</div>
              <div><label htmlFor="dateTo" className="text-xs text-stone">{t("fields.dateTo")}</label><input id="dateTo" type="date" min={f.dateFrom || today} value={f.dateTo} onChange={(e) => set("dateTo", e.target.value)} className={input} {...aria("dateTo")} />{err("dateTo")}</div>
            </div>
            <label className="mt-4 flex items-center gap-3 text-sm"><input type="checkbox" checked={f.datesFlexible} onChange={(e) => set("datesFlexible", e.target.checked)} className="accent-[#85583a]" />{t("fields.datesFlexible")}</label>
          </fieldset>
          <div className="max-w-xs">
            <label htmlFor="travelers" className="label">{t("fields.travelers")}</label>
            <input id="travelers" type="number" inputMode="numeric" min={1} max={30} value={f.travelers as number} onChange={(e) => set("travelers", Number(e.target.value))} className={input} {...aria("travelers")} />
            {err("travelers")}
          </div>
          <p className="border-s-2 border-gold ps-4 text-sm text-stone" aria-live="polite">
            {estimate ? <>{t("summaryEstimate")}: <strong className="font-serif text-lg text-ink">{formatEuro(estimate, locale)}</strong> · {tc("basedOnTwo")}</> : tp("calcCustom", { count: travelers || 1 })}
          </p>
        </div>
      )}

      {step === 1 && (
        <div className="grid gap-8 sm:grid-cols-2 fade-up">
          <div className="sm:col-span-2"><label htmlFor="fullName" className="label">{t("fields.name")} *</label><input id="fullName" autoComplete="name" value={f.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder={t("placeholders.name")} className={input} {...aria("fullName")} />{err("fullName")}</div>
          <div className="sm:col-span-2"><label htmlFor="email" className="label">{t("fields.email")} *</label><input id="email" type="email" autoComplete="email" dir="ltr" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder={t("placeholders.email")} className={cn(input, "rtl:text-right")} {...aria("email")} />{err("email")}</div>
          <div className="sm:col-span-2">
            <span className="label">{t("fields.phone")}{f.contactMethod === "whatsapp" ? " *" : ""}</span>
            <div className="flex gap-4" dir="ltr">
              <label className="sr-only" htmlFor="phoneCode">{t("fields.phoneCode")}</label>
              <select id="phoneCode" value={f.phoneCode} onChange={(e) => set("phoneCode", e.target.value)} className={cn(input, "w-28 shrink-0")}>
                {dialCodes.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
              <label className="sr-only" htmlFor="phone">{t("fields.phone")}</label>
              <input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder={t("placeholders.phone")} className={input} {...aria("phone")} />
            </div>
            {err("phone")}
          </div>
          <div>
            <label htmlFor="country" className="label">{t("fields.country")} <span className="normal-case tracking-normal text-stone/70">({t("fields.optional")})</span></label>
            <select id="country" value={f.country} onChange={(e) => { set("country", e.target.value); const dc = countries.find(([c]) => c === e.target.value)?.[1]; if (dc) set("phoneCode", dc); }} className={input} autoComplete="country">
              <option value="">—</option>
              {sortedCountries.map(([c]) => (<option key={c} value={c}>{regionNames.of(c)}</option>))}
            </select>
          </div>
          <div>
            <label htmlFor="contactLanguage" className="label">{t("fields.contactLanguage")}</label>
            <select id="contactLanguage" value={f.contactLanguage} onChange={(e) => set("contactLanguage", e.target.value)} className={input}>
              {routing.locales.map((l) => (<option key={l} value={l}>{localeMeta[l].native}</option>))}
            </select>
          </div>
          <fieldset className="sm:col-span-2">
            <legend className="label">{t("fields.contactMethod")}</legend>
            <div className="mt-3 flex gap-3">
              {(["whatsapp", "email"] as const).map((m) => (
                <label key={m} className={cn("flex flex-1 cursor-pointer items-center gap-3 border p-4 text-sm", f.contactMethod === m ? "border-obsidian bg-limestone/50" : "border-sand")}>
                  <input type="radio" name="contactMethod" checked={f.contactMethod === m} onChange={() => set("contactMethod", m)} className="accent-[#85583a]" />{t(`contactMethods.${m}`)}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {step === 2 && (
        <div className="grid gap-8 fade-up">
          {(["hotel", "dietary", "accessibility", "requests"] as const).map((k) => (
            <div key={k}>
              <label htmlFor={k} className="label">{t(`fields.${k}`)} <span className="normal-case tracking-normal text-stone/70">({t("fields.optional")})</span></label>
              {k === "requests"
                ? <textarea id={k} rows={4} value={f[k] as string} onChange={(e) => set(k, e.target.value)} placeholder={t(`placeholders.${k}`)} className={cn(input, "resize-y")} maxLength={3000} />
                : <input id={k} value={f[k] as string} onChange={(e) => set(k, e.target.value)} placeholder={t(`placeholders.${k}`)} className={input} maxLength={k === "hotel" ? 300 : 1000} />}
            </div>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="fade-up">
          <h2 className="h-card">{t("summaryTitle")}</h2>
          <p className="mt-2 text-sm text-stone">{t("summaryBody")}</p>
          <dl className="mt-8 divide-y divide-sand border-y border-sand text-sm">
            {([
              [t("fields.package"), pkgLabel(f.package), 0],
              [t("fields.dates"), datesLabel, 0],
              [t("fields.travelers"), String(travelers), 0],
              [t("summaryEstimate"), estimate ? formatEuro(estimate, locale) : t("summaryEstimateCustom"), 0],
              [t("fields.name"), f.fullName, 1],
              [t("fields.email"), f.email, 1],
              [t("fields.phone"), f.phone ? `${f.phoneCode} ${f.phone}` : "—", 1],
              [t("fields.country"), f.country ? regionNames.of(f.country)! : "—", 1],
              [t("fields.contactMethod"), t(`contactMethods.${f.contactMethod}`), 1],
              [t("fields.contactLanguage"), localeMeta[(f.contactLanguage || locale) as Locale]?.native ?? "—", 1],
              [t("fields.hotel"), f.hotel || "—", 2],
              [t("fields.dietary"), f.dietary || "—", 2],
              [t("fields.accessibility"), f.accessibility || "—", 2],
              [t("fields.requests"), f.requests || "—", 2],
            ] as [string, string, number][]).map(([k, v, s]) => (
              <div key={k} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] gap-4 py-3">
                <dt className="text-stone">{k}</dt>
                <dd className="whitespace-pre-wrap break-words">{v}</dd>
                <button type="button" onClick={() => setStep(s)} className="text-xs text-bronze underline-offset-2 hover:underline">{t("edit")}</button>
              </div>
            ))}
          </dl>
          <label className="mt-8 flex items-start gap-3 text-sm">
            <input type="checkbox" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 accent-[#85583a]" {...aria("consent")} />
            <span>{t("fields.consent")} <Link href="/privacy" className="underline">{/* link */}↗</Link></span>
          </label>
          {err("consent")}
          <p className="mt-4 text-xs text-stone">{tc("inquiryNotBooking")}</p>
        </div>
      )}

      {formError && (
        <p role="alert" className="mt-8 border border-[#9b3b2a]/40 bg-[#9b3b2a]/5 p-4 text-sm text-[#7c2f21]">
          {formError} <a href={whatsappUrl(tc("whatsappGreeting"))} target="_blank" rel="noopener noreferrer" className="underline">{tc("whatsappCta")}</a>
        </p>
      )}

      <div className="mt-10 flex items-center justify-between gap-4">
        {step > 0 ? <button type="button" onClick={back} className="text-xs tracking-[0.2em] uppercase text-stone hover:text-ink [html[lang=ar]_&]:tracking-normal">← {tc("back")}</button> : <span />}
        {step < 3
          ? <button type="button" onClick={next} className="btn btn-primary">{tc("next")}</button>
          : <button type="button" onClick={submit} disabled={pending} className="btn btn-gold disabled:opacity-60">{pending ? t("sending") : t("submit")}</button>}
      </div>
    </div>
  );
}
