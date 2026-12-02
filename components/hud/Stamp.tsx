type StampTone = "ok" | "data" | "alert" | "muted";

const TONES: Record<StampTone, string> = {
  ok: "border-ok text-ok",
  data: "border-data text-data",
  alert: "border-alert text-alert",
  muted: "border-line-strong text-text-1",
};

type StampProps = {
  children: string;
  label?: string;
  tone?: StampTone;
  /** Slam in (scale 1.6 → 1, 160ms) instead of rendering landed. Fires `animationend` when it lands. */
  animate?: boolean;
};

/** Rubber-stamp status, e.g. `2ND / 60`. Rotated −4°. */
export function Stamp({ children, label, tone = "ok", animate = false }: StampProps) {
  return (
    <span
      aria-label={label}
      className={`inline-block -rotate-[4deg] border-2 bg-bg-0/70 px-2 py-1 font-mono text-xs font-medium tracking-[0.08em] uppercase ${TONES[tone]} ${
        animate ? "stamp-land" : ""
      }`}
    >
      {children}
    </span>
  );
}
