import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { days } from "@/content/journey";
import { PageHeader } from "@/components/ui/PageHeader";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { KindBadge } from "@/components/sections/KindBadge";
import { Legend } from "@/components/sections/JourneyExplorer";
import { PrintButton } from "@/components/ui/PrintButton";
import { CtaBand } from "@/components/sections/CtaBand";

export async function generateMetadata({ params }: PageProps<"/[locale]/itinerary">): Promise<Metadata> {
  return buildMetadata((await params).locale, "itinerary");
}

export default async function ItineraryPage({ params }: PageProps<"/[locale]/itinerary">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const list = (key: string) => t.raw(key) as string[];
  return (
    <>
      <PageHeader eyebrow={t("itinerary.eyebrow")} title={t("itinerary.title")} body={t("itinerary.body")} image="saqqara" />
      <section className="py-16 md:py-24">
        <div className="container-page">
          <div className="no-print mb-12 flex flex-wrap items-center justify-between gap-4">
            <Legend />
            <PrintButton label={t("itinerary.print")} />
          </div>
          <div className="space-y-20 md:space-y-28">
            {days.map((d) => (
              <article key={d.id} id={d.id} className="grid scroll-mt-24 gap-10 lg:grid-cols-12">
                <Reveal className="lg:col-span-4">
                  <p className="eyebrow">{t(`days.${d.id}.label`)} · {t(`days.${d.id}.theme`)}</p>
                  <h2 className="h-section mt-3">{t(`days.${d.id}.title`)}</h2>
                  <p className="mt-4 text-stone">{t(`days.${d.id}.summary`)}</p>
                  <Photo k={d.hero} sizes="(min-width:1024px) 30vw, 100vw" className="no-print mt-8 aspect-[4/3]" />
                </Reveal>
                <ol className="divide-y divide-sand border-y border-sand lg:col-span-8">
                  {d.stops.map((s) => (
                    <li key={s.id} className="print-break grid grid-cols-[4.5rem_1fr] gap-4 py-6 sm:grid-cols-[6rem_1fr]">
                      <time className="font-serif text-2xl tabular-nums" dir="ltr">{s.time}</time>
                      <div>
                        <KindBadge kind={s.kind} label={t(`common.${s.kind}`)} />
                        <h3 className="mt-2 font-serif text-2xl">{t(`stops.${s.id}.title`)}</h3>
                        <p className="mt-1 text-stone">{t(`stops.${s.id}.body`)}</p>
                        {s.hasDetails && <p className="mt-3 text-sm leading-relaxed">{t(`stops.${s.id}.details`)}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
          <p className="mt-12 border-s-2 border-gold ps-5 text-sm text-stone">{t("common.subjectToConditions")}</p>

          <div className="mt-20 grid gap-10 md:grid-cols-3">
            {[["itinerary.includedTitle", list("packages.included")], ["itinerary.notIncludedTitle", list("itinerary.notIncluded")], ["itinerary.goodToKnowTitle", list("itinerary.goodToKnow")]].map(([title, items]) => (
              <Reveal key={title as string} className="print-break">
                <h2 className="font-serif text-2xl">{t(title as string)}</h2>
                <ul className="mt-5 space-y-3 text-sm text-stone">
                  {(items as string[]).map((i) => (<li key={i} className="flex gap-3"><span className="mt-2 h-1 w-1 shrink-0 rotate-45 bg-gold" />{i}</li>))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
