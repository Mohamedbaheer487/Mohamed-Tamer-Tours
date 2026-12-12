"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { navItems } from "./nav";
import { cn } from "@/lib/utils";

export function Header() {
  const t = useTranslations("nav");
  const tm = useTranslations("meta");
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Pages that open with a dark full-bleed hero use a light header until scrolled.
  const overHero = !scrolled && !open && ["/", "/experience"].includes(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigation (state derived during render).
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) { setPrevPath(pathname); setOpen(false); }
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-700 ease-[var(--ease-luxe)]",
        overHero ? "bg-transparent text-ivory" : "bg-ivory/92 text-ink backdrop-blur-md shadow-[0_1px_0_0_rgba(200,178,140,.45)]",
      )}
    >
      <div className="container-page flex h-[var(--header-h)] items-center justify-between gap-4">
        <Link href="/" className="group flex min-w-0 flex-col leading-none" aria-label={tm("siteName")}>
          <span className="whitespace-nowrap font-serif text-[1.05rem] tracking-[0.12em] uppercase sm:text-[1.35rem] sm:tracking-[0.18em]">Mohamed Tamer</span>
          <span className={cn("mt-1 hidden text-[0.55rem] tracking-[0.32em] uppercase sm:block", overHero ? "text-gold-soft" : "text-bronze")}>{tm("tagline")}</span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {navItems.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className={cn(
                    "relative py-2 text-[0.7rem] tracking-[0.2em] uppercase transition-opacity hover:opacity-100 [html[lang=ar]_&]:tracking-normal [html[lang=ar]_&]:text-sm",
                    pathname === item.href ? "opacity-100 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-gold" : "opacity-75",
                  )}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <LanguageSwitcher tone={overHero ? "light" : "dark"} />
          <Link href="/plan" className={cn("btn hidden min-h-10 px-5 sm:inline-flex", overHero ? "btn-gold" : "btn-primary")}>
            {t("plan")}
          </Link>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t("close") : t("menu")}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-6">
              <span className={cn("absolute inset-x-0 top-0 h-px bg-current transition-transform duration-500", open && "translate-y-1.5 rotate-45")} />
              <span className={cn("absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-500", open && "-translate-y-1.5 -rotate-45")} />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[var(--header-h)] overflow-y-auto bg-ivory text-ink lg:hidden"
      >
        <nav aria-label="Mobile" className="container-page flex min-h-full flex-col justify-between py-10">
          <ul className="space-y-1">
            {[{ key: "home", href: "/" } as const, ...navItems].map((item, i) => (
              <li key={item.key} className="fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                <Link href={item.href} className="block border-b border-sand/60 py-4 font-serif text-3xl">
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/plan" className="btn btn-primary mt-10 w-full">{t("plan")}</Link>
        </nav>
      </div>
    </header>
  );
}
