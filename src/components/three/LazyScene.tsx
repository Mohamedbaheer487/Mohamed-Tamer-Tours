"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef } from "react";
import { use3dCapable, useInView } from "@/hooks/use3dCapable";
import type { ImageKey } from "@/content/journey";
import { img } from "@/content/images";

const scenes = {
  nile: dynamic(() => import("./NileScene"), { ssr: false }),
};

/** Loads a WebGL scene only near the viewport; shows a photograph otherwise. */
export function LazyScene({ scene, fallback, className }: { scene: keyof typeof scenes; fallback: ImageKey; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const capable = use3dCapable();
  const near = useInView(ref, "300px");
  const Scene = scenes[scene];
  const f = img[fallback];
  return (
    <div ref={ref} className={className}>
      {capable && near ? (
        <Scene active={near} />
      ) : (
        <Image src={f.src} alt={f.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: f.position }} />
      )}
    </div>
  );
}
