/**
 * The hidden emblem's unlock state (M6 brief §3.3.5): an ISO date in
 * localStorage via the try/catch helpers, with an in-memory fallback so the
 * unlock still works for this session when storage is blocked.
 */
import { STORAGE_KEYS, safeGet, safeRemove, safeSet } from "./storage";

let memory: string | null = null;
let snapshot: string | null | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function valid(value: string | null): string | null {
  return value && !Number.isNaN(Date.parse(value)) ? value : null;
}

/** ISO date the visitor unlocked it, or null when locked. */
export function emblemUnlockedAt(): string | null {
  if (snapshot === undefined) snapshot = valid(safeGet(STORAGE_KEYS.emblem)) ?? valid(memory);
  return snapshot;
}

/** Returns false if it was already unlocked. */
export function unlockEmblem(now = new Date()): boolean {
  if (emblemUnlockedAt()) return false;
  memory = now.toISOString();
  safeSet(STORAGE_KEYS.emblem, memory);
  snapshot = memory;
  emit();
  return true;
}

export function forgetEmblem(): void {
  memory = null;
  safeRemove(STORAGE_KEYS.emblem);
  snapshot = null;
  emit();
}

export function subscribeEmblem(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
