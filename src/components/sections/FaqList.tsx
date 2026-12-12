"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { whatsappUrl } from "@/config/site";

/** Searchable FAQ built on native <details> for accessibility. */
export function FaqList({ limit, searchable = true }: { limit?: number; searchable?: boolean }) {
  const t = useTranslations("faq");
  const tc = useTranslations("common");
  const [q, setQ] = useState("");
  const items = (t.raw("items") as { q: string; a: string }[]).slice(0, limit);
  const norm = (s: string) => s.toLocaleLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const shown = q ? items.filter((i) => norm(i.q + " " + i.a).includes(norm(q))) : items;

  return (
    <div>
      {searchable && (
        <div className="mb-8">
          <label htmlFor="faq-search" className="sr-only">{t("searchPlaceholder")}</label>
          <input id="faq-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchPlaceholder")} className="field text-lg" />
        </div>
      )}
      <div className="divide-y divide-sand border-y border-sand">
        {shown.map((i, idx) => (
          <details key={i.q} className="group py-1" open={idx === 0 && !q && !limit}>
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
              <span className="font-serif text-xl leading-snug sm:text-2xl">{i.q}</span>
              <span className="mt-1 text-xl text-bronze transition-transform duration-500 group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <p className="max-w-3xl pb-6 leading-relaxed text-stone">{i.a}</p>
          </details>
        ))}
      </div>
      {shown.length === 0 && (
        <p className="py-8 text-stone">{t("noResults")} <a className="underline" href={whatsappUrl(tc("whatsappGreeting"))} target="_blank" rel="noopener noreferrer">{tc("whatsappCta")}</a></p>
      )}
    </div>
  );
}
