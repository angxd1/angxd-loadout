import { keepHyphenated } from "@/components/hud/NoBreak";

/** Amber "open to co-op" chip with a blinking dot. */
export function StatusChip({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-2 border border-accent bg-accent-dim px-3 py-1.5 font-mono text-xs font-medium tracking-[0.08em] text-accent uppercase">
      <span aria-hidden="true" className="blink h-2 w-2 rounded-full bg-accent" />
      {keepHyphenated(children)}
    </span>
  );
}
