import { Barlow_Condensed, Inter, JetBrains_Mono } from "next/font/google";

/** Display / menu items — DESIGN.md §4. */
export const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

/** HUD labels, data, code. Not preloaded: it's mostly small labels, never the LCP text. */
export const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});

/** Body copy. */
export const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
