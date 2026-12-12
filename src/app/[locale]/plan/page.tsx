import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { siteConfig, whatsappUrl, type PackageId } from "@/config/site";
import { InquiryWizard } from "@/components/forms/InquiryWizard";
import { Photo } from "@/components/ui/Photo";

export async function generateMetadata({ params }: PageProps<"/[locale]/plan">): Promise<Metadata> {
  return buildMetadata((await params).locale, "plan");
}

export default async function PlanPage({ params, searchParams }: PageProps<"/[locale]/plan">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const pkg = (["standard", "upgrade", "custom"] as const).find((p) => p === sp.package) as PackageId | undefined;
  const travelers = Number(sp.travelers);
  const t = await getTranslations("plan");
  const tc = await getTranslations("common");
  return (
    <section className="pb-24 pt-32 md:pt-40">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1 className="h-section mt-4">{t("title")}</h1>
          <p className="lead mt-5">{t("body")}</p>
          <Photo k="felucca" sizes="30vw" className="mt-10 hidden aspect-[4/5] lg:block" />
          <div className="mt-8 border-t border-sand pt-6">
            <p className="font-serif text-xl">{t("asideTitle")}</p>
            <p className="mt-2 text-sm text-stone">{t("asideBody")}</p>
            <div className="mt-4 flex flex-col gap-2 text-sm">
              <a href={whatsappUrl(tc("whatsappGreeting"))} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4" dir="ltr">WhatsApp · {siteConfig.phoneDisplay}</a>
              <a href={`mailto:${siteConfig.email}`} className="break-all underline underline-offset-4">{siteConfig.email}</a>
            </div>
            <p className="mt-6 text-xs text-stone">{t("privacyNote")}</p>
          </div>
        </div>
        <div className="lg:col-span-8">
          <InquiryWizard initialPackage={pkg} initialTravelers={Number.isInteger(travelers) && travelers > 0 && travelers <= 30 ? travelers : undefined} />
        </div>
      </div>
    </section>
  );
}
