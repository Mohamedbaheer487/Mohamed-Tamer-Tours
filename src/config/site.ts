/** Central business configuration. Prices are the single source of truth. */
export const siteConfig = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  email: "mt3408121@gmail.com",
  whatsapp: "201158033096", // international format, no "+"
  phoneDisplay: "+20 115 803 3096",
  city: "Cairo",
  country: "EG",
  geo: { lat: 30.0444, lng: 31.2357 },
} as const;

export const pricing = {
  currency: "EUR",
  standard: 380,
  mealsUpgrade: 85,
  get upgrade() { return this.standard + this.mealsUpgrade; }, // 465
  basedOnTravelers: 2,
} as const;

export type PackageId = "standard" | "upgrade" | "custom";

export function whatsappUrl(text?: string) {
  return `https://wa.me/${siteConfig.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
