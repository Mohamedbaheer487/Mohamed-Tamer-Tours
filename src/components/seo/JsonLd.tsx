import { getTranslations } from "next-intl/server";
import { siteConfig, pricing } from "@/config/site";
import { localizedUrl } from "@/lib/seo";

/** TravelAgency + TouristTrip structured data. */
export async function BusinessJsonLd({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "meta" });
  const tp = await getTranslations({ locale, namespace: "packages" });
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "TravelAgency",
      name: t("siteName"),
      url: localizedUrl(locale),
      email: siteConfig.email,
      telephone: `+${siteConfig.whatsapp}`,
      image: `${siteConfig.url}/images/og.jpg`,
      address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" },
      geo: { "@type": "GeoCoordinates", latitude: siteConfig.geo.lat, longitude: siteConfig.geo.lng },
      areaServed: ["Cairo", "Giza", "Saqqara"],
      priceRange: `€${pricing.standard}–€${pricing.upgrade}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      name: t("home.title"),
      description: t("home.description"),
      touristType: "Private travelers",
      itinerary: ["Giza Pyramids", "Great Sphinx", "Grand Egyptian Museum", "Citadel of Saladin", "Coptic Cairo", "National Museum of Egyptian Civilization", "Khan el-Khalili", "Saqqara", "Memphis", "Nile felucca"].map((name) => ({ "@type": "TouristAttraction", name })),
      offers: [
        { "@type": "Offer", name: tp("standard.name"), price: pricing.standard, priceCurrency: "EUR", url: localizedUrl(locale, "/packages") },
        { "@type": "Offer", name: tp("upgrade.name"), price: pricing.upgrade, priceCurrency: "EUR", url: localizedUrl(locale, "/packages") },
      ],
    },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
