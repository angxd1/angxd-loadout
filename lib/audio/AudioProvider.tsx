"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { STORAGE_KEYS, safeGet, safeSet } from "@/lib/storage";
import { isSupported, play as playCue, setEnabled as setEngineEnabled, unlock, type Cue } from "./engine";

type SoundContextValue = {
  supported: boolean;
  enabled: boolean;
  setEnabled: (on: boolean) => void;
  play: (cue: Cue) => void;
  /** Call from a user gesture (title press). */
  unlock: () => void;
};

/* ── Persisted on/off flag as a tiny external store ─────────────────── */
const listeners = new Set<() => void>();
let enabledSnapshot: boolean | null = null;

function getEnabled(): boolean {
  if (enabledSnapshot === null) {
    enabledSnapshot = safeGet(STORAGE_KEYS.sound) !== "off";
    setEngineEnabled(enabledSnapshot);
  }
  return enabledSnapshot;
}

function setEnabled(on: boolean): void {
  enabledSnapshot = on;
  setEngineEnabled(on);
  safeSet(STORAGE_KEYS.sound, on ? "on" : "off");
  if (on) {
    unlock();
    playCue("confirm");
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const noopSubscribe = () => () => {};

const SoundContext = createContext<SoundContextValue | null>(null);

/**
 * Sound state for Loadout routes. Audio unlocks on the first gesture anywhere
 * (covers direct loads of /menu); the on/off choice persists in localStorage.
 */
export function AudioProvider({ children }: { children: ReactNode }) {
  const supported = useSyncExternalStore(noopSubscribe, isSupported, () => false);
  const enabled = useSyncExternalStore(subscribe, getEnabled, () => true);

  useEffect(() => {
    const onGesture = () => unlock();
    window.addEventListener("pointerdown", onGesture, { once: true });
    window.addEventListener("keydown", onGesture, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
  }, []);

  const value = useMemo<SoundContextValue>(
    () => ({ supported, enabled, setEnabled, play: playCue, unlock }),
    [supported, enabled],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

const SILENT: SoundContextValue = {
  supported: false,
  enabled: false,
  setEnabled: () => {},
  play: () => {},
  unlock: () => {},
};

export function useSound(): SoundContextValue {
  return useContext(SoundContext) ?? SILENT;
}
