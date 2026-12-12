"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { days, places, type PlaceId } from "@/content/journey";
import { img } from "@/content/images";
import { cn } from "@/lib/utils";

// Map bounds (WGS84) and an equirectangular projection corrected for latitude.
const B = { n: 30.072, s: 29.825, w: 31.095, e: 31.3 };
const K = Math.cos((30 * Math.PI) / 180);
const W = 1000 * ((B.e - B.w) * K) / (B.n - B.s);
const H = 1000;
const project = (lat: number, lng: number) => ({ x: ((lng - B.w) / (B.e - B.w)) * W, y: ((B.n - lat) / (B.n - B.s)) * H });

// Approximate course of the Nile through Greater Cairo (illustrative).
const NILE: [number, number][] = [
  [30.072, 31.236], [30.06, 31.224], [30.048, 31.226], [30.036, 31.229], [30.022, 31.226], [30.008, 31.229],
  [29.99, 31.233], [29.97, 31.244], [29.95, 31.252], [29.925, 31.259], [29.9, 31.264], [29.87, 31.27], [29.845, 31.276], [29.825, 31.279],
];

const DAY_COLORS = { 1: "#a88a52", 2: "#85583a", 3: "#6b7f8c" } as const;

/** Route order per day for the dotted itinerary lines (illustrative). */
const ROUTES: Record<1 | 2 | 3, PlaceId[]> = {
  1: ["giza", "sphinx", "gem"],
  2: ["citadel", "coptic", "nmec", "khan", "muizz"],
  3: ["saqqara", "memphis", "nile"],
};

