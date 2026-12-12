import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing, localeMeta, type Locale } from "@/i18n/routing";
import { siteConfig } from "@/config/site";

/** Absolute URL for a path in a given locale (English has no prefix). */
export function localizedUrl(locale: string, path = "/") {
  const clean = path === "/" ? "" : path;
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  return `${siteConfig.url}${prefix}${clean}` || siteConfig.url;
}

export type PageKey =
  | "home" | "experience" | "itinerary" | "packages" | "about" | "gallery" | "faq" | "plan" | "privacy" | "terms" | "cancellation";

export const pagePaths: Record<PageKey, string> = {
  home: "/", experience: "/experience", itinerary: "/itinerary", packages: "/packages", about: "/about",
  gallery: "/gallery", faq: "/faq", plan: "/plan", privacy: "/privacy", terms: "/terms", cancellation: "/cancellation",
};

export async function buildMetadata(locale: string, page: PageKey): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta" });
  const path = pagePaths[page];
  const title = t(`${page}.title`);
  const description = t(`${page}.description`);
  const languages: Record<string, string> = Object.fromEntries(
    routing.locales.map((l) => [localeMeta[l].hreflang, localizedUrl(l, path)]),
  );
  languages["x-default"] = localizedUrl(routing.defaultLocale, path);
  return {
    title: page === "home" ? { absolute: `${title} | ${t("brand")}` } : title,
    description,
    keywords: t("keywords"),
    alternates: { canonical: localizedUrl(locale, path), languages },
    openGraph: {
      type: "website",
      siteName: t("siteName"),
      title,
      description,
      url: localizedUrl(locale, path),
      locale: localeMeta[locale as Locale].ogLocale,
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => localeMeta[l].ogLocale),
      images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: t("siteName") }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/images/og.jpg"] },
  };
}
