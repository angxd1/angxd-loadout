"use client";

import { useSound } from "@/lib/audio/AudioProvider";

/** Three-bar sound glyph (original). Amber when on, slashed grey when off. */
function Bars({ on }: { on: boolean }) {
  const color = on ? "var(--accent)" : "var(--text-2)";
  return (
    <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" className="shrink-0">
      <rect x="1" y="8" width="2" height="6" fill={color} />
      <rect x="6" y="4" width="2" height="10" fill={color} />
      <rect x="11" y="0" width="2" height="14" fill={color} />
      {on ? null : <path d="M0 14 L14 0" stroke="var(--text-2)" strokeWidth="1" />}
    </svg>
  );
}

/** HUD sound toggle (DESIGN.md §2). Hidden where Web Audio isn't supported. */
export function SoundToggle() {
  const { supported, enabled, setEnabled } = useSound();
  // Reserve the slot until we know Web Audio exists, so the top bar never shifts.
  return (
    <button
      type="button"
      disabled={!supported}
      aria-hidden={supported ? undefined : true}
      tabIndex={supported ? undefined : -1}
      aria-pressed={enabled}
      aria-label="Sound"
      onClick={() => setEnabled(!enabled)}
      className={`inline-flex h-11 min-w-11 ${supported ? "" : "invisible"} items-center justify-center gap-2 border border-line-strong px-3 font-mono text-[11px] tracking-[0.08em] text-text-1 uppercase transition-colors duration-[120ms] hover:bg-bg-2 md:h-10`}
    >
      <span aria-hidden="true" className="hidden md:inline">
        Snd
      </span>
      <Bars on={enabled} />
    </button>
  );
}
