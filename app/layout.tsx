import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { display, mono, sans } from "@/lib/fonts";
import { baseMetadata } from "@/lib/metadata";
import { MOTION_SCRIPT } from "@/lib/settings";
import "./globals.css";

export const metadata: Metadata = baseMetadata;

export const viewport: Viewport = {
  themeColor: "#07090B",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${mono.variable} ${sans.variable}`}>
      <body className="min-h-dvh">
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
        <a
          href="#main"
          className="sr-only z-50 bg-accent px-4 py-2 font-mono text-xs text-bg-0 uppercase focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Skip to content
        </a>
        <div aria-hidden="true" className="hud-backdrop" />
        {children}
      </body>
    </html>
  );
}
