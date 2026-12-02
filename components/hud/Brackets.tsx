type BracketsProps = {
  active: boolean;
  /** Arm length in px. */
  size?: number;
  /** Distance outside the parent box in px. */
  offset?: number;
  tone?: "accent" | "line";
};

const CORNERS = [
  { pos: "top-0 left-0", border: "border-t-2 border-l-2", origin: "top left" },
  { pos: "top-0 right-0", border: "border-t-2 border-r-2", origin: "top right" },
  { pos: "bottom-0 left-0", border: "border-b-2 border-l-2", origin: "bottom left" },
  { pos: "bottom-0 right-0", border: "border-b-2 border-r-2", origin: "bottom right" },
] as const;

/**
 * Four L-shaped corner marks around the focused element (DESIGN.md §5).
 * Enter: scale 0.9→1 + fade, 180ms, each mark from its own corner. Exit: fade 80ms.
 * The parent must be `relative`.
 */
export function Brackets({ active, size = 12, offset = 6, tone = "accent" }: BracketsProps) {
  const color = tone === "accent" ? "border-accent" : "border-line-strong";
  return (
    <span aria-hidden="true" className="pointer-events-none absolute" style={{ inset: -offset }}>
      {CORNERS.map((c) => (
        <span
          key={c.pos}
          className={`absolute ${c.pos} ${c.border} ${color}`}
          style={{
            width: size,
            height: size,
            transformOrigin: c.origin,
            opacity: active ? 1 : 0,
            transform: active ? "scale(1)" : "scale(0.9)",
            transition: active
              ? "opacity 180ms var(--ease-out), transform 180ms var(--ease-out)"
              : "opacity 80ms linear, transform 80ms linear",
          }}
        />
      ))}
    </span>
  );
}
