"use client";

import { useLive } from "@/lib/live/LiveProvider";
import { SignalGlyph } from "./SignalGlyph";

const pad2 = (n: number) => String(n).padStart(2, "0");

function Dots() {
  return (
    <span aria-hidden="true" className="live-dots inline-block w-[3ch] text-left">
      <span>···</span>
    </span>
  );
}

/** One sentence for screen readers; the visual readout is shorthand. Not live-announced. */
export function LinkStatusSr() {
  const { link, online } = useLive();
  const text =
    link === "connected" && online !== undefined
      ? online === 1
        ? "Live: just you on this site right now."
        : `Live: ${online} people on this site now, including you.`
      : link === "connecting"
        ? "Connecting to live services."
        : "Live services offline. Everything else works.";
  return <p className="sr-only">{text}</p>;
}

/**
 * HUD bottom-left connection status (M5 brief §3.1). Full text at ≥1280,
 * compact at 768–1279. Never shows a number it didn't get from the API.
 */
export function LinkStatus() {
  const { link, online } = useLive();
  const count = link === "connected" && online !== undefined ? online : undefined;
  return (
    <span aria-hidden="true" data-link={link} className="flex min-w-[112px] items-center gap-2 whitespace-nowrap text-text-2 xl:min-w-[320px]">
      <SignalGlyph state={link} />
      <span key={link} className="live-fade flex items-center whitespace-nowrap">
        {count !== undefined ? (
          <>
            <span className="text-text-1 xl:hidden">Online&nbsp;</span>
            <span className="hidden text-text-1 xl:inline">Connected</span>
            <span className="hidden xl:inline">&nbsp;· Players online:&nbsp;</span>
            <span key={count} className="live-digit text-data tabular-nums">
              {pad2(count)}
            </span>
            {count === 1 ? <span className="hidden xl:inline">&nbsp;(just you)</span> : null}
          </>
        ) : link === "connecting" ? (
          <>
            <span className="xl:hidden">Linking</span>
            <span className="hidden xl:inline">Connecting</span>
            <Dots />
          </>
        ) : (
          <>
            Offline<span className="hidden xl:inline">&nbsp;· Live count paused</span>
          </>
        )}
      </span>
    </span>
  );
}

/** Phone bar variant: glyph + number when connected, glyph only otherwise. */
export function LinkStatusPhone() {
  const { link, online } = useLive();
  return (
    <span aria-hidden="true" data-link={link} className="flex items-center gap-1.5 font-mono text-[11px]">
      <SignalGlyph state={link} />
      {link === "connected" && online !== undefined ? (
        <span key={online} className="live-digit text-data tabular-nums">
          {pad2(online)}
        </span>
      ) : null}
    </span>
  );
}
