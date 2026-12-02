"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type Run = (go: () => void) => void;

const TransitionContext = createContext<Run>((go) => go());

let navigatedInApp = false;

/** True once any in-app screen change has run (as opposed to a direct page load). */
export function hasNavigatedInApp(): boolean {
  return navigatedInApp;
}

const GLITCH_MS = 60;
const WIPE_IN_MS = 120;
const WIPE_OUT_MS = 120;

function reducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/**
 * Screen change (DESIGN.md §5/§7), 300ms total: ≤60ms RGB-split glitch on the
 * page, a bg panel wipes in from the left behind a cyan scan line, navigation
 * happens at 180ms, then the panel wipes out to the right. It sits under the
 * HUD bars (z-30), so the HUD stays put. Reduced motion: navigate instantly.
 */
export function ScreenTransitionProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");
  const busy = useRef(false);

  const run = useCallback<Run>((go) => {
    if (busy.current) return;
    navigatedInApp = true;
    if (reducedMotion()) {
      go();
      return;
    }
    busy.current = true;
    const root = document.documentElement;
    root.dataset.glitch = "on";
    window.setTimeout(() => {
      delete root.dataset.glitch;
      setPhase("in");
    }, GLITCH_MS);
    window.setTimeout(() => {
      go();
      setPhase("out");
      // The new screen is live once we've navigated; the wipe-out is visual only.
      busy.current = false;
    }, GLITCH_MS + WIPE_IN_MS);
    window.setTimeout(() => {
      setPhase((p) => (p === "out" ? "idle" : p));
    }, GLITCH_MS + WIPE_IN_MS + WIPE_OUT_MS);
  }, []);

  return (
    <TransitionContext.Provider value={run}>
      {children}
      {phase === "idle" ? null : (
        <div aria-hidden="true" className={`screen-wipe screen-wipe-${phase}`}>
          <span className="screen-wipe-edge" />
        </div>
      )}
    </TransitionContext.Provider>
  );
}

/** Returns `run(go)`: plays the transition and calls `go` (navigate) mid-wipe. */
export function useScreenTransition(): Run {
  return useContext(TransitionContext);
}
