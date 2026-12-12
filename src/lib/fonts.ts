import { Cormorant_Garamond, Manrope, Amiri, IBM_Plex_Sans_Arabic } from "next/font/google";

export const serif = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const sans = Manrope({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

// Arabic: a classical Naskh serif for headlines, a clean modern sans for text.
export const arabicSerif = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-ar-serif",
  display: "swap",
  preload: false,
});

export const arabicSans = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-ar-sans",
  display: "swap",
  preload: false,
});
