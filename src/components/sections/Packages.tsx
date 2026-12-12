import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pricing } from "@/config/site";
import { formatEuro, cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";
import { JourneyCalculator } from "./JourneyCalculator";

function Check({ muted }: { muted?: boolean }) {
  return <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className={cn("mt-1 shrink-0", muted ? "text-gold-soft" : "text-bronze")}><path d="M2 7.5l3 3L12 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>;
}

/** Two package cards. The standard package leads; the upgrade is presented as its refinement. */
export async function PackageCards() {
  const t = await getTranslations("packages");
  const tc = await getTranslations("common");
  const locale = await getLocale();
  const included = t.raw("included") as string[];
  const extras = t.raw("upgradeExtras") as string[];
  const std = formatEuro(pricing.standard, locale);
  const upg = formatEuro(pricing.upgrade, locale);

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
      <Reveal className="card relative flex flex-col p-8 md:p-12">
        <p className="eyebrow">{t("standard.short")}</p>
        <h3 className="h-card mt-3">{t("standard.name")}</h3>
        <p className="mt-8 flex items-baseline gap-3">
          <span className="font-serif text-6xl leading-none md:text-7xl">{std}</span>
          <span className="text-sm text-stone">{tc("perPerson")}</span>
        </p>
        <p className="mt-6 text-stone">{t("standard.summary")}</p>
        <div className="rule my-8" />
        <ul className="flex-1 space-y-3 text-sm">
          {included.map((i) => (<li key={i} className="flex gap-3"><Check />{i}</li>))}
        </ul>
        <Link href={{ pathname: "/plan", query: { package: "standard" } }} className="btn btn-primary mt-10 w-full">{t("choose")}</Link>
      </Reveal>

      <Reveal delay={120} className="relative flex flex-col overflow-hidden bg-obsidian p-8 text-ivory grain md:p-12">
        <span className="absolute end-6 top-6 border border-gold/60 px-3 py-1 text-[0.6rem] tracking-[0.25em] uppercase text-gold-soft">{t("upgrade.badge")}</span>
        <p className="eyebrow eyebrow-light">{t("upgrade.short")}</p>
        <h3 className="h-card mt-3 max-w-sm pe-20">{t("upgrade.name")}</h3>
        <p className="mt-8 flex items-baseline gap-3">
          <span className="font-serif text-6xl leading-none text-gold-soft md:text-7xl">{upg}</span>
          <span className="text-sm text-sand">{tc("perPerson")}</span>
        </p>
        <p className="mt-3 text-xs tracking-wide text-sand">{t("upgrade.formula", { standard: std, upgrade: formatEuro(pricing.mealsUpgrade, locale) })}</p>
        <p className="mt-6 text-limestone/85">{t("upgrade.summary")}</p>
        <div className="my-8 h-px bg-white/15" />
        <ul className="space-y-3 text-sm">
          {extras.map((i) => (<li key={i} className="flex gap-3 text-ivory"><Check muted /><strong className="font-medium">{i}</strong></li>))}
          <li className="flex gap-3 text-limestone/75"><Check muted />{t("standard.name")} — {std}</li>
        </ul>
        <div className="flex-1" />
        <Link href={{ pathname: "/plan", query: { package: "upgrade" } }} className="btn btn-gold mt-10 w-full">{t("choose")}</Link>
      </Reveal>
    </div>
  );
}

export async function PackagesSection({ withCalculator = true }: { withCalculator?: boolean }) {
  const t = await getTranslations("packages");
  const tc = await getTranslations("common");
  return (
    <section id="packages" className="bg-limestone/60 py-20 md:py-32">
      <div className="container-page">
        <Reveal className="mb-12 max-w-2xl md:mb-16">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 className="h-section mt-4">{t("title")}</h2>
          <p className="lead mt-5">{t("body")}</p>
        </Reveal>
        <PackageCards />
        <p className="mt-8 text-center text-sm text-stone">{tc("basedOnTwo")} {tc("noHiddenFees")}</p>
        {withCalculator && <div className="mt-16"><JourneyCalculator /></div>}
        <p className="mt-10 text-center text-sm">
          <Link href={{ pathname: "/plan", query: { package: "custom" } }} className="underline decoration-gold underline-offset-4 hover:text-bronze">{tc("customQuote")}</Link>
        </p>
      </div>
    </section>
  );
}

