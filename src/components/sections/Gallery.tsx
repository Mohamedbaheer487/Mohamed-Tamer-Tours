"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { ImageKey } from "@/content/journey";
import { img } from "@/content/images";
import { cn } from "@/lib/utils";

export const galleryItems: { k: ImageKey; day: 0 | 1 | 2 | 3; span?: string }[] = [
  { k: "gizaGolden", day: 1, span: "sm:col-span-2 sm:row-span-2" },
  { k: "sphinx", day: 1 },
  { k: "tutankhamun", day: 1, span: "sm:row-span-2" },
  { k: "gemInterior", day: 1 },
  { k: "khan", day: 2, span: "sm:col-span-2" },
  { k: "coptic", day: 2, span: "sm:row-span-2" },
  { k: "copticQuarter", day: 2 },
  { k: "khanLanterns", day: 2 },
  { k: "saqqara", day: 3, span: "sm:col-span-2" },
  { k: "memphisGarden", day: 3, span: "sm:row-span-2" },
  { k: "saqqaraWide", day: 3 },
  { k: "felucca", day: 3, span: "sm:col-span-2 sm:row-span-2" },
  { k: "giza", day: 1 },
  { k: "tutankhamunGallery", day: 1 },
  { k: "gizaDusk", day: 1 },
  { k: "cuisine", day: 0 },
];

/** Editorial masonry gallery with day filters and a keyboard-friendly lightbox. */
export function Gallery({ limit, filters = true }: { limit?: number; filters?: boolean }) {
  const t = useTranslations();
  const [day, setDay] = useState<0 | 1 | 2 | 3>(0);
  const [open, setOpen] = useState<number | null>(null);
  const items = galleryItems.filter((i) => day === 0 || i.day === day).slice(0, limit);

  const move = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length]);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") move(document.dir === "rtl" ? -1 : 1);
      if (e.key === "ArrowLeft") move(document.dir === "rtl" ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.documentElement.style.overflow = ""; };
  }, [open, move]);

  const current = open !== null ? items[open] : null;

  return (
    <div>
      {filters && (
        <div className="mb-8 flex flex-wrap gap-2">
          {([0, 1, 2, 3] as const).map((d) => (
            <button key={d} type="button" aria-pressed={day === d} onClick={() => setDay(d)}
              className={cn("border px-4 py-2 text-xs tracking-[0.14em] uppercase transition-colors [html[lang=ar]_&]:tracking-normal", day === d ? "border-obsidian bg-obsidian text-ivory" : "border-sandstone hover:bg-limestone")}>
              {d === 0 ? t("gallery.filterAll") : `${t("common.day", { n: d })} · ${t(`days.d${d}.theme`)}`}
            </button>
          ))}
        </div>
      )}
      <ul className="grid grid-flow-dense auto-rows-[44vw] grid-cols-2 gap-2 sm:auto-rows-[15rem] sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {items.map((item, i) => {
          const im = img[item.k];
          return (
            <li key={item.k} className={cn("group relative overflow-hidden bg-limestone", day === 0 && item.span)}>
              <button type="button" onClick={() => setOpen(i)} className="absolute inset-0 h-full w-full" aria-label={t(`gallery.captions.${item.k}`)}>
                <Image src={im.src} alt={im.alt} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
                  className="object-cover transition-transform duration-[1600ms] ease-[var(--ease-luxe)] group-hover:scale-105" style={{ objectPosition: im.position }} />
                <span className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                <span className="absolute inset-x-0 bottom-0 p-3 text-start text-[0.65rem] tracking-[0.16em] uppercase text-ivory sm:p-4 [html[lang=ar]_&]:tracking-normal [html[lang=ar]_&]:text-xs">
                  {t(`gallery.captions.${item.k}`)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {current && (
        <div role="dialog" aria-modal="true" aria-label={t(`gallery.captions.${current.k}`)} className="fixed inset-0 z-[60] flex flex-col bg-obsidian/96 text-ivory fade-up">
          <div className="flex items-center justify-between p-4 sm:p-6">
            <span className="text-xs tabular-nums text-sand" dir="ltr">{open! + 1} / {items.length}</span>
            <button type="button" onClick={() => setOpen(null)} className="text-xs tracking-[0.2em] uppercase" autoFocus>{t("gallery.close")} ✕</button>
          </div>
          <div className="relative flex-1">
            <Image src={img[current.k].src} alt={img[current.k].alt} fill sizes="100vw" className="object-contain" />
          </div>
          <div className="flex items-center justify-between gap-4 p-4 sm:p-6">
            <button type="button" onClick={() => move(-1)} className="btn btn-ghost min-h-10 text-ivory"><span>{t("gallery.prev")}</span></button>
            <div className="text-center">
              <p className="font-serif text-lg sm:text-xl">{t(`gallery.captions.${current.k}`)}</p>
              {img[current.k].credit && <p className="mt-1 text-[0.65rem] text-sand" dir="ltr">© {img[current.k].credit} · {img[current.k].license}</p>}
            </div>
            <button type="button" onClick={() => move(1)} className="btn btn-ghost min-h-10 text-ivory"><span>{t("gallery.next")}</span></button>
          </div>
        </div>
      )}
    </div>
  );
}
