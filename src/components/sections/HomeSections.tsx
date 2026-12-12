import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { days } from "@/content/journey";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export async function Intro() {
  const t = await getTranslations("home");
  const pillars = t.raw("pillars") as { title: string; body: string }[];
  return (
    <section className="py-20 md:py-36">
      <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-6">
          <SectionHeading eyebrow={t("introEyebrow")} title={t("introTitle")} body={t("introBody")} />
          <ol className="mt-12 space-y-8">
            {pillars.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 100} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-sand pt-6">
                <span className="font-serif text-2xl text-gold">{["I", "II", "III"][i]}</span>
                <div>
                  <h3 className="font-serif text-2xl">{p.title}</h3>
                  <p className="mt-2 text-stone">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
        <div className="relative hidden min-h-[36rem] lg:col-span-6 lg:block">
          <Reveal className="absolute end-0 top-0 h-[78%] w-[72%]"><Photo k="sphinx" sizes="35vw" className="h-full w-full" /></Reveal>
          <Reveal delay={200} className="absolute bottom-0 start-0 h-[48%] w-[52%] border-8 border-ivory"><Photo k="gemInterior" sizes="25vw" className="h-full w-full" /></Reveal>
        </div>
      </div>
    </section>
  );
}

export async function DayCards() {
  const t = await getTranslations();
  return (
    <section className="bg-obsidian py-20 text-ivory md:py-32">
      <div className="container-page">
        <SectionHeading light eyebrow={t("home.journeyEyebrow")} title={t("home.journeyTitle")} body={t("home.journeyBody")} />
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {days.map((d, i) => (
            <Reveal key={d.id} delay={i * 120}>
              <Link href={`/experience#${d.id}`} className="group relative block aspect-[3/4] overflow-hidden">
                <Photo k={d.hero} sizes="(min-width:768px) 33vw, 100vw" className="!absolute inset-0" imgClassName="transition-transform duration-[1800ms] ease-[var(--ease-luxe)] group-hover:scale-105" credit={false} />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <p className="eyebrow eyebrow-light">{t(`days.${d.id}.label`)}</p>
                  <h3 className="mt-3 font-serif text-3xl">{t(`days.${d.id}.theme`)}</h3>
                  <p className="mt-2 text-sm text-limestone/80">{t(`days.${d.id}.title`)}</p>
                  <span className="mt-6 inline-flex items-center gap-3 text-[0.65rem] tracking-[0.24em] uppercase text-gold-soft [html[lang=ar]_&]:tracking-normal">
                    {t("common.learnMore")}<span className="h-px w-8 bg-gold-soft transition-all duration-700 group-hover:w-14" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function Comfort() {
  const t = await getTranslations("home");
  const steps = t.raw("steps") as { title: string; body: string }[];
  return (
    <section className="py-20 md:py-32">
      <div className="container-page grid gap-14 lg:grid-cols-2 lg:items-center">
        <Reveal className="relative aspect-[4/3] overflow-hidden"><Photo k="gizaDusk" sizes="(min-width:1024px) 50vw, 100vw" className="h-full w-full" /></Reveal>
        <div>
          <SectionHeading eyebrow={t("comfortEyebrow")} title={t("comfortTitle")} body={t("comfortBody")} />
          <div className="mt-12">
            <p className="eyebrow">{t("stepsEyebrow")}</p>
            <ol className="mt-6 grid gap-6 sm:grid-cols-3">
              {steps.map((s, i) => (
                <Reveal as="li" key={s.title} delay={i * 100}>
                  <span className="font-serif text-4xl text-gold">{["I", "II", "III"][i]}</span>
                  <h3 className="mt-2 font-serif text-xl">{s.title}</h3>
                  <p className="mt-2 text-sm text-stone">{s.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
