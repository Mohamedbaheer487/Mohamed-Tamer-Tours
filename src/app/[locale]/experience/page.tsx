import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { JourneyExplorer, Legend } from "@/components/sections/JourneyExplorer";
import { RouteMap } from "@/components/sections/RouteMap";
import { EraTimeline } from "@/components/sections/EraTimeline";
import { LazyScene } from "@/components/three/LazyScene";
import { PackageCards } from "@/components/sections/Packages";
import { CtaBand } from "@/components/sections/CtaBand";

export async function generateMetadata({ params }: PageProps<"/[locale]/experience">): Promise<Metadata> {
  return buildMetadata((await params).locale, "experience");
}

export default async function ExperiencePage({ params }: PageProps<"/[locale]/experience">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <>
      <PageHeader eyebrow={t("experience.eyebrow")} title={t("experience.title")} body={t("experience.body")} image="gizaGolden" />

      <section className="py-20 md:py-28" id="d1">
        <span id="d2" className="sr-only" /><span id="d3" className="sr-only" />
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <SectionHeading title={t("experience.explorerTitle")} body={t("experience.explorerHint")} />
            <Legend />
          </div>
          <JourneyExplorer />
        </div>
      </section>

      <EraTimeline />

      <section className="py-20 md:py-28">
        <div className="container-page">
          <SectionHeading eyebrow={t("home.mapEyebrow")} title={t("home.mapTitle")} body={t("home.mapBody")} className="mb-12" />
          <RouteMap />
        </div>
      </section>

      {/* Day III at sunset — real-time 3D scene */}
      <section className="relative h-[80svh] min-h-[32rem] overflow-hidden bg-obsidian text-ivory">
        <LazyScene scene="nile" fallback="felucca" className="absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/40" />
        <div className="container-page relative flex h-full items-end pb-16">
          <Reveal className="max-w-xl">
            <p className="eyebrow eyebrow-light">{t("days.d3.label")} · 18:00</p>
            <h2 className="h-section mt-4">{t("stops.felucca.title")}</h2>
            <p className="lead mt-4 !text-limestone/85">{t("stops.felucca.details")}</p>
          </Reveal>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-page"><PackageCards /></div>
      </section>
      <CtaBand />
    </>
  );
}
