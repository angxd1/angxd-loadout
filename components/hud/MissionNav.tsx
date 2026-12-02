"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { useSound } from "@/lib/audio/AudioProvider";
import type { NavTarget } from "@/lib/campaign";
import { Brackets } from "./Brackets";
import { KeyCap } from "./KeyCap";
import { useScreenTransition } from "./ScreenTransition";

const pad2 = (n: number) => String(n).padStart(2, "0");

function useNavigate() {
  const router = useRouter();
  const transition = useScreenTransition();
  const { play } = useSound();
  return (href: string, cue: "confirm" | "back" = "confirm") =>
    (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      play(cue);
      transition(() => router.push(href));
    };
}

/** PREV / NEXT zone: amber-dim sweep from its side + brackets on hover/focus. */
function Zone({ href, side, onClick, children }: { href: string; side: "left" | "right"; onClick: (e: MouseEvent<HTMLAnchorElement>) => void; children: ReactNode }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group/zone relative flex min-h-14 flex-col justify-center gap-1 px-5 py-4 focus-visible:outline-none md:min-h-[112px] md:px-6 ${
        side === "right" ? "md:items-end md:text-right" : ""
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 scale-x-0 bg-accent-dim transition-transform duration-[120ms] ease-out group-hover/zone:scale-x-100 group-focus-visible/zone:scale-x-100 ${
          side === "right" ? "origin-right" : "origin-left"
        }`}
      />
      <span className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[180ms] group-hover/zone:opacity-100 group-focus-visible/zone:opacity-100">
        <Brackets active size={10} offset={-1} />
      </span>
      <span
        className={`relative flex flex-col gap-1 transition-transform duration-[120ms] ease-out ${
          side === "right" ? "group-hover/zone:translate-x-2 md:items-end" : "group-hover/zone:-translate-x-2"
        }`}
      >
        {children}
      </span>
    </Link>
  );
}

/**
 * Bottom-of-briefing mission nav: PREV · ALL MISSIONS · NEXT (dominant).
 * Wraps around, so there is never a dead end. Real links (works without JS).
 */
export function MissionNav({ prev, next }: { prev: NavTarget; next: NavTarget }) {
  const go = useNavigate();
  return (
    <nav aria-label="Mission navigation" className="chamfer bg-line p-px">
      <div className="chamfer grid bg-bg-1 md:grid-cols-[1fr_auto_1fr]">
        {/* Phone: NEXT first, as a solid amber block */}
        <Link
          href={`/campaign/${next.slug}`}
          onClick={go(`/campaign/${next.slug}`)}
          className="flex min-h-[72px] flex-col justify-center gap-1 bg-accent px-5 text-bg-0 focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-bg-0 md:hidden"
        >
          <span className="font-mono text-xs font-medium tracking-[0.08em] uppercase">Next mission ›</span>
          <span className="font-display text-2xl leading-none font-bold tracking-[0.06em] uppercase">
            {pad2(next.pos)} {"// "}
            {next.short}
          </span>
        </Link>

        <div className="border-b border-line md:order-none md:border-b-0">
          <Zone href={`/campaign/${prev.slug}`} side="left" onClick={go(`/campaign/${prev.slug}`)}>
            <span className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">‹ Prev {"// "}{pad2(prev.pos)}</span>
            <span className="font-display text-xl leading-none font-bold tracking-[0.06em] text-text-1 uppercase md:text-2xl">{prev.short}</span>
            {prev.tagline ? <span className="hidden truncate font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase md:block">{prev.tagline}</span> : null}
          </Zone>
        </div>

        <Link
          href="/campaign"
          onClick={go("/campaign", "back")}
          className="flex min-h-12 items-center px-5 font-mono text-xs font-medium tracking-[0.08em] text-text-1 uppercase hover:text-text-0 focus-visible:outline-offset-[-4px] md:justify-center md:border-x md:border-line md:px-8"
        >
          <span aria-hidden="true" className="md:hidden">
            ‹&nbsp;
          </span>
          All missions
        </Link>

        <div className="hidden md:block">
          <Zone href={`/campaign/${next.slug}`} side="right" onClick={go(`/campaign/${next.slug}`)}>
            <span className="flex items-center gap-2 font-mono text-xs font-medium tracking-[0.08em] text-text-1 uppercase">
              Next mission <span className="text-accent">›</span>
              <span className="hidden pointer-fine:inline-flex">
                <KeyCap>→</KeyCap>
              </span>
            </span>
            <span className="font-display text-[32px] leading-none font-bold tracking-[0.06em] text-text-0 uppercase">
              {pad2(next.pos)} {"// "}
              {next.short}
            </span>
            {next.tagline ? <span className="truncate font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">{next.tagline}</span> : null}
          </Zone>
        </div>
      </div>
    </nav>
  );
}
