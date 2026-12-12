"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { pricing } from "@/config/site";
import { formatEuro, cn } from "@/lib/utils";

/**
 * Package composer: choose a package and party size and see the total.
 * Prices apply to two travelers booking together; any other size becomes a
 * custom quote (no invented group prices).
 */
export function JourneyCalculator() {
  const t = useTranslations("packages");
  const locale = useLocale();
  const [pkg, setPkg] = useState<"standard" | "upgrade">("standard");
  const [travelers, setTravelers] = useState(2);
  const perPerson = pkg === "standard" ? pricing.standard : pricing.upgrade;
  const priced = travelers === pricing.basedOnTravelers;

  return (
    <div className="mx-auto grid max-w-4xl gap-8 border border-sandstone bg-ivory p-6 md:grid-cols-[1fr_auto] md:items-end md:p-10">
      <div>
        <h3 className="h-card">{t("calcTitle")}</h3>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <fieldset>
            <legend className="label">{t("calcPackage")}</legend>
            <div className="mt-3 flex border border-sandstone p-1">
              {(["standard", "upgrade"] as const).map((p) => (
                <button key={p} type="button" aria-pressed={pkg === p} onClick={() => setPkg(p)}
                  className={cn("flex-1 px-3 py-2.5 text-sm transition-colors", pkg === p ? "bg-obsidian text-ivory" : "hover:bg-limestone")}>
                  {t(`${p}.short`)}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="calc-travelers" className="label">{t("calcTravelers")}</label>
            <div className="mt-3 flex items-center border border-sandstone">
              <button type="button" aria-label="−" className="h-11 w-12 text-lg hover:bg-limestone" onClick={() => setTravelers((n) => Math.max(1, n - 1))}>−</button>
              <input id="calc-travelers" type="number" inputMode="numeric" min={1} max={30} value={travelers}
                onChange={(e) => setTravelers(Math.min(30, Math.max(1, Number(e.target.value) || 1)))}
                className="h-11 w-full border-x border-sandstone bg-transparent text-center tabular-nums focus:outline-none" />
              <button type="button" aria-label="+" className="h-11 w-12 text-lg hover:bg-limestone" onClick={() => setTravelers((n) => Math.min(30, n + 1))}>+</button>
            </div>
          </div>
        </div>
      </div>
      <div className="md:min-w-56 md:text-end" aria-live="polite">
        {priced ? (
          <>
            <p className="label">{t("calcTotal")}</p>
            <p className="mt-2 font-serif text-5xl tabular-nums">{formatEuro(perPerson * 2, locale)}</p>
            <p className="mt-1 text-xs text-stone">{t("calcTotalNote", { perPerson: formatEuro(perPerson, locale) })}</p>
          </>
        ) : (
          <p className="max-w-xs text-sm text-stone">{t("calcCustom", { count: travelers })}</p>
        )}
        <Link href={{ pathname: "/plan", query: { package: priced ? pkg : "custom", travelers } }} className="btn btn-primary mt-5 w-full md:w-auto">{t("calcCta")}</Link>
      </div>
    </div>
  );
}
