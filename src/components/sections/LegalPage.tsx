import { getFormatter, getTranslations } from "next-intl/server";
import { siteConfig, whatsappUrl } from "@/config/site";

export const LEGAL_UPDATED = new Date("2026-12-12");

export async function LegalPage({ doc }: { doc: "privacy" | "terms" | "cancellation" }) {
  const t = await getTranslations("legal");
  const format = await getFormatter();
  const sections = t.raw(`${doc}.sections`) as { h: string; p: string }[];
  return (
    <article className="container-page max-w-3xl pb-24 pt-36 md:pt-44">
      <h1 className="h-display">{t(`${doc}.title`)}</h1>
      <p className="mt-4 text-sm text-stone">{t("lastUpdated", { date: format.dateTime(LEGAL_UPDATED, { dateStyle: "long" }) })}</p>
      <div className="rule my-10" />
      <div className="space-y-10">
        {sections.map((s) => (
          <section key={s.h}>
            <h2 className="font-serif text-2xl">{s.h}</h2>
            <p className="mt-3 leading-relaxed text-stone">{s.p}</p>
          </section>
        ))}
      </div>
      <p className="mt-12 border-s-2 border-gold ps-5 text-sm text-stone">{t("reviewNote")}</p>
      <p className="mt-6 text-sm">
        <a href={`mailto:${siteConfig.email}`} className="underline underline-offset-4">{siteConfig.email}</a> ·{" "}
        <a href={whatsappUrl()} className="underline underline-offset-4" target="_blank" rel="noopener noreferrer" dir="ltr">WhatsApp {siteConfig.phoneDisplay}</a>
      </p>
    </article>
  );
}
