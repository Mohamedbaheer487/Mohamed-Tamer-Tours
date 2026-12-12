"use client";

import { useEffect, useState } from "react";

/**
 * Decides whether to render WebGL: requires WebGL support, no reduced-motion
 * preference and no data-saver. Returns null until known (render the fallback).
 */
export function use3dCapable() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch { webgl = false; }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser capability detection after hydration
    setOk(webgl && !reduced && !conn?.saveData);
  }, []);
  return ok;
}

/** True when the element is near the viewport (to pause rendering off-screen). */
export function useInView<T extends Element>(ref: React.RefObject<T | null>, rootMargin = "200px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
