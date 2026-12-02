import type { CSSProperties } from "react";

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
  /** sm: inline status. lg: briefing status with an inner hairline (a double-rule stamp). */
  size?: "sm" | "lg";
  /** Slam in (scale 1.6 → 1, 160ms) instead of rendering landed. Fires `animationend` when it lands. */
  animate?: boolean;
  /** Delay before the slam, in ms (default 200). */
  delayMs?: number;
  /** Resting angle in degrees (default −4; a second impression might use +3). */
  rotate?: number;
  /** Hook for listeners (e.g. the briefing's stamp cue). */
  marker?: string;
};

/** Rubber-stamp status, e.g. `2ND / 60` or `MISSION COMPLETE`. Rotated −4° by default. */
export function Stamp({ children, label, tone = "ok", size = "sm", animate = false, delayMs, rotate = -4, marker }: StampProps) {
  const lg = size === "lg";
  return (
    <span
      aria-label={label}
      data-stamp={marker}
      className={`relative inline-block border-2 bg-bg-0/70 font-mono font-medium uppercase ${TONES[tone]} ${
        lg ? "px-3.5 py-1.5 text-base tracking-[0.12em]" : "px-2 py-1 text-xs tracking-[0.08em]"
      } stamp ${animate ? "stamp-land" : ""}`}
      style={{ "--stamp-rot": `${rotate}deg`, ...(animate && delayMs !== undefined ? { animationDelay: `${delayMs}ms` } : {}) } as CSSProperties}
    >
      {lg ? <span aria-hidden="true" className="pointer-events-none absolute inset-[3px] border border-current opacity-50" /> : null}
      {children}
    </span>
  );
}
