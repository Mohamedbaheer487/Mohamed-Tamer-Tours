import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig, whatsappUrl } from "@/config/site";
import { navItems } from "./nav";

export async function Footer() {
  const t = await getTranslations("footer");
  const tn = await getTranslations("nav");
  const tm = await getTranslations("meta");
  const tl = await getTranslations("legal");
  return (
    <footer className="relative overflow-hidden bg-obsidian text-limestone grain">
      <div className="container-page relative grid gap-12 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-5">
          <p className="font-serif text-3xl tracking-[0.16em] uppercase text-ivory">Mohamed Tamer</p>
          <p className="mt-2 text-[0.6rem] tracking-[0.32em] uppercase text-gold-soft">{tm("tagline")}</p>
          <p className="mt-8 max-w-xs font-serif text-2xl italic text-sand">{t("tagline")}</p>
        </div>
        <nav aria-label={t("explore")} className="md:col-span-2">
          <p className="eyebrow eyebrow-light">{t("explore")}</p>
          <ul className="mt-5 space-y-3 text-sm">
            {navItems.map((i) => (<li key={i.key}><Link href={i.href} className="opacity-80 hover:opacity-100">{tn(i.key)}</Link></li>))}
            <li><Link href="/plan" className="opacity-80 hover:opacity-100">{tn("plan")}</Link></li>
          </ul>
        </nav>
        <div className="md:col-span-3">
          <p className="eyebrow eyebrow-light">{t("contact")}</p>
          <ul className="mt-5 space-y-3 text-sm">
            <li className="opacity-80">Mohamed Tamer · {t("location")}</li>
            <li><a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="opacity-80 hover:opacity-100" dir="ltr">WhatsApp {siteConfig.phoneDisplay}</a></li>
            <li><a href={`mailto:${siteConfig.email}`} className="break-all opacity-80 hover:opacity-100">{siteConfig.email}</a></li>
          </ul>
        </div>
        <nav aria-label={t("policies")} className="md:col-span-2">
          <p className="eyebrow eyebrow-light">{t("policies")}</p>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link href="/privacy" className="opacity-80 hover:opacity-100">{tl("privacy.title")}</Link></li>
            <li><Link href="/terms" className="opacity-80 hover:opacity-100">{tl("terms.title")}</Link></li>
            <li><Link href="/cancellation" className="opacity-80 hover:opacity-100">{tl("cancellation.title")}</Link></li>
            <li><Link href="/gallery#credits" className="opacity-80 hover:opacity-100">{t("credits")}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="container-page relative flex flex-col gap-2 border-t border-white/10 py-6 pb-24 text-xs text-stone sm:pb-6 md:flex-row md:justify-between">
        <p>{t("rights", { year: new Date().getFullYear() })}</p>
        <p>{t("imagesNote")}</p>
      </div>
    </footer>
  );
}
