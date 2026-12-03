"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion, subscribeSettings } from "@/lib/settings";

const QUERY = "(pointer: coarse)";

function subscribe(cb: () => void): () => void {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}

/** "coarse" on touch-first devices, "fine" otherwise (and on the server). */
export function usePointerKind(): "fine" | "coarse" {
  return useSyncExternalStore(
    subscribe,
    () => (window.matchMedia(QUERY).matches ? "coarse" : "fine"),
    () => "fine",
  );
}

/** True when the OS asks for reduced motion or the visitor chose REDUCED in OPTIONS. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeSettings, prefersReducedMotion, () => false);
}
