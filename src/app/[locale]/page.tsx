import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { Hero } from "@/components/sections/Hero";
import { Intro, DayCards, Comfort } from "@/components/sections/HomeSections";
import { RouteMap } from "@/components/sections/RouteMap";
import { PackagesSection, MealsUpgrade } from "@/components/sections/Packages";
import { Gallery } from "@/components/sections/Gallery";
import { FaqList } from "@/components/sections/FaqList";
import { CtaBand } from "@/components/sections/CtaBand";
import { SectionHeading } from "@/components/ui/SectionHeading";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  return buildMetadata((await params).locale, "home");
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  return (
    <>
      <Hero />
      <Intro />
      <DayCards />
      <section className="py-20 md:py-32">
        <div className="container-page">
          <SectionHeading eyebrow={t("mapEyebrow")} title={t("mapTitle")} body={t("mapBody")} className="mb-12" />
          <RouteMap />
        </div>
      </section>
      <PackagesSection />
      <MealsUpgrade />
      <Comfort />
      <section className="bg-limestone/60 py-20 md:py-32">
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow={t("galleryEyebrow")} title={t("galleryTitle")} />
            <Link href="/gallery" className="btn btn-ghost"><span>{tc("viewAll")}</span></Link>
          </div>
          <Gallery limit={8} filters={false} />
        </div>
      </section>
      <section className="py-20 md:py-32">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><SectionHeading eyebrow={t("faqEyebrow")} title={t("faqTitle")} /></div>
          <div className="lg:col-span-8">
            <FaqList limit={5} searchable={false} />
            <Link href="/faq" className="mt-8 inline-block text-sm underline decoration-gold underline-offset-4">{tc("viewAll")}</Link>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
