"use client";

import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, localeMeta, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/** Minimal language selector: keeps the current page, remembers the choice (NEXT_LOCALE cookie). */
export function LanguageSwitcher({ tone = "dark", align = "end" }: { tone?: "dark" | "light"; align?: "start" | "end" }) {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  function select(next: Locale) {
    setOpen(false);
    if (next === locale) return;
    startTransition(() => {
      // @ts-expect-error -- params always match the current pathname
      router.replace({ pathname, params }, { locale: next, scroll: false });
    });
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("language")}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-10 items-center gap-2 px-2 text-xs tracking-[0.18em] transition-opacity",
          tone === "light" ? "text-ivory" : "text-ink",
          pending && "opacity-50",
        )}
      >
        <span aria-hidden>{localeMeta[locale].flag}</span>
        <span>{localeMeta[locale].short}</span>
        <svg width="9" height="6" viewBox="0 0 9 6" aria-hidden className={cn("transition-transform", open && "rotate-180")}><path d="M1 1l3.5 3.5L8 1" fill="none" stroke="currentColor" /></svg>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t("language")}
          className={cn(
            "absolute top-full z-50 mt-2 w-52 border border-sand/70 bg-ivory py-2 text-ink shadow-[0_20px_60px_-20px_rgba(21,19,17,.35)]",
            align === "end" ? "end-0" : "start-0",
          )}
        >
          {routing.locales.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              <button
                type="button"
                lang={l}
                dir={l === "ar" ? "rtl" : "ltr"}
                onClick={() => select(l)}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-2.5 text-start text-sm transition-colors hover:bg-limestone",
                  l === locale && "text-bronze",
                )}
              >
                <span aria-hidden>{localeMeta[l].flag}</span>
                <span className="flex-1">{localeMeta[l].native}</span>
                {l === locale && <span aria-hidden className="h-1 w-1 rounded-full bg-gold" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
