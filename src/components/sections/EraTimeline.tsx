import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";

/** "Five thousand years in three days": the journey's sites in historical order. */
export async function EraTimeline() {
  const t = await getTranslations("experience");
  const eras = t.raw("eras") as { period: string; name: string; day: number }[];
  return (
    <section className="relative overflow-hidden bg-obsidian py-20 text-ivory grain md:py-32">
      <div className="container-page relative">
        <Reveal className="max-w-2xl">
          <h2 className="h-section">{t("eraTitle")}</h2>
          <p className="lead mt-5 !text-limestone/80">{t("eraBody")}</p>
        </Reveal>
        <ol className="mt-16 flex snap-x snap-mandatory gap-0 overflow-x-auto pb-6 [scrollbar-width:thin]">
          {eras.map((e, i) => (
            <Reveal as="li" key={e.name} delay={i * 80} className="relative w-56 shrink-0 snap-start pe-6 md:w-auto md:flex-1">
              <span className="absolute inset-x-0 top-[0.4rem] h-px bg-white/20" aria-hidden />
              <span className="relative block h-3 w-3 rotate-45 border border-gold bg-obsidian" aria-hidden />
              <p className="mt-6 text-[0.65rem] tracking-[0.2em] uppercase text-gold-soft [html[lang=ar]_&]:tracking-normal" dir="auto">{e.period}</p>
              <p className="mt-2 font-serif text-xl leading-snug">{e.name}</p>
              <p className="mt-2 text-xs text-sand">{["I", "II", "III"][e.day - 1]}</p>
            </Reveal>
          ))}
        </ol>
        <p className="mt-6 text-xs text-stone">{t("eraNote")}</p>
      </div>
    </section>
  );
}
