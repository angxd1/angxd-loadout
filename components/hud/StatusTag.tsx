export type MissionStatus = "COMPLETE" | "IN PROGRESS" | "ACTIVE" | "CLASSIFIED";

const GLYPH: Record<MissionStatus, { glyph: string; tone: string }> = {
  COMPLETE: { glyph: "●", tone: "text-ok" },
  ACTIVE: { glyph: "●", tone: "text-ok" },
  "IN PROGRESS": { glyph: "◐", tone: "text-data" },
  CLASSIFIED: { glyph: "■", tone: "text-alert" },
};

/** `● COMPLETE` / `◐ IN PROGRESS`. The glyph keeps its colour; the word inherits. */
export function StatusTag({ status, glyphOnly = false, className = "" }: { status: MissionStatus; glyphOnly?: boolean; className?: string }) {
  const { glyph, tone } = GLYPH[status];
  return (
    <span className={`inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.08em] whitespace-nowrap uppercase ${className}`}>
      <span aria-hidden="true" className={`text-[10px] leading-none ${tone}`}>
        {glyph}
      </span>
      <span className={glyphOnly ? "sr-only" : undefined}>{status}</span>
    </span>
  );
}
