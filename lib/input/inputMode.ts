"use client";

import { useSyncExternalStore } from "react";

/**
 * Last-used input (M6 brief §3.1.5): drives which hint glyphs show and the
 * pad focus rule (`html[data-input="pad"] :focus`). Only trusted events count,
 * so the pad's own synthetic key events never flip the mode back.
 */
export type InputMode = "keyboard" | "pointer" | "pad";

let mode: InputMode = "keyboard";
const listeners = new Set<() => void>();
let detach: (() => void) | null = null;

export function getInputMode(): InputMode {
  return mode;
}

export function setInputMode(next: InputMode): void {
  if (next === mode) return;
  mode = next;
  try {
    if (next === "keyboard") delete document.documentElement.dataset.input;
    else document.documentElement.dataset.input = next;
  } catch {
    // no document: nothing to mirror
  }
  listeners.forEach((l) => l());
}

function attach(): () => void {
  let origin: { x: number; y: number } | null = null;
  const onKey = (e: KeyboardEvent) => {
    if (e.isTrusted) setInputMode("keyboard");
  };
  const onPointerDown = (e: PointerEvent) => {
    if (e.isTrusted) setInputMode("pointer");
  };
  const onMouseMove = (e: MouseEvent) => {
    if (!e.isTrusted || mode === "pointer") return;
    if (!origin) {
      origin = { x: e.clientX, y: e.clientY };
      return;
    }
    if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 8) {
      origin = null;
      setInputMode("pointer");
    }
  };
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("pointerdown", onPointerDown, true);
  window.addEventListener("mousemove", onMouseMove, { passive: true });
  return () => {
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("pointerdown", onPointerDown, true);
    window.removeEventListener("mousemove", onMouseMove);
  };
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!detach) detach = attach();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && detach) {
      detach();
      detach = null;
    }
  };
}

/** "keyboard" on the server and until another input is used. */
export function useInputMode(): InputMode {
  return useSyncExternalStore(subscribe, getInputMode, () => "keyboard");
}
