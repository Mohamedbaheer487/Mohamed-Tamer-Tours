import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, isRtl } from "@/i18n/routing";
import { serif, sans, arabicSerif, arabicSans } from "@/lib/fonts";
import { siteConfig } from "@/config/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Concierge } from "@/components/layout/Concierge";
import { MobileCta } from "@/components/layout/MobileCta";
import { BusinessJsonLd } from "@/components/seo/JsonLd";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: t("siteName"), template: `%s | ${t("brand")}` },
    description: t("home.description"),
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#151311",
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("nav");
  const rtl = isRtl(locale);
  const fontVars = [serif.variable, sans.variable, rtl ? `${arabicSerif.variable} ${arabicSans.variable}` : ""].join(" ");

  return (
    <html lang={locale} dir={rtl ? "rtl" : "ltr"} className={`${fontVars} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:bg-obsidian focus:px-4 focus:py-2 focus:text-ivory">
            {t("skip")}
          </a>
          <Header />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
          <MobileCta />
          <Concierge />
        </NextIntlClientProvider>
        <BusinessJsonLd locale={locale} />
      </body>
    </html>
  );
}
