import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/sections/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  return buildMetadata((await params).locale, "privacy");
}

export default async function Page({ params }: PageProps<"/[locale]/privacy">) {
  setRequestLocale((await params).locale);
  return <LegalPage doc="privacy" />;
}
