/**
 * Persisted Loadout settings (OPTIONS, M4 brief §3.6): motion and ambient.
 * Tiny external stores for useSyncExternalStore; every storage access goes
 * through the try/catch helpers in storage.ts.
 */
import { STORAGE_KEYS, safeGet, safeSet } from "./storage";

const SYSTEM_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Runs before paint (root layout): applies a saved REDUCED choice as
 * `html[data-motion="reduce"]`, which globals.css treats like the OS setting.
 */
export const MOTION_SCRIPT = `try{if(localStorage.getItem("${STORAGE_KEYS.motion}")==="reduce")document.documentElement.dataset.motion="reduce"}catch(e){}`;

type Listener = () => void;
const listeners = new Set<Listener>();
const emit = () => listeners.forEach((l) => l());

export function subscribeSettings(listener: Listener): () => void {
  listeners.add(listener);
  let mql: MediaQueryList | undefined;
  try {
    mql = window.matchMedia(SYSTEM_QUERY);
    mql.addEventListener("change", listener);
  } catch {
    // no matchMedia: system setting can't change
  }
  return () => {
    listeners.delete(listener);
    mql?.removeEventListener("change", listener);
  };
}

/* ── Motion ─────────────────────────────────────────────────────────── */

/** The OS asks for reduced motion. We never override that. */
export function systemReducedMotion(): boolean {
  try {
    return window.matchMedia(SYSTEM_QUERY).matches;
  } catch {
    return false;
  }
}

/** The visitor chose REDUCED in OPTIONS. */
export function motionChoiceReduced(): boolean {
  try {
    return document.documentElement.dataset.motion === "reduce";
  } catch {
    return false;
  }
}

/** Effective setting: the OS asks for it, or the visitor chose it. */
export function prefersReducedMotion(): boolean {
  return systemReducedMotion() || motionChoiceReduced();
}

export function setMotionReduced(reduce: boolean): void {
  safeSet(STORAGE_KEYS.motion, reduce ? "reduce" : "system");
  if (reduce) document.documentElement.dataset.motion = "reduce";
  else delete document.documentElement.dataset.motion;
  emit();
}

/* ── Ambient ────────────────────────────────────────────────────────── */

let ambientSnapshot: boolean | null = null;

/** Off by default. */
export function ambientOn(): boolean {
  if (ambientSnapshot === null) ambientSnapshot = safeGet(STORAGE_KEYS.ambient) === "on";
  return ambientSnapshot;
}

export function setAmbient(on: boolean): void {
  ambientSnapshot = on;
  safeSet(STORAGE_KEYS.ambient, on ? "on" : "off");
  emit();
}
