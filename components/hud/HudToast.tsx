"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Brackets } from "./Brackets";

/**
 * Single-slot HUD toast (M6 brief §3.1.6): bottom-right above the footer, one
 * at a time (a new toast replaces the old). Never takes focus. The visual is
 * aria-hidden unless it has controls; screen readers get one plain sentence
 * through an always-mounted polite live region.
 */
export type Toast = {
  /** Distinguishes repeats of the same kind. */
  id: number;
  label: string;
  labelTone?: "text-2" | "data";
  title: ReactNode;
  line?: ReactNode;
  icon?: ReactNode;
  /** Extra row under the line (links). Makes the toast interactive (not aria-hidden). */
  action?: ReactNode;
  dismissible?: boolean;
  dwellMs: number;
  /** What the live region says. */
  announce: string;
};

let current: Toast | null = null;
let seq = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function showToast(toast: Omit<Toast, "id">): void {
  current = { ...toast, id: ++seq };
  emit();
}

export function dismissToast(): void {
  current = null;
  emit();
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

const EXIT_MS = 160;

export function HudToastHost() {
  const toast = useSyncExternalStore(subscribe, () => current, () => null);
  const [shown, setShown] = useState<Toast | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [bottom, setBottom] = useState(16);
  const [message, setMessage] = useState("");
  const paused = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Swap in the new toast (or start the exit when cleared).
  useEffect(() => {
    if (toast) {
      const footer = document.querySelector<HTMLElement>("footer[data-screen-code]");
      const phoneBar = document.querySelector<HTMLElement>('nav[aria-label="Screen controls"]');
      const visible = (el: HTMLElement | null) => (el && el.offsetParent !== null ? el.offsetHeight : 0);
      const raf = requestAnimationFrame(() => {
        setBottom((visible(footer) || visible(phoneBar)) + 16);
        setLeaving(false);
        setShown(toast);
        setMessage(toast.announce);
      });
      return () => cancelAnimationFrame(raf);
    }
    const raf = requestAnimationFrame(() => setLeaving(true));
    const t = window.setTimeout(() => setShown(null), EXIT_MS + 20);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [toast]);

  // Dwell, pausing while hovered or focused.
  useEffect(() => {
    if (!shown) return;
    let left = shown.dwellMs;
    let lastTick = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      if (!paused.current) left -= now - lastTick;
      lastTick = now;
      if (left <= 0) {
        window.clearInterval(timer);
        if (current?.id === shown.id) dismissToast();
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [shown]);

  // Clear the announcement after a moment so a repeat is read again.
  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(() => setMessage(""), 3000);
    return () => window.clearTimeout(t);
  }, [message]);

  const interactive = shown ? Boolean(shown.action || shown.dismissible) : false;

  return (
    <>
      <div role="status" aria-live="polite" className="sr-only" data-testid="hud-toast-status">
        {message}
      </div>
      {shown ? (
        <div
          ref={rootRef}
          key={shown.id}
          data-testid="hud-toast"
          aria-hidden={interactive ? undefined : true}
          onPointerEnter={() => (paused.current = true)}
          onPointerLeave={() => (paused.current = false)}
          onFocus={() => (paused.current = true)}
          onBlur={(e) => {
            if (!rootRef.current?.contains(e.relatedTarget as Node | null)) paused.current = false;
          }}
          style={{ bottom: `calc(${bottom}px + env(safe-area-inset-bottom))` }}
          className={`fixed right-4 left-4 z-50 md:left-auto md:right-8 md:w-[360px] ${leaving ? "toast-out" : "toast-in"}`}
        >
          <div className="relative">
            <div className="chamfer-10 border border-line-strong bg-bg-1 p-4">
              <div className="flex items-start gap-4">
                {shown.icon ? <div className="shrink-0">{shown.icon}</div> : null}
                <div className="min-w-0 flex-1">
                  <p className={`font-mono text-[11px] tracking-[0.08em] uppercase ${shown.labelTone === "data" ? "text-data" : "text-text-2"}`}>
                    {shown.label}
                  </p>
                  <div className="mt-1">{shown.title}</div>
                  {shown.line ? <p className="mt-1 text-[13px] leading-snug text-text-2">{shown.line}</p> : null}
                  {shown.action ? <div className="mt-2">{shown.action}</div> : null}
                </div>
                {shown.dismissible ? (
                  <button
                    type="button"
                    aria-label="Dismiss"
                    onClick={dismissToast}
                    className="-mt-2 -mr-2 inline-flex h-8 w-8 shrink-0 items-center justify-center font-mono text-sm text-text-2 transition-colors duration-[120ms] hover:text-text-0"
                  >
                    ✕
                  </button>
                ) : null}
              </div>
            </div>
            <span className="toast-brackets">
              <Brackets active size={10} offset={2} tone="line" />
            </span>
          </div>
        </div>
      ) : null}
    </>
  );
}
