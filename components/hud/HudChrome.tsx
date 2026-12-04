"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useSound } from "@/lib/audio/AudioProvider";
import { rememberMission, type MissionRef } from "@/lib/campaign";
import { menuIdFor, rememberMenu } from "@/lib/menu";
import { Disclaimer } from "./Disclaimer";
import { Emblem } from "./Emblem";
import { HudClock } from "./HudClock";
import { KeyCap } from "./KeyCap";
import { LinkStatus, LinkStatusPhone, LinkStatusSr } from "./LinkStatus";
import { useScreenTransition } from "./ScreenTransition";
import { SoundToggle } from "./SoundToggle";
import { Ticker } from "./Ticker";

type Hint = { keys: string[]; label: string };
type Screen = { code: string; back: string; hints: Hint[]; phone: ReactNode; mission?: string };

const NAV_HINTS: Hint[] = [
  { keys: ["↑", "↓"], label: "Navigate" },
  { keys: ["Enter"], label: "Select" },
  { keys: ["Esc"], label: "Back" },
];

const menuHint = (label = "Main menu"): Hint => ({ keys: ["Esc"], label });

/** M4 screens (brief §2.1): code, hints and phone-bar text. All go back to /menu. */
const SCREENS: Record<string, Omit<Screen, "back">> = {
  "/squads": {
    code: "SCR-03 // Squads",
    hints: [{ keys: ["↑", "↓"], label: "Squad" }, { keys: ["Enter"], label: "Linked mission" }, menuHint()],
    phone: "Squads",
  },
  "/loadout": {
    code: "SCR-04 // Loadout",
    hints: [
      { keys: ["↑", "↓"], label: "Slot" },
      { keys: ["←", "→"], label: "Skill" },
      { keys: ["Enter"], label: "Used in" },
      menuHint(),
    ],
    phone: "Tap a skill",
  },
  "/barracks": {
    code: "SCR-05 // Barracks",
    hints: [{ keys: ["Tab"], label: "Commendations" }, menuHint()],
    phone: "Operator file",
  },
  "/comms": {
    code: "SCR-06 // Comms",
    hints: [
      { keys: ["↑", "↓"], label: "Navigate" },
      { keys: ["Enter"], label: "Open" },
      { keys: ["C"], label: "Copy email" },
      menuHint(),
    ],
    phone: "Tap to open",
  },
  "/intel": {
    code: "SCR-07 // Intel",
    hints: [{ keys: ["Enter"], label: "Open PDF" }, { keys: ["D"], label: "Download" }, menuHint()],
    phone: "Resume · PDF",
  },
  "/options": {
    code: "SCR-08 // Options",
    hints: [{ keys: ["↑", "↓"], label: "Navigate" }, { keys: ["←", "→"], label: "Change" }, menuHint()],
    phone: "Saved on this device",
  },
};

/** Screen code, Back target and control hints for the current route. */
function resolveScreen(pathname: string, missions: MissionRef[]): Screen {
  if (pathname === "/campaign") {
    return {
      code: "SCR-02 // Campaign",
      back: "/menu",
      hints: [
        { keys: ["↑", "↓"], label: "Navigate" },
        { keys: ["Enter"], label: "Open briefing" },
        { keys: ["Esc"], label: "Main menu" },
      ],
      phone: "Tap to open",
    };
  }
  const slug = /^\/campaign\/([^/]+)$/.exec(pathname)?.[1];
  const mission = slug ? missions.find((m) => m.slug === slug) : undefined;
  if (mission) {
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      code: `SCR-02.${mission.pos} // ${mission.code}`,
      back: "/campaign",
      hints: [
        { keys: ["←", "→"], label: "Prev / next" },
        { keys: ["Esc"], label: "Campaign" },
      ],
      phone: (
        <>
          Mission <span className="text-data tabular-nums">{pad(mission.pos)}</span> /{" "}
          <span className="text-data tabular-nums">{pad(missions.length)}</span>
        </>
      ),
      mission: mission.slug,
    };
  }
  const screen = SCREENS[pathname];
  if (screen) return { back: "/menu", ...screen };
  if (pathname === "/menu") return { code: "SCR-01 // Main menu", back: "/", hints: NAV_HINTS, phone: "Tap to select" };
  return { code: "SCR // Loadout", back: "/menu", hints: NAV_HINTS, phone: "Tap to select" };
}

type HudChromeProps = {
  name: string;
  role?: string;
  timezone?: string;
  city?: string;
  buildLabel: string;
  tickerLines: string[];
  missions: MissionRef[];
  /** Resume PDF path, linked in the top bar at ≥1024px (resume ≤2 clicks from anywhere). */
  resume?: string;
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
 * live connection status, control hints, clock and build bottom (the screen
 * code moved to data-screen-code in M5). Phone: a fixed bottom bar.
 */
export function HudChrome({ name, role, timezone, city, buildLabel, tickerLines, missions, resume, children }: HudChromeProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { play } = useSound();
  const transition = useScreenTransition();
  const screen = resolveScreen(pathname, missions);

  // Esc back to /menu should land on the item for the screen you were on.
  useEffect(() => {
    const id = menuIdFor(pathname);
    if (id) rememberMenu(id);
    // Screen keys are live once this runs (children's effects run first); tests wait on it.
    document.documentElement.dataset.screen = pathname;
    return () => {
      delete document.documentElement.dataset.screen;
    };
  }, [pathname]);

  const goBack = () => {
    if (screen.mission) rememberMission(screen.mission);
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
            {resume ? (
              <a
                href={resume}
                target="_blank"
                rel="noopener"
                className="hidden h-10 items-center border border-line-strong px-4 font-mono text-xs font-medium tracking-[0.08em] whitespace-nowrap text-text-0 uppercase transition-colors duration-[120ms] hover:bg-bg-2 focus-visible:border-accent lg:inline-flex"
              >
                Resume<span aria-hidden="true">&nbsp;↗</span>
                <span className="sr-only"> (PDF, opens in a new tab)</span>
              </a>
            ) : null}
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
      <LinkStatusSr />
      <footer data-screen-code={screen.code} className="relative z-40 hidden border-t border-line bg-bg-0 md:block">
        {pathname === "/menu" ? <Ticker lines={tickerLines} label="Status lines" /> : null}
        <div className="mx-auto grid h-10 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-4 border-t border-line px-6 font-mono text-[11px] tracking-[0.08em] uppercase lg:px-8">
          <LinkStatus />
          <span className="flex items-center gap-6 text-text-1">
            {screen.hints.map((h) => (
              <span key={h.label} className="hidden items-center gap-1.5 pointer-fine:flex">
                {h.keys.map((k) => (
                  <KeyCap key={k}>{k}</KeyCap>
                ))}{" "}
                {h.label}
              </span>
            ))}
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
          {screen.phone}
        </span>
        <span className="flex items-center gap-2 px-3">
          <LinkStatusPhone />
          {timezone ? <HudClock timezone={timezone} compact /> : null}
        </span>
      </nav>
    </div>
  );
}
