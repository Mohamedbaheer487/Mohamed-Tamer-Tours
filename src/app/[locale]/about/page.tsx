import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/sections/CtaBand";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  return buildMetadata((await params).locale, "about");
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const principles = t.raw("principles") as { title: string; body: string }[];
  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} body={t("lead")} image="khan" />
      <section className="py-20 md:py-32">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <Reveal className="space-y-6 text-lg leading-relaxed lg:col-span-6">
            <p className="font-serif text-3xl leading-snug">{t("lead")}</p>
            <p className="text-stone">{t("body")}</p>
            <p className="text-stone">{t("body2")}</p>
          </Reveal>
          <Reveal delay={150} className="lg:col-span-5 lg:col-start-8">
            <Photo k="coptic" sizes="(min-width:1024px) 40vw, 100vw" className="aspect-[4/5]" />
          </Reveal>
        </div>
      </section>
      <section className="bg-obsidian py-20 text-center text-ivory md:py-28">
        <Reveal className="container-page max-w-3xl">
          <p className="eyebrow eyebrow-light">{t("philosophyTitle")}</p>
          <blockquote className="mt-6 font-serif text-3xl italic leading-snug md:text-5xl">“{t("philosophy")}”</blockquote>
        </Reveal>
      </section>
      <section className="py-20 md:py-28">
        <div className="container-page">
          <h2 className="h-section">{t("principlesTitle")}</h2>
          <div className="mt-12 grid gap-px bg-sand sm:grid-cols-2">
            {principles.map((p, i) => (
              <Reveal key={p.title} delay={i * 80} className="bg-ivory p-8 md:p-10">
                <span className="font-serif text-3xl text-gold">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 font-serif text-2xl">{p.title}</h3>
                <p className="mt-3 text-stone">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
