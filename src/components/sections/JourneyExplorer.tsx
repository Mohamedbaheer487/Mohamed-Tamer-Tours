"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { days, type DayId, type StopKind } from "@/content/journey";
import { img } from "@/content/images";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { KindBadge } from "./KindBadge";

/** Interactive three-day explorer: one visual identity per day, expandable moments. */
export function JourneyExplorer({ initialDay = "d1", compact = false }: { initialDay?: DayId; compact?: boolean }) {
  const t = useTranslations();
  const [active, setActive] = useState<DayId>(initialDay);
  const [openStop, setOpenStop] = useState<string | null>(null);
  const day = days.find((d) => d.id === active)!;
  const hero = img[day.hero];
  const kindLabel = (k: StopKind) => t(`common.${k}`);

  return (
    <div>
      {/* Day selector */}
      <div role="tablist" aria-label={t("experience.explorerTitle")} className="grid grid-cols-3 border-b border-sandstone">
        {days.map((d) => (
          <button
            key={d.id}
            role="tab"
            id={`tab-${d.id}`}
            aria-selected={active === d.id}
            aria-controls={`panel-${d.id}`}
            onClick={() => { setActive(d.id); setOpenStop(null); }}
            className={cn("group relative px-2 pb-4 pt-2 text-start transition-colors", active === d.id ? "text-ink" : "text-stone hover:text-ink")}
          >
            <span className="block text-[0.6rem] tracking-[0.28em] uppercase text-bronze [html[lang=ar]_&]:tracking-normal">{t(`days.${d.id}.label`)}</span>
            <span className="mt-1 block font-serif text-lg leading-tight sm:text-2xl">{t(`days.${d.id}.theme`)}</span>
            <span className={cn("absolute inset-x-0 -bottom-px h-0.5 origin-left bg-gold transition-transform duration-700 [html[dir=rtl]_&]:origin-right", active === d.id ? "scale-x-100" : "scale-x-0")} />
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${day.id}`} aria-labelledby={`tab-${day.id}`} key={day.id} className="grid gap-10 pt-10 lg:grid-cols-12 lg:gap-14">
        {/* Day identity */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden bg-obsidian lg:sticky lg:top-24">
            <Image src={hero.src} alt={hero.alt} fill sizes="(min-width:1024px) 40vw, 100vw" className="kenburns object-cover" style={{ objectPosition: hero.position }} />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7 text-ivory fade-up">
              <p className="eyebrow eyebrow-light">{t(`days.${day.id}.label`)} · {t(`days.${day.id}.theme`)}</p>
              <h3 className="mt-3 font-serif text-3xl leading-tight">{t(`days.${day.id}.title`)}</h3>
              <p className="mt-3 text-sm text-limestone/85">{t(`days.${day.id}.summary`)}</p>
            </div>
            {hero.credit && <span className="absolute end-0 top-0 bg-obsidian/40 px-2 py-0.5 text-[0.55rem] text-ivory/75" dir="ltr">© {hero.credit} · {hero.license}</span>}
          </div>
        </div>

        {/* Timeline */}
        <ol className="relative lg:col-span-7">
          <span className="absolute bottom-3 start-[4.15rem] top-3 w-px bg-sandstone sm:start-[5.15rem]" aria-hidden />
          {day.stops.map((s, i) => {
            const open = openStop === s.id;
            const photo = s.image ? img[s.image] : null;
            return (
              <li key={s.id} className="relative flex gap-5 pb-8 fade-up sm:gap-8" style={{ animationDelay: `${i * 70}ms` }}>
                <time className="w-14 shrink-0 pt-0.5 text-end font-serif text-xl tabular-nums sm:w-16 sm:text-2xl" dir="ltr">{s.time}</time>
                <span className={cn("relative z-10 mt-2.5 h-2.5 w-2.5 shrink-0 rotate-45 border", s.kind === "upgrade" ? "border-gold bg-gold" : s.kind === "optional" ? "border-stone bg-ivory" : "border-bronze bg-ivory")} aria-hidden />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <KindBadge kind={s.kind} label={kindLabel(s.kind)} />
                  </div>
                  <h4 className="mt-2 font-serif text-xl leading-snug sm:text-2xl">{t(`stops.${s.id}.title`)}</h4>
                  <p className="mt-1 text-sm text-stone">{t(`stops.${s.id}.body`)}</p>
                  {s.hasDetails && !compact && (
                    <>
                      <button type="button" aria-expanded={open} onClick={() => setOpenStop(open ? null : s.id)}
                        className="mt-3 inline-flex items-center gap-2 text-[0.65rem] tracking-[0.2em] uppercase text-bronze hover:text-ink [html[lang=ar]_&]:tracking-normal [html[lang=ar]_&]:text-xs">
                        {open ? t("common.showLess") : t("common.readMore")}
                        <span className={cn("transition-transform", open && "rotate-45")} aria-hidden>+</span>
                      </button>
                      <div className={cn("grid transition-all duration-700 ease-[var(--ease-luxe)]", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                        <div className="overflow-hidden">
                          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_11rem]">
                            <p className="text-[0.95rem] leading-relaxed">{t(`stops.${s.id}.details`)}</p>
                            {photo && (
                              <div className="relative aspect-[4/3] overflow-hidden bg-limestone">
                                <Image src={photo.src} alt={photo.alt} fill sizes="12rem" className="object-cover" style={{ objectPosition: photo.position }} />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </li>
            );
          })}
          <li className="ms-[5.4rem] text-xs text-stone sm:ms-[6.6rem]">{t("common.subjectToConditions")}</li>
        </ol>
      </div>

      {compact && (
        <div className="mt-6 text-center">
          <Link href="/itinerary" className="btn btn-ghost"><span>{t("experience.fullItinerary")}</span></Link>
        </div>
      )}
    </div>
  );
}

export function Legend() {
  const t = useTranslations("common");
  return (
    <div className="flex flex-wrap gap-3">
      {(["included", "upgrade", "optional", "transfer"] as const).map((k) => (<KindBadge key={k} kind={k} label={t(k)} />))}
    </div>
  );
}
