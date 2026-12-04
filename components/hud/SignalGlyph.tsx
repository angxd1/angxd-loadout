import type { LinkState } from "@/lib/live/LiveProvider";

const HEIGHTS = [3, 5, 7, 10] as const;

/** One bar, 2px wide, with our own 1px chamfer on the top-right corner. */
function bar(i: number): string {
  const x = i * 4;
  const top = 10 - HEIGHTS[i]!;
  return `M${x} 10V${top}H${x + 1}L${x + 2} ${top + 1}V10Z`;
}

/**
 * Original 4-bar signal mark (M5 brief §4.1). Connected: four --ok bars.
 * Connecting: one grey bar with a step sweeping 1→4. Offline: hollow outlines.
 */
export function SignalGlyph({ state, className = "" }: { state: LinkState; className?: string }) {
  return (
    <svg viewBox="-0.5 -0.5 15 11" width="15" height="11" aria-hidden="true" className={`shrink-0 overflow-visible ${className}`} data-signal={state}>
      {HEIGHTS.map((_, i) => {
        if (state === "connected") return <path key={i} d={bar(i)} className="fill-ok" />;
        if (state === "offline") return <path key={i} d={bar(i)} className="fill-none stroke-line-strong" strokeWidth="1" />;
        return (
          <path
            key={i}
            d={bar(i)}
            strokeWidth="1"
            className={`sig-step ${i === 0 ? "fill-text-2 stroke-text-2" : "fill-transparent stroke-line-strong"}`}
            style={{ ["--d" as string]: `${i * 500}ms` }}
          />
        );
      })}
    </svg>
  );
}
