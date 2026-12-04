"use client";

import { useSyncExternalStore } from "react";

/* Connected-pad flag, set by GamepadBridge. */
let connected = false;
const listeners = new Set<() => void>();

export function setPadConnected(on: boolean): void {
  if (on === connected) return;
  connected = on;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function usePadConnected(): boolean {
  return useSyncExternalStore(subscribe, () => connected, () => false);
}

/** Abstract pad mark: chamfered box, a plus on the left, a 4-dot diamond on the right. Not a controller silhouette. */
function PadMark() {
  return (
    <svg viewBox="0 0 18 12" width="18" height="12" aria-hidden="true" className="shrink-0">
      <path d="M2.5 0.5H17.5V9.5L15.5 11.5H0.5V2.5Z" fill="none" stroke="var(--text-1)" strokeWidth="1" />
      <path d="M5 4V8M3 6H7" stroke="var(--text-1)" strokeWidth="1" />
      <rect x="12" y="3" width="1" height="1" fill="var(--text-1)" />
      <rect x="10" y="5" width="1" height="1" fill="var(--text-1)" />
      <rect x="14" y="5" width="1" height="1" fill="var(--text-1)" />
      <rect x="12" y="7" width="1" height="1" fill="var(--text-1)" />
    </svg>
  );
}

/** HUD top-right chip while a controller is connected (≥768 only). Not focusable. */
export function PadStatus() {
  const on = usePadConnected();
  if (!on) return null;
  return (
    <span
      data-testid="pad-status"
      className="hidden h-10 items-center gap-2 border border-line-strong px-3 font-mono text-xs tracking-[0.08em] text-text-1 uppercase md:inline-flex"
    >
      <PadMark />
      <span aria-hidden="true" className="hidden lg:inline">
        Pad 1
      </span>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ok" />
      <span className="sr-only">Controller connected</span>
    </span>
  );
}
