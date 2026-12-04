/**
 * Gamepad poller (M6 brief §3.1.1–3.1.2). Loaded on demand (first
 * `gamepadconnected`), never in recruiter mode. One rAF loop, and only while a
 * pad is connected and the tab is visible: with nothing connected there is no
 * loop and no timer. Emits semantic inputs; it never touches the DOM itself.
 * Nothing here throws to the UI.
 */

export type PadInput = "up" | "down" | "left" | "right" | "select" | "back" | "action" | "prev" | "next" | "menu";
type Direction = "up" | "down" | "left" | "right";

export type PadHandlers = {
  onInput: (input: PadInput) => void;
  /** Right stick Y, px per frame. */
  onScroll: (dy: number) => void;
  onConnect: (index: number) => void;
  onDisconnect: () => void;
};

/** Standard Gamepad layout indices → semantic input (directions handled separately). */
const BUTTONS: Partial<Record<number, PadInput>> = { 0: "select", 1: "back", 2: "action", 4: "prev", 5: "next", 9: "menu" };
const DPAD: Partial<Record<number, Direction>> = { 12: "up", 13: "down", 14: "left", 15: "right" };

const ENGAGE = 0.5;
const RELEASE = 0.35;
const SCROLL_DEADZONE = 0.25;
const REPEAT_FIRST_MS = 380;
const REPEAT_MS = 110;

function pads(): Gamepad[] {
  try {
    return Array.from(navigator.getGamepads?.() ?? []).filter((p): p is Gamepad => p !== null && p.connected);
  } catch {
    return [];
  }
}

/** The first connected pad, preferring the standard mapping. */
function activePad(): Gamepad | undefined {
  const list = pads();
  return list.find((p) => p.mapping === "standard") ?? list[0];
}

function pressed(p: Gamepad, i: number): boolean {
  const b = p.buttons[i];
  return b !== undefined && (b.pressed || b.value > 0.5);
}

export function startGamepad(handlers: PadHandlers): () => void {
  if (typeof navigator === "undefined" || !("getGamepads" in navigator)) return () => {};

  let frame = 0;
  let held: Direction | null = null;
  let heldSince = 0;
  let lastRepeat = 0;
  let stick: Direction | null = null;
  let prevButtons = new Set<number>();
  let connected = pads().length > 0;

  const safe = (fn: () => void) => {
    try {
      fn();
    } catch {
      // a pad must never break the page
    }
  };

  const readDirection = (p: Gamepad): Direction | null => {
    const standard = p.mapping === "standard";
    if (standard) {
      for (const [i, dir] of Object.entries(DPAD)) if (pressed(p, Number(i))) return dir ?? null;
    }
    const x = p.axes[0] ?? 0;
    const y = p.axes[1] ?? 0;
    const mag = Math.hypot(x, y);
    // Hysteresis: engage past 0.5, hold until below 0.35. Dominant axis wins (no diagonals).
    if (stick ? mag < RELEASE : mag < ENGAGE) stick = null;
    else stick = Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up";
    return stick;
  };

  const tick = (now: number) => {
    frame = 0;
    const p = activePad();
    if (!p) return;
    safe(() => {
      const standard = p.mapping === "standard";

      // Directions: edge + repeat (380ms, then every 110ms).
      const dir = readDirection(p);
      if (dir !== held) {
        held = dir;
        heldSince = now;
        lastRepeat = now;
        if (dir) handlers.onInput(dir);
      } else if (dir && now - heldSince >= REPEAT_FIRST_MS && now - lastRepeat >= (lastRepeat === heldSince ? REPEAT_FIRST_MS : REPEAT_MS)) {
        lastRepeat = now;
        handlers.onInput(dir);
      }

      // Buttons: edge-triggered, never repeat. Non-standard pads: 0/1 only.
      const down = new Set<number>();
      for (const key of Object.keys(BUTTONS)) {
        const i = Number(key);
        if (!standard && i > 1) continue;
        if (pressed(p, i)) down.add(i);
      }
      for (const i of down) {
        const input = BUTTONS[i];
        if (!prevButtons.has(i) && input) handlers.onInput(input);
      }
      prevButtons = down;

      // Right stick Y scrolls.
      const ry = standard ? (p.axes[3] ?? 0) : 0;
      if (Math.abs(ry) > SCROLL_DEADZONE) handlers.onScroll(ry * 24);
    });
    schedule();
  };

  const schedule = () => {
    if (frame || !connected || document.visibilityState !== "visible") return;
    frame = requestAnimationFrame(tick);
  };

  const stop = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };

  const onConnect = (e: GamepadEvent) => {
    connected = true;
    safe(() => handlers.onConnect(e.gamepad.index));
    schedule();
  };
  const onDisconnect = () => {
    connected = pads().length > 0;
    if (!connected) {
      stop();
      held = null;
      stick = null;
      prevButtons = new Set();
      safe(() => handlers.onDisconnect());
    }
  };
  const onVisibility = () => {
    if (document.visibilityState === "visible") schedule();
    else stop();
  };

  window.addEventListener("gamepadconnected", onConnect);
  window.addEventListener("gamepaddisconnected", onDisconnect);
  document.addEventListener("visibilitychange", onVisibility);
  // Pads connected before a client navigation don't fire the event again.
  const first = activePad();
  if (first) {
    // Don't treat buttons already held at start (e.g. the one that connected the pad) as fresh presses.
    prevButtons = new Set(Object.keys(BUTTONS).map(Number).filter((i) => pressed(first, i)));
    safe(() => handlers.onConnect(first.index));
  }
  schedule();

  return () => {
    stop();
    window.removeEventListener("gamepadconnected", onConnect);
    window.removeEventListener("gamepaddisconnected", onDisconnect);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
