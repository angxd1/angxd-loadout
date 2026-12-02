import { EMBLEM } from "./emblemPaths";

type EmblemProps = {
  /** "full" (≥48px): frame + chevrons + AS. "mark" (≤32px): frame + chevrons. */
  variant?: "full" | "mark";
  size?: number;
  className?: string;
  /** Accessible name; omit for decorative use. */
  title?: string;
};

/** Original ANGXD insignia. Colours come from CSS tokens. */
export function Emblem({ variant = "full", size = 64, className = "", title }: EmblemProps) {
  const full = variant === "full";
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
      <path d={EMBLEM.frame} fill="var(--bg-0)" stroke="var(--line-strong)" strokeWidth={full ? 3 : 5} />
      {full ? (
        <>
          <path d={EMBLEM.chevronUpper} stroke="var(--accent)" strokeWidth={4} />
          <path d={EMBLEM.chevronLower} stroke="var(--accent)" strokeWidth={4} />
          <path d={EMBLEM.monogramA} stroke="var(--text-0)" strokeWidth={2.5} strokeLinecap="butt" />
          <path d={EMBLEM.monogramS} stroke="var(--text-0)" strokeWidth={2.5} strokeLinecap="butt" />
        </>
      ) : (
        <>
          <path d={EMBLEM.markChevronUpper} stroke="var(--accent)" strokeWidth={6} />
          <path d={EMBLEM.markChevronLower} stroke="var(--accent)" strokeWidth={6} />
        </>
      )}
    </svg>
  );
}
