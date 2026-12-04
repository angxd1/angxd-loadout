import Link from "next/link";
import { Disclaimer } from "@/components/hud/Disclaimer";
import { Emblem } from "@/components/hud/Emblem";
import { Frame } from "@/components/hud/Frame";
import { RecruiterLink } from "@/components/hud/RecruiterLink";
import { Stamp } from "@/components/hud/Stamp";
import { FailHints, FailMenu, FailReadouts } from "./FailIslands";

/** Original route-break schematic: a route on the HUD grid that breaks into dashes and ends at a blinking ✕. */
function SignalLost() {
  const ticks = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ticks.push({ x: 40 + c * 106, y: 30 + r * 70 });
  return (
    <div className="hud-grid chamfer-10 bg-bg-0">
      <svg viewBox="0 0 400 200" className="block h-auto w-full" aria-hidden="true" fill="none">
        {ticks.map((t) => (
          <path key={`${t.x}-${t.y}`} d={`M${t.x - 5} ${t.y}H${t.x + 5}M${t.x} ${t.y - 5}V${t.y + 5}`} stroke="var(--line-strong)" strokeWidth="1" />
        ))}
        <path d="M24 46 H118 L170 104 H252" stroke="var(--text-2)" strokeWidth="1.5" strokeLinejoin="miter" />
        <path d="M262 104 H274 M284 104 H292 M302 104 H307" stroke="var(--text-2)" strokeWidth="1.5" />
        <circle cx="24" cy="46" r="3" fill="var(--text-2)" />
        <path className="blink" d="M319 97 L333 111 M333 97 L319 111" stroke="var(--text-1)" strokeWidth="2" />
        <text x="326" y="136" textAnchor="middle" className="font-mono" fontSize="11" letterSpacing="0.9" fill="var(--text-2)">
          SIGNAL LOST
        </text>
      </svg>
    </div>
  );
}

/**
 * 404 — MISSION FAILED (M6 brief §3.2). Server-rendered with no Loadout
 * providers, motion or transitions; the menu island adds keys, pad and the
 * fail cue. Works with JS off: every action is a real link.
 */
export function MissionFailed({ name, role, missionsOnFile }: { name: string; role?: string; missionsOnFile: number }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-bg-0">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 md:h-16 md:px-6 lg:px-8">
          <Link href="/menu" className="flex min-w-0 items-center gap-3">
            <Emblem variant="mark" size={28} className="shrink-0" />
            <span className="min-w-0">
              <span className="block truncate font-display text-lg leading-tight font-bold tracking-[0.06em] text-text-0 uppercase md:text-xl">
                {name}
              </span>
              {role ? (
                <span className="line-clamp-2 block font-mono text-[11px] leading-tight font-medium tracking-[0.08em] text-text-2 uppercase md:truncate">{role}</span>
              ) : null}
            </span>
          </Link>
          <RecruiterLink compactOnPhone />
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-12 pb-12 md:px-6 md:pt-[14vh] lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <p className="brief-in font-mono text-xs tracking-[0.08em] text-text-2 uppercase">
              {"// "}Err-404 · Route not found
            </p>
            <div className="brief-in mt-6 flex flex-col items-start gap-4 md:flex-row md:items-end md:gap-8" style={{ "--d": "40ms" } as React.CSSProperties}>
              <h1 className="fail-glitch font-display text-[56px] leading-[0.9] font-bold tracking-[0.06em] text-text-0 uppercase md:text-[96px]">
                Mission failed
              </h1>
              <span className="md:mb-3">
                <Stamp tone="alert" size="lg" animate>
                  No route
                </Stamp>
              </span>
            </div>
            <p className="sr-only">Page not found (404).</p>
            <p
              className="brief-in mt-6 font-display text-[22px] font-semibold tracking-[0.12em] text-text-1 uppercase md:text-[28px]"
              style={{ "--d": "80ms" } as React.CSSProperties}
            >
              Return to lobby
            </p>
            <p className="brief-in mt-2 max-w-[520px] text-[17px] leading-relaxed text-text-1" style={{ "--d": "120ms" } as React.CSSProperties}>
              This page doesn&apos;t exist. The link may be old or mistyped. Nothing is broken.
            </p>
            <div className="brief-in max-w-[640px]" style={{ "--d": "160ms" } as React.CSSProperties}>
              <FailMenu />
            </div>
          </div>

          <div className="lg:col-span-5">
            <Frame label="Last known position" labelRight={<span className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">Err-404</span>} chamfer={12} className="lg:min-h-[360px]" innerClassName="!p-4 md:!p-6">
              <SignalLost />
              <FailReadouts missionsOnFile={missionsOnFile} />
            </Frame>
          </div>
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-4 md:h-10 md:flex-row md:items-center md:justify-between md:px-6 md:py-0 lg:px-8">
          <FailHints />
          <Disclaimer />
        </div>
      </footer>
    </div>
  );
}
