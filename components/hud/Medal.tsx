/**
 * Original geometric medal outlines for achievements (DESIGN.md §11 BARRACKS).
 * Outline in --line-strong with a single --accent inner mark. Shape is picked
 * by emblem id; unknown ids get the hex.
 */
const SHAPES: Record<string, { outline: string; mark: string }> = {
  // chamfered diamond + inner bar
  "conhacks-2026": {
    outline: "M28 4 L48 24 V32 L28 52 L8 32 V24 Z",
    mark: "M20 28 H36",
  },
  // chamfered horizontal bar + chevron
  "aws-sbg-president": {
    outline: "M12 18 H44 L50 28 L44 38 H12 L6 28 Z",
    mark: "M18 30 L28 22 L38 30",
  },
  // hex
  "barber-30": {
    outline: "M28 4 L49 16 V40 L28 52 L7 40 V16 Z",
    mark: "M28 20 V36",
  },
};

export function Medal({ id, size = 56 }: { id: string; size?: number }) {
  const shape = SHAPES[id] ?? SHAPES["barber-30"]!;
  return (
    <svg viewBox="0 0 56 56" width={size} height={size} aria-hidden="true" fill="none" className="shrink-0">
      <path d={shape.outline} stroke="var(--line-strong)" strokeWidth={2} strokeLinejoin="miter" />
      <path d={shape.outline} stroke="var(--line)" strokeWidth={1} transform="translate(28 28) scale(0.78) translate(-28 -28)" />
      <path d={shape.mark} stroke="var(--accent)" strokeWidth={3} strokeLinecap="square" />
    </svg>
  );
}
