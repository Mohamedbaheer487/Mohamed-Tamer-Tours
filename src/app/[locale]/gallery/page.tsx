import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { Gallery } from "@/components/sections/Gallery";
import { imageCredits } from "@/content/images";

export async function generateMetadata({ params }: PageProps<"/[locale]/gallery">): Promise<Metadata> {
  return buildMetadata((await params).locale, "gallery");
}

export default async function GalleryPage({ params }: PageProps<"/[locale]/gallery">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("gallery");
  const tf = await getTranslations("footer");
  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} body={t("body")} image="tutankhamun" />
      <section className="py-16 md:py-24"><div className="container-page"><Gallery /></div></section>
      <section id="credits" className="scroll-mt-24 border-t border-sand py-14">
        <div className="container-page">
          <h2 className="font-serif text-2xl">{tf("credits")}</h2>
          <p className="mt-2 text-sm text-stone">{t("note")}</p>
          <ul className="mt-6 grid gap-x-10 gap-y-2 text-xs text-stone sm:grid-cols-2" dir="ltr">
            {Object.entries(imageCredits).map(([k, c]) => (
              <li key={k}>
                {c.sourceUrl ? <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{c.file}</a> : c.file}
                {c.credit ? ` — © ${c.credit}` : ""}{c.license ? `, ${c.license}` : ""}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
