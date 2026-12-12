import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { whatsappUrl } from "@/config/site";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";

export async function CtaBand() {
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  return (
    <section className="relative overflow-hidden bg-obsidian text-ivory">
      <Photo k="felucca" sizes="100vw" className="!absolute inset-0 opacity-45" imgClassName="kenburns" />
      <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/70 to-transparent rtl:bg-gradient-to-l" />
      <div className="container-page relative py-28 md:py-40">
        <Reveal className="max-w-xl">
          <p className="eyebrow eyebrow-light">{t("ctaEyebrow")}</p>
          <h2 className="h-section mt-4">{t("ctaTitle")}</h2>
          <p className="lead mt-5 !text-limestone/85">{t("ctaBody")}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/plan" className="btn btn-gold">{tc("planCta")}</Link>
            <a href={whatsappUrl(tc("whatsappGreeting"))} target="_blank" rel="noopener noreferrer" className="btn btn-ghost text-ivory"><span>{tc("whatsappCta")}</span></a>
          </div>
          <p className="mt-6 text-xs text-sand">{tc("inquiryNotBooking")}</p>
        </Reveal>
      </div>
    </section>
  );
}
