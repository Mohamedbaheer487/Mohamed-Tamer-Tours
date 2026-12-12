"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { use3dCapable, useInView } from "@/hooks/use3dCapable";
import { img } from "@/content/images";
import { cn } from "@/lib/utils";

const GizaScene = dynamic(() => import("@/components/three/GizaScene"), { ssr: false });

/**
 * Opening sequence. A sticky stage (100svh) inside a taller section; scrolling
 * drives the 3D camera and sun. Without WebGL (or with reduced motion) a
 * photograph of the plateau is shown instead.
 */
export function Hero() {
  const t = useTranslations("home");
  const tc = useTranslations("common");
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [p, setP] = useState(0);
  const [ready, setReady] = useState(false);
  const capable = use3dCapable();
  const inView = useInView(section, "0px");
  const [lowPower, setLowPower] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads device capabilities after hydration
    setLowPower(window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 4) < 6);
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = section.current;
        if (!el) return;
        const total = el.offsetHeight - window.innerHeight;
        const v = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / Math.max(1, total)));
        progress.current = v;
        setP(v);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => { if (capable) { const id = setTimeout(() => setReady(true), 900); return () => clearTimeout(id); } }, [capable]);

  const phase1 = Math.max(0, 1 - p / 0.35);
  const phase2 = Math.max(0, Math.min(1, (p - 0.45) / 0.2)) * Math.max(0, 1 - (p - 0.85) / 0.15);

  return (
    <section ref={section} className={cn("relative bg-obsidian", capable ? "h-[230svh]" : "h-[100svh]")} aria-label={t("title")}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Photographic base layer (also the no-WebGL fallback) */}
        <Image
          src={img.gizaGolden.src}
          alt={img.gizaGolden.alt}
          fill
          priority
          sizes="100vw"
          className={cn("kenburns object-cover transition-opacity duration-[1500ms]", capable && ready ? "opacity-0" : "opacity-100")}
        />
        {capable && (
          <div className={cn("absolute inset-0 transition-opacity duration-[1500ms]", ready ? "opacity-100" : "opacity-0")} aria-hidden>
            <GizaScene progress={progress} active={inView} lowPower={lowPower} />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(21,19,17,.55)_0%,rgba(21,19,17,.05)_35%,rgba(21,19,17,.1)_60%,rgba(21,19,17,.75)_100%)]" />

        {/* Phase 1: brand statement */}
        <div className="absolute inset-0 flex items-end pb-[14svh] sm:items-center sm:pb-0" style={{ opacity: phase1, transform: `translateY(${-p * 60}px)` }}>
          <div className="container-page text-ivory">
            <p className="eyebrow eyebrow-light fade-up">{t("eyebrow")}</p>
            <h1 className="h-display mt-5 max-w-3xl fade-up [animation-delay:150ms]">{t("title")}</h1>
            <p className="lead mt-6 max-w-xl !text-limestone/90 fade-up [animation-delay:300ms]">{t("subtitle")}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row fade-up [animation-delay:450ms]" style={{ pointerEvents: phase1 > 0.2 ? "auto" : "none" }}>
              <Link href="/plan" className="btn btn-gold">{tc("planCta")}</Link>
              <Link href="/experience" className="btn btn-ghost text-ivory"><span>{tc("exploreCta")}</span></Link>
            </div>
            <ul className="mt-10 hidden flex-wrap gap-x-8 gap-y-2 text-[0.7rem] tracking-[0.2em] uppercase text-sand sm:flex fade-up [animation-delay:600ms]">
              {(t.raw("heroFacts") as string[]).map((f) => (<li key={f} className="flex items-center gap-3"><span className="h-px w-5 bg-gold" />{f}</li>))}
            </ul>
          </div>
        </div>

        {/* Phase 2: the journey in one line (only with the scroll sequence) */}
        {capable && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(21,19,17,.55),transparent_65%)] text-center text-ivory" style={{ opacity: phase2 }}>
            <div className="container-page">
              <p className="eyebrow eyebrow-light">{t("journeyEyebrow")}</p>
              <p className="h-section mx-auto mt-4 max-w-2xl">{t("journeyTitle")}</p>
              <p className="lead mx-auto mt-4 max-w-lg !text-limestone/90">{t("journeyBody")}</p>
            </div>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-6 flex justify-center text-[0.6rem] tracking-[0.3em] uppercase text-sand" style={{ opacity: phase1 }}>
          <span className="flex flex-col items-center gap-3">{t("scroll")}<span className="h-10 w-px animate-pulse bg-gradient-to-b from-gold to-transparent" /></span>
        </div>
        {capable && !ready && <p className="sr-only">{tc("loading3d")}</p>}
      </div>
    </section>
  );
}
