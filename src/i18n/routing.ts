import { defineRouting } from "next-intl/routing";

export const locales = ["en", "fr", "de", "es", "it", "pl", "pt", "ar"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  // English lives at "/", other languages at "/fr", "/de"…
  localePrefix: "as-needed",
  // Never redirect based on location; the browser language is only used
  // on a first visit, and a manual choice is remembered in a cookie.
  localeDetection: true,
});

export const rtlLocales: readonly Locale[] = ["ar"];
export const isRtl = (l: string) => rtlLocales.includes(l as Locale);

/** Native names and indicators for the language selector. */
export const localeMeta: Record<Locale, { native: string; short: string; flag: string; hreflang: string; ogLocale: string }> = {
  en: { native: "English", short: "EN", flag: "🇬🇧", hreflang: "en", ogLocale: "en_GB" },
  fr: { native: "Français", short: "FR", flag: "🇫🇷", hreflang: "fr", ogLocale: "fr_FR" },
  de: { native: "Deutsch", short: "DE", flag: "🇩🇪", hreflang: "de", ogLocale: "de_DE" },
  es: { native: "Español", short: "ES", flag: "🇪🇸", hreflang: "es", ogLocale: "es_ES" },
  it: { native: "Italiano", short: "IT", flag: "🇮🇹", hreflang: "it", ogLocale: "it_IT" },
  pl: { native: "Polski", short: "PL", flag: "🇵🇱", hreflang: "pl", ogLocale: "pl_PL" },
  pt: { native: "Português", short: "PT", flag: "🇵🇹", hreflang: "pt", ogLocale: "pt_PT" },
  ar: { native: "العربية", short: "AR", flag: "🇸🇦", hreflang: "ar", ogLocale: "ar_EG" },
};
