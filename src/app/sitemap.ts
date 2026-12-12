import type { MetadataRoute } from "next";
import { routing, localeMeta } from "@/i18n/routing";
import { localizedUrl, pagePaths } from "@/lib/seo";

/** Every page in every language, each entry listing its hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(pagePaths).flatMap((path) =>
    routing.locales.map((locale) => ({
      url: localizedUrl(locale, path),
      lastModified: new Date("2026-12-12"),
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : ["/experience", "/packages", "/plan"].includes(path) ? 0.9 : 0.6,
      alternates: {
        languages: {
          ...Object.fromEntries(routing.locales.map((l) => [localeMeta[l].hreflang, localizedUrl(l, path)])),
          "x-default": localizedUrl(routing.defaultLocale, path),
        },
      },
    })),
  );
}
