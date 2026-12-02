"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useSound } from "@/lib/audio/AudioProvider";
import { Disclaimer } from "./Disclaimer";
import { Emblem } from "./Emblem";
import { HudClock } from "./HudClock";
import { KeyCap } from "./KeyCap";
import { useScreenTransition } from "./ScreenTransition";
import { SoundToggle } from "./SoundToggle";
import { Ticker } from "./Ticker";

/** Screen code + where Back goes, per route. M3/M4 add their screens here. */
const SCREENS: Record<string, { code: string; back: string }> = {
  "/menu": { code: "SCR-01 // Main menu", back: "/" },
};

type HudChromeProps = {
  name: string;
  role?: string;
  timezone?: string;
  city?: string;
  buildLabel: string;
  tickerLines: string[];
  children: ReactNode;
};

/** Ghost link used for RECRUITER MODE on the title and in the HUD. */
export function RecruiterLink({ compactOnPhone = false }: { compactOnPhone?: boolean }) {
  return (
    <Link
      href="/recruiter"
      aria-label="Recruiter mode"
      className="inline-flex h-11 items-center border border-line-strong px-4 font-mono text-xs font-medium tracking-[0.08em] whitespace-nowrap text-text-0 uppercase transition-colors duration-[120ms] hover:bg-bg-2 focus-visible:border-accent md:h-10"
    >
      {compactOnPhone ? (
        <>
          <span className="md:hidden">Recruiter</span>
          <span className="hidden md:inline">Recruiter mode</span>
        </>
      ) : (
        "Recruiter mode"
      )}
      <span aria-hidden="true">&nbsp;↗</span>
    </Link>
  );
}

/**
 * Persistent HUD for every Loadout screen after the title (DESIGN.md §2):
 * name + role top-left; recruiter mode, sound and ESC BACK top-right; ticker,
 * screen code, control hints, clock and build bottom. Phone: a fixed bottom bar.
 */
export function HudChrome({ name, role, timezone, city, buildLabel, tickerLines, children }: HudChromeProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { play } = useSound();
  const transition = useScreenTransition();
  const screen = SCREENS[pathname] ?? { code: "SCR // Loadout", back: "/menu" };

  const goBack = () => {
    play("back");
    transition(() => router.push(screen.back));
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg-0/85 backdrop-blur-[8px]">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 md:h-16 md:px-6 lg:px-8">
          <Link href="/menu" className="flex min-w-0 items-center gap-3">
            <Emblem variant="mark" size={28} className="shrink-0 md:h-8 md:w-8" />
            <span className="min-w-0">
              <span className="block truncate font-display text-lg leading-tight font-bold tracking-[0.06em] text-text-0 uppercase md:text-xl">
                {name}
              </span>
              {role ? (
                <span className="line-clamp-2 block font-mono text-[11px] leading-tight font-medium tracking-[0.08em] text-text-2 uppercase md:truncate">
                  {role}
                </span>
              ) : null}
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <RecruiterLink compactOnPhone />
            <SoundToggle />
            <button
              type="button"
              onClick={goBack}
              className="hidden h-10 items-center gap-2 border border-line-strong px-3 font-mono text-xs tracking-[0.08em] text-text-1 uppercase transition-colors duration-[120ms] hover:bg-bg-2 md:inline-flex"
            >
              <KeyCap>ESC</KeyCap>
              Back
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      {/* Desktop / tablet bottom HUD */}
      <footer className="relative z-40 hidden border-t border-line bg-bg-0 md:block">
        {pathname === "/menu" ? <Ticker lines={tickerLines} label="Status lines" /> : null}
        <div className="mx-auto grid h-10 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-4 border-t border-line px-6 font-mono text-[11px] tracking-[0.08em] uppercase lg:px-8">
          <span className="text-text-2">{screen.code}</span>
          <span className="flex items-center gap-6 text-text-1">
            <span className="hidden items-center gap-1.5 pointer-fine:flex">
              <KeyCap>↑</KeyCap>
              <KeyCap>↓</KeyCap> Navigate
            </span>
            <span className="hidden items-center gap-1.5 pointer-fine:flex">
              <KeyCap>Enter</KeyCap> Select
            </span>
            <span className="hidden items-center gap-1.5 pointer-fine:flex">
              <KeyCap>Esc</KeyCap> Back
            </span>
            <span className="hidden pointer-coarse:inline">Tap select · ‹ Back</span>
          </span>
          <span className="flex items-center justify-end gap-2 text-text-2">
            {timezone ? <HudClock timezone={timezone} city={city} /> : null}
            <span className="normal-case">· {buildLabel}</span>
          </span>
        </div>
        <div className="flex h-8 items-center justify-center border-t border-line px-6">
          <Disclaimer />
        </div>
      </footer>

      {/* Phone: disclaimer in flow, then a fixed control bar */}
      <div className="px-4 pt-6 pb-[calc(72px+env(safe-area-inset-bottom))] md:hidden">
        <Disclaimer />
      </div>
      <nav
        aria-label="Screen controls"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between border-t border-line bg-bg-0/92 px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <button
          type="button"
          onClick={goBack}
          className="flex h-12 min-w-12 items-center px-3 font-mono text-xs tracking-[0.08em] text-text-1 uppercase"
        >
          ‹ Back
        </button>
        <span aria-hidden="true" className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">
          Tap to select
        </span>
        <span className="px-3">{timezone ? <HudClock timezone={timezone} compact /> : null}</span>
      </nav>
    </div>
  );
}
