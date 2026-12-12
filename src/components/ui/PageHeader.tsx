import Image from "next/image";
import type { ImageKey } from "@/content/journey";
import { img } from "@/content/images";

/** Cinematic header for inner pages. */
export function PageHeader({ eyebrow, title, body, image }: { eyebrow: string; title: string; body?: string; image: ImageKey }) {
  const i = img[image];
  return (
    <header className="relative flex min-h-[62svh] items-end overflow-hidden bg-obsidian pb-14 pt-32 text-ivory md:min-h-[70svh] md:pb-20">
      <Image src={i.src} alt={i.alt} fill priority sizes="100vw" className="kenburns object-cover opacity-80" style={{ objectPosition: i.position }} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(21,19,17,.55)_0%,rgba(21,19,17,.15)_45%,rgba(21,19,17,.85)_100%)]" />
      <div className="container-page relative">
        <p className="eyebrow eyebrow-light fade-up">{eyebrow}</p>
        <h1 className="h-display mt-4 max-w-4xl fade-up [animation-delay:120ms]">{title}</h1>
        {body && <p className="lead mt-5 max-w-2xl !text-limestone/90 fade-up [animation-delay:240ms]">{body}</p>}
      </div>
    </header>
  );
}