export async function MealsUpgrade() {
  const t = await getTranslations("packages");
  const locale = await getLocale();
  const v = { standard: formatEuro(pricing.standard, locale), upgrade: formatEuro(pricing.mealsUpgrade, locale), total: formatEuro(pricing.upgrade, locale) };
  return (
    <section className="py-20 md:py-32">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">{t("mealsEyebrow")}</p>
          <h2 className="h-section mt-4">{t("mealsTitle", v)}</h2>
          <p className="lead mt-6">{t("mealsBody", v)}</p>
          {/* Visual equation: 380 + 85 = 465 */}
          <div className="mt-10 flex items-center gap-4 font-serif text-3xl md:text-4xl" dir="ltr" aria-hidden>
            <span>{v.standard}</span><span className="text-gold">+</span><span>{v.upgrade}</span><span className="text-gold">=</span><span className="text-bronze">{v.total}</span>
          </div>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
          <Reveal className="card p-8">
            <p className="eyebrow">{t("brunchTitle")}</p>
            <p className="mt-4 font-serif text-xl leading-snug">{t("brunchBody")}</p>
          </Reveal>
          <Reveal delay={100} className="card p-8">
            <p className="eyebrow">{t("dinnerTitle")}</p>
            <p className="mt-4 font-serif text-xl leading-snug">{t("dinnerBody")}</p>
          </Reveal>
          <Reveal delay={200} className="sm:col-span-2">
            <ul className="space-y-3 border-s border-gold/60 ps-6 text-sm text-stone">
              {(t.raw("mealsNotes") as string[]).map((n) => (<li key={n}>{n}</li>))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export async function CompareTable() {
  const t = await getTranslations("packages");
  const included = t.raw("included") as string[];
  const extras = t.raw("upgradeExtras") as string[];
  const rows: [string, boolean, boolean][] = [...included.map((i) => [i, true, true] as [string, boolean, boolean]), ...extras.map((e) => [e, false, true] as [string, boolean, boolean])];
  const Mark = ({ on }: { on: boolean }) => on
    ? <span className="inline-flex items-center gap-2 text-bronze"><Check /><span className="sr-only">{t("yes")}</span></span>
    : <span className="text-stone/60" aria-label={t("no")}>—</span>;
  return (
    <section className="py-20 md:py-28">
      <div className="container-page">
        <h2 className="h-section">{t("compareTitle")}</h2>
        <div className="mt-10 overflow-x-auto">
          <table className="w-full table-fixed border-collapse text-sm">
            <thead>
              <tr className="border-b border-sandstone text-start">
                <th scope="col" className="py-4 pe-4 text-start font-normal text-stone">{t("compareFeature")}</th>
                <th scope="col" className="w-[5.5rem] py-4 text-center font-serif text-base font-medium sm:w-36 sm:text-lg">{t("standard.short")}</th>
                <th scope="col" className="w-[5.5rem] bg-obsidian py-4 text-center font-serif text-base font-medium text-ivory sm:w-36 sm:text-lg">{t("upgrade.short")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, a, b]) => (
                <tr key={label} className="border-b border-sand/60">
                  <th scope="row" className="py-4 pe-4 text-start font-normal">{label}</th>
                  <td className="text-center"><Mark on={a} /></td>
                  <td className="bg-limestone/60 text-center"><Mark on={b} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export async function CustomQuote() {
  const t = await getTranslations("packages");
  return (
    <section className="pb-24">
      <div className="container-page">
        <Reveal className="flex flex-col items-start justify-between gap-8 border border-sandstone p-8 md:flex-row md:items-center md:p-12">
          <div className="max-w-xl">
            <h2 className="h-card">{t("customTitle")}</h2>
            <p className="mt-3 text-stone">{t("customBody")}</p>
          </div>
          <Link href={{ pathname: "/plan", query: { package: "custom" } }} className="btn btn-ghost"><span>{t("customCta")}</span></Link>
        </Reveal>
      </div>
    </section>
  );
}
