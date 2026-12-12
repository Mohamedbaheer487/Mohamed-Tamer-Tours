"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Sticky "Plan your trip" bar for phones, shown after the first screen (not on the form itself). */
export function MobileCta() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.9);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (pathname === "/plan") return null;
  return (
    <div className={cn("no-print fixed inset-x-0 bottom-0 z-20 p-4 pe-24 transition-transform duration-500 sm:hidden", show ? "translate-y-0" : "translate-y-full")}>
      <Link href="/plan" className="btn btn-primary w-full shadow-[0_15px_40px_-10px_rgba(21,19,17,.5)]">{t("plan")}</Link>
    </div>
  );
}
