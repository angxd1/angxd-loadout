import { Emblem } from "./Emblem";

/** IP disclaimer (DESIGN.md §10). Shown on the title, every HUD screen and recruiter mode. */
export function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-center gap-2 font-mono text-[11px] leading-snug tracking-[0.04em] text-text-2 ${className}`}>
      <Emblem variant="mark" size={16} className="shrink-0" />
      Original design inspired by early-2010s shooter menus. Not affiliated with any game publisher.
    </p>
  );
}
