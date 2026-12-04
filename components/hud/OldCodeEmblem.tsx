import { EMBLEM, EMBLEM_OLD_CODE } from "./emblemPaths";

/** OLD CODE, the hidden emblem: ANGXD frame, sequence chevrons in data cyan. Original. */
export function OldCodeEmblem({ size = 64, className = "", title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="none"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <path d={EMBLEM.frame} fill="var(--bg-0)" stroke="var(--line-strong)" strokeWidth={3} />
      {[...EMBLEM_OLD_CODE.up, ...EMBLEM_OLD_CODE.down].map((d) => (
        <path key={d} d={d} stroke="var(--data)" strokeWidth={3} />
      ))}
      {EMBLEM_OLD_CODE.sides.map((d) => (
        <path key={d} d={d} stroke="var(--data)" strokeWidth={2.5} />
      ))}
      {EMBLEM_OLD_CODE.keys.map((k) => (
        <rect key={k.x} x={k.x} y={k.y} width="4" height="4" fill="var(--data)" />
      ))}
    </svg>
  );
}
