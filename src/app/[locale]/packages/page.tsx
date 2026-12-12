import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { PackagesSection, MealsUpgrade, CompareTable, CustomQuote } from "@/components/sections/Packages";
import { FaqList } from "@/components/sections/FaqList";

export async function generateMetadata({ params }: PageProps<"/[locale]/packages">): Promise<Metadata> {
  return buildMetadata((await params).locale, "packages");
}

export default async function PackagesPage({ params }: PageProps<"/[locale]/packages">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("packages");
  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} body={t("body")} image="giza" />
      <PackagesSection />
      <MealsUpgrade />
      <CompareTable />
      <CustomQuote />
      <section className="pb-24"><div className="container-page max-w-4xl"><FaqList limit={4} searchable={false} /></div></section>
    </>
  );
}
