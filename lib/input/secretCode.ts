/**
 * Hidden-emblem sequence detector (M6 brief §3.3.1), shared by the keyboard
 * listener and the pad bridge: ↑ ↑ ↓ ↓ ← → ← → then B A (pad: east, south).
 *
 * Directions are never swallowed, so the code can't break navigation. Only
 * after all eight directions match is the detector armed (2s); while armed,
 * the B and A inputs are consumed so B doesn't go back and A doesn't move left.
 * Any other input, or a gap over 1.2s, resets it.
 */

export type CodeInput = "up" | "down" | "left" | "right" | "b" | "a" | "other";

const SEQUENCE: readonly CodeInput[] = ["up", "up", "down", "down", "left", "right", "left", "right", "b", "a"];
const DIRECTIONS = 8;
const GAP_MS = 1200;
const ARMED_MS = 2000;

let index = 0;
let last = 0;
let active = false;
const listeners = new Set<() => void>();

/** HUD screens turn the detector on; /options, the title and text fields keep it off. */
export function setCodeActive(on: boolean): void {
  active = on;
  index = 0;
}

export function onCode(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Feed one input. Returns true when the caller must swallow it (armed B / A). */
export function feedCode(input: CodeInput, now = Date.now()): boolean {
  if (!active) return false;
  const armed = index >= DIRECTIONS;
  const limit = armed ? ARMED_MS : GAP_MS;
  if (index > 0 && now - last > limit) index = 0;

  if (input === SEQUENCE[index]) {
    index += 1;
    last = now;
    if (index === SEQUENCE.length) {
      index = 0;
      listeners.forEach((l) => l());
    }
    // B and A only ever match while armed: swallow them. Directions pass through.
    return input === "b" || input === "a";
  }

  // A stray ↑ can still start (or, after ↑↑, continue) the sequence.
  index = input === "up" ? (index === 2 ? 2 : 1) : 0;
  last = now;
  return false;
}
