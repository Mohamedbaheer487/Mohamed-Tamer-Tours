import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="container-page flex min-h-[80svh] flex-col items-start justify-center pt-24">
      <p className="eyebrow">404</p>
      <h1 className="h-section mt-4 max-w-xl">{t("title")}</h1>
      <p className="lead mt-4">{t("body")}</p>
      <Link href="/" className="btn btn-primary mt-8">{t("cta")}</Link>
    </section>
  );
}
