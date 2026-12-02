"use client";

import { Fragment, useLayoutEffect, useRef, useState } from "react";

type TickerProps = {
  lines: string[];
  /** Crawl speed in px/s. */
  speed?: number;
  label?: string;
};

function TickerLine({ line }: { line: string }) {
  const [key, ...rest] = line.split(" // ");
  return rest.length > 0 ? (
    <>
      <span className="text-text-2">{key} {"// "}</span>
      {rest.join(" // ")}
    </>
  ) : (
    <>{line}</>
  );
}

/**
 * Slow horizontal crawl of status lines (DESIGN.md §5). Pauses on hover, focus
 * and via its button (WCAG 2.2.2). Hidden below 768px and under reduced motion.
 * With a single line it renders static.
 */
export function Ticker({ lines, speed = 48, label = "Status" }: TickerProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [duration, setDuration] = useState(60);
  const [paused, setPaused] = useState(false);
  const crawl = lines.length > 1;

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || !crawl) return;
    // The track holds the sequence twice; one loop = half its width.
    setDuration(Math.max(10, track.scrollWidth / 2 / speed));
  }, [lines, speed, crawl]);

  if (lines.length === 0) return null;

  const sequence = (copy: number) =>
    lines.map((line, i) => (
      <Fragment key={`${copy}-${i}`}>
        <span className="shrink-0 whitespace-nowrap">
          <TickerLine line={line} />
        </span>
        <span aria-hidden="true" className="shrink-0 px-4 text-line-strong">
          ▪
        </span>
      </Fragment>
    ));

  return (
    <div className="ticker hidden h-8 items-center gap-2 border-t border-line md:flex">
      <ul className="sr-only" aria-label={label}>
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      {crawl ? (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Play ticker" : "Pause ticker"}
          className="flex h-8 w-8 shrink-0 items-center justify-center font-mono text-[11px] text-text-2 hover:text-text-0"
        >
          <span aria-hidden="true">{paused ? "▶" : "❚❚"}</span>
        </button>
      ) : null}
      <div
        aria-hidden="true"
        className="ticker-mask group/ticker relative min-w-0 flex-1 overflow-hidden font-mono text-[11px] font-medium tracking-[0.08em] text-text-1 uppercase"
      >
        <div
          ref={trackRef}
          className={`flex w-max ${crawl ? "ticker-track" : ""}`}
          style={crawl ? { animationDuration: `${duration}s`, animationPlayState: paused ? "paused" : undefined } : undefined}
        >
          {sequence(0)}
          {crawl ? sequence(1) : null}
        </div>
      </div>
    </div>
  );
}
