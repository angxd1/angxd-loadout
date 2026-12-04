/**
 * localStorage helpers. Every access is wrapped in try/catch (CLAUDE.md rule 9):
 * storage can be missing (SSR), blocked (privacy mode) or full.
 */

export const STORAGE_KEYS = {
  booted: "loadout:booted",
  sound: "loadout:sound",
  motion: "loadout:motion",
  ambient: "loadout:ambient",
  lobbyName: "loadout:lobby-name",
  emblem: "loadout:emblem-old-code",
} as const;

export function safeGet(key: string): string | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSet(key: string, value: string): void {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value);
  } catch {
    // ignore: the experience works without persistence
  }
}

export function safeRemove(key: string): void {
  try {
    if (typeof window !== "undefined") window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
