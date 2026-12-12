/** Join class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Locale-aware euro formatting without decimals (e.g. €380, 380 €). */
export function formatEuro(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-latn" : locale, {
    style: "currency", currency: "EUR", maximumFractionDigits: 0,
  }).format(value);
}
