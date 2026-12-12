import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/sections/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[locale]/cancellation">): Promise<Metadata> {
  return buildMetadata((await params).locale, "cancellation");
}

export default async function Page({ params }: PageProps<"/[locale]/cancellation">) {
  setRequestLocale((await params).locale);
  return <LegalPage doc="cancellation" />;
}
