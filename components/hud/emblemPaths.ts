/**
 * Geometry for the original ANGXD emblem (viewBox 0 0 64 64):
 * a chamfered square (TL + BR, matching <Frame>), two nested upward
 * chevrons, and an "AS" monogram drawn as strokes (no font needed).
 * Shared by the React component, the favicon and the OG image.
 */
export const EMBLEM = {
  frame: "M14 4 H60 V50 L50 60 H4 V14 Z",
  chevronUpper: "M20 25 L32 14 L44 25",
  chevronLower: "M20 34 L32 23 L44 34",
  monogramA: "M21 53 L26 41 L31 53 M23 49 H29",
  monogramS:
    "M43 42.5 Q42.5 41 40 41 H38 Q35 41 35 44 Q35 47 38 47 H40 Q43 47 43 50 Q43 53 40 53 H38 Q35.5 53 35 51.5",
  /** Compact mark for 16–32px: frame + bigger chevrons only. */
  markChevronUpper: "M16 31 L32 17 L48 31",
  markChevronLower: "M16 45 L32 31 L48 45",
} as const;

/**
 * OLD CODE, the hidden emblem (M6 brief §3.3.2): the ANGXD frame with the
 * input sequence drawn inside: ↑↑, ↓↓, then ‹ › flanking two blank keys.
 */
export const EMBLEM_OLD_CODE = {
  up: ["M22 18 L32 11 L42 18", "M22 25 L32 18 L42 25"],
  down: ["M22 30 L32 37 L42 30", "M22 37 L32 44 L42 37"],
  sides: ["M18 46 L14 50 L18 54", "M46 46 L50 50 L46 54"],
  keys: [
    { x: 24, y: 48 },
    { x: 36, y: 48 },
  ],
} as const;
