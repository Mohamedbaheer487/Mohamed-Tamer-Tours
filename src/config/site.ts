/**
 * Central site configuration.
 * Placeholder values: replace once the website details are provided.
 */
export const siteConfig = {
  name: "Personal Website",
  description: "Personal website. Content coming soon.",
  // Set NEXT_PUBLIC_SITE_URL once a domain is chosen (used for SEO metadata).
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en",
} as const;

export type SiteConfig = typeof siteConfig;