export function RouteMap() {
  const t = useTranslations();
  const [day, setDay] = useState<0 | 1 | 2 | 3>(0);
  const [selected, setSelected] = useState<PlaceId>("giza");
  const place = places.find((p) => p.id === selected)!;
  const photo = place.image ? img[place.image] : null;
  const stop = days.flatMap((d) => d.stops.map((s) => ({ ...s, day: d.n }))).find((s) => s.id === place.stop)!;

  const nilePath = useMemo(() => NILE.map(([la, ln], i) => { const p = project(la, ln); return `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(" "), []);
  const routePath = (d: 1 | 2 | 3) => ROUTES[d].map((id, i) => { const p = places.find((x) => x.id === id)!; const q = project(p.lat, p.lng); return `${i ? "L" : "M"}${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join(" ");
  const label = (x: number, y: number, text: string) => (
    <text x={x} y={y} className="fill-stone/70 font-serif" fontSize="26" letterSpacing="6" textAnchor="middle">{text.toUpperCase()}</text>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      {/* Map plane, tilted for depth */}
      <div className="lg:col-span-7">
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label={t("places.allDays")}>
          {([0, 1, 2, 3] as const).map((d) => (
            <button key={d} type="button" aria-pressed={day === d} onClick={() => setDay(d)}
              className={cn("border px-3 py-1.5 text-xs tracking-[0.12em] uppercase transition-colors [html[lang=ar]_&]:tracking-normal", day === d ? "border-obsidian bg-obsidian text-ivory" : "border-sandstone hover:bg-limestone")}>
              {d === 0 ? t("places.allDays") : t("common.day", { n: d })}
            </button>
          ))}
        </div>
        <div className="[perspective:1600px]" dir="ltr">
          <div className="relative mx-auto max-w-[34rem] transition-transform duration-1000 ease-[var(--ease-luxe)] md:[transform:rotateX(24deg)_rotateZ(-4deg)] md:[transform-style:preserve-3d]">
            <svg viewBox={`0 0 ${W.toFixed(0)} ${H}`} className="block h-auto w-full drop-shadow-[0_40px_50px_rgba(21,19,17,.18)]" role="img" aria-label={t("home.mapTitle")}>
              <defs>
                <linearGradient id="desert" x1="0" x2="1">
                  <stop offset="0" stopColor="#e6d3b0" /><stop offset=".55" stopColor="#efe4cf" /><stop offset="1" stopColor="#ebe2d2" />
                </linearGradient>
                <pattern id="contour" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M0 20 Q10 14 20 20 T40 20" fill="none" stroke="#c8b28c" strokeOpacity=".25" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width={W} height={H} fill="url(#desert)" />
              <rect width={W * 0.45} height={H} fill="url(#contour)" />
              {/* Cultivated valley along the river (illustrative) */}
              <path d={nilePath} fill="none" stroke="#c9cfae" strokeOpacity=".55" strokeWidth="90" strokeLinecap="round" strokeLinejoin="round" />
              <path d={nilePath} fill="none" stroke="#7d97a6" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
              {label(project(30.0, 31.16).x, project(30.0, 31.16).y - 150, "Giza")}
              {label(project(30.055, 31.29).x - 20, project(30.055, 31.29).y - 40, "Cairo")}
              {label(project(29.86, 31.19).x - 30, project(29.86, 31.19).y + 100, "Saqqara")}
              <text x={project(29.95, 31.258).x + 30} y={project(29.95, 31.258).y} className="fill-[#5d7685] italic font-serif" fontSize="22">Nile</text>

              {([1, 2, 3] as const).map((d) => (
                <path key={d} d={routePath(d)} fill="none" stroke={DAY_COLORS[d]} strokeWidth="3.5" strokeDasharray="2 10" strokeLinecap="round"
                  className="transition-opacity duration-500" opacity={day === 0 || day === d ? 0.95 : 0.12} />
              ))}
            </svg>

            {places.map((p) => {
              const q = project(p.lat, p.lng);
              const dim = day !== 0 && day !== p.day;
              const active = selected === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelected(p.id)}
                  aria-pressed={active}
                  aria-label={t(`places.${p.id}`)}
                  className={cn("group absolute -translate-x-1/2 -translate-y-full transition-opacity duration-500", dim && "pointer-events-none opacity-15")}
                  style={{ left: `${(q.x / W) * 100}%`, top: `${(q.y / H) * 100}%` }}
                >
                  <span className="flex flex-col items-center md:[transform:rotateZ(4deg)_rotateX(-24deg)] md:origin-bottom">
                    <span className={cn("whitespace-nowrap px-2 py-0.5 text-[0.6rem] tracking-wide transition-all", active ? "bg-obsidian text-ivory" : "bg-ivory/85 text-ink opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100")}>
                      {t(`places.${p.id}`)}
                    </span>
                    <span className="h-5 w-px bg-obsidian/60" />
                    <span className={cn("h-3 w-3 rotate-45 border-2 border-ivory shadow transition-transform", active && "scale-150")} style={{ background: DAY_COLORS[p.day] }} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-6 text-xs text-stone">{t("places.mapNote")}</p>
      </div>

      {/* Selected place */}
      <div className="lg:col-span-5" aria-live="polite">
        <article key={place.id} className="card overflow-hidden fade-up">
          {photo ? (
            <div className="relative aspect-[16/10] bg-limestone">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width:1024px) 35vw, 100vw" className="object-cover" style={{ objectPosition: photo.position }} />
              {photo.credit && <span className="absolute bottom-0 end-0 bg-obsidian/45 px-2 py-0.5 text-[0.55rem] text-ivory/80" dir="ltr">© {photo.credit} · {photo.license}</span>}
            </div>
          ) : (
            <div className="relative flex aspect-[16/10] items-end overflow-hidden bg-obsidian p-7 grain" aria-hidden>
              <svg viewBox="0 0 200 120" className="absolute inset-0 h-full w-full text-gold/30" preserveAspectRatio="xMidYMax slice"><path d="M0 120V80h20V60h10V40l10-15 10 15v20h10V45a25 25 0 0 1 50 0v15h10V40l10-15 10 15v20h10v20h30v40Z" fill="currentColor" /></svg>
              <span className="relative font-serif text-3xl text-ivory/90">{t(`places.${place.id}`)}</span>
            </div>
          )}
          <div className="p-7">
            <p className="eyebrow" style={{ color: DAY_COLORS[place.day] }}>
              {t("common.day", { n: place.day })} · {t(`days.d${place.day}.theme`)} · <span dir="ltr">{stop.time}</span>
            </p>
            <h3 className="h-card mt-3">{t(`places.${place.id}`)}</h3>
            <p className="mt-3 text-stone">
              {place.id === "muizz" ? t("places.muizzBody") : place.id === "nile" ? t("places.nileBody") : t(`stops.${place.stop}.details`)}
            </p>
            <p className="mt-5 text-[0.7rem] text-stone/80" dir="ltr">
              {place.lat.toFixed(4)}° N, {place.lng.toFixed(4)}° E{place.approx ? ` (${t("common.approx")})` : ""}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
