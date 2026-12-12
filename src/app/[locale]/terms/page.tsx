import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/sections/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  return buildMetadata((await params).locale, "terms");
}

export default async function Page({ params }: PageProps<"/[locale]/terms">) {
  setRequestLocale((await params).locale);
  return <LegalPage doc="terms" />;
}
