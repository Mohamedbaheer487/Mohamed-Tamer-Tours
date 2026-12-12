"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { siteConfig, whatsappUrl } from "@/config/site";
import { sunset } from "@/lib/sun";
import { cn } from "@/lib/utils";

/** Floating concierge: Cairo local time, today's sunset, WhatsApp and email. */
export function Concierge() {
  const t = useTranslations("concierge");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client clock must start after hydration
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const fmt = (d: Date) =>
    new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" }).format(d);

  return (
    <div className="no-print fixed bottom-4 end-4 z-30 flex flex-col items-end gap-3 sm:bottom-6 sm:end-6">
      <div
        role="dialog"
        aria-label={t("title")}
        hidden={!open}
        className="w-[min(20rem,calc(100vw-2rem))] border border-sand/70 bg-ivory p-6 shadow-[0_30px_80px_-30px_rgba(21,19,17,.5)]"
      >
        <p className="eyebrow">{t("label")}</p>
        <p className="mt-2 font-serif text-2xl">{t("title")}</p>
        {now && (
          <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-sand/60 py-4 text-sm">
            <div>
              <dt className="text-xs text-stone">{t("cairoTime")}</dt>
              <dd className="mt-1 font-serif text-2xl tabular-nums">{fmt(now)}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone">{t("sunset")}</dt>
              <dd className="mt-1 font-serif text-2xl tabular-nums">{fmt(sunset(now))}</dd>
            </div>
            <p className="col-span-2 text-xs text-stone">{t("sunsetNote")}</p>
          </dl>
        )}
        <div className="mt-5 flex flex-col gap-2">
          <a href={whatsappUrl(tc("whatsappGreeting"))} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full">
            {t("whatsapp")}
          </a>
          <a href={`mailto:${siteConfig.email}`} className="btn btn-ghost w-full"><span>{t("email")}</span></a>
          <Link href="/plan" className="mt-1 text-center text-xs tracking-[0.2em] uppercase underline-offset-4 hover:underline">{t("plan")}</Link>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={t("title")}
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-full border border-gold/50 bg-obsidian text-ivory shadow-[0_15px_40px_-10px_rgba(21,19,17,.6)] transition-transform duration-500 hover:scale-105",
        )}
      >
        {open ? (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.2" /></svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden fill="currentColor"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.5-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.4 6.4 0 0 0 1.3 3.4 14.6 14.6 0 0 0 5.6 5c2.1.9 2.9 1 4 .8a3.4 3.4 0 0 0 2.2-1.6 2.8 2.8 0 0 0 .2-1.6c-.1-.2-.3-.3-.6-.4z"/></svg>
        )}
      </button>
    </div>
  );
}
