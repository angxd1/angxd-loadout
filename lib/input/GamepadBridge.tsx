"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { setPadConnected } from "@/components/hud/PadStatus";
import { showToast } from "@/components/hud/HudToast";
import { PadGlyph } from "@/components/hud/PadGlyph";
import { useSound } from "@/lib/audio/AudioProvider";
import { prefersReducedMotion } from "@/lib/settings";
import type { PadInput } from "./gamepad";
import { setInputMode } from "./inputMode";
import { feedCode, type CodeInput } from "./secretCode";
import { isTextField, useGo } from "./useScreenNav";

const TABBABLE = 'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const CLICKABLE = 'a[href], button, input[type="checkbox"], input[type="radio"], [role="button"], [role="link"], [role="option"], [role="tab"], [role="switch"], [role="menuitem"]';
const ARROWS: Record<"up" | "down" | "left" | "right", string> = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };
/** West face runs the screen's letter shortcut, where there is one. */
const ACTION_KEY: Record<string, string> = { "/comms": "c", "/intel": "d" };

/** Send a key the way a keyboard would, from the focused element. Returns true if a handler took it. */
function sendKey(key: string): boolean {
  const target = document.activeElement instanceof HTMLElement ? document.activeElement : document.body;
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

function isShown(el: HTMLElement): boolean {
  if (el.closest('[inert], [aria-hidden="true"]')) return false;
  const style = getComputedStyle(el);
  return style.visibility !== "hidden" && el.getClientRects().length > 0;
}

/** Like Tab / Shift+Tab: next or previous tab stop, wrapping. Roving groups stay one stop. */
function moveFocus(step: 1 | -1): void {
  const stops = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE)).filter((el) => el.tabIndex >= 0 && isShown(el));
  if (stops.length === 0) return;
  const at = stops.indexOf(document.activeElement as HTMLElement);
  const next = stops[at === -1 ? (step === 1 ? 0 : stops.length - 1) : (at + step + stops.length) % stops.length];
  next?.focus({ preventScroll: true });
  next?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/** Nothing focused and no menu took the arrow: start at the first tab stop in main. */
function focusMain(): void {
  const first = Array.from(document.querySelectorAll<HTMLElement>(`main ${TABBABLE.split(", ").join(", main ")}`)).find(
    (el) => el.tabIndex >= 0 && isShown(el),
  );
  first?.focus();
}

/** Announce a pad once per connection, not again on every remount (e.g. back from recruiter mode). */
let announced = false;

const codeInput = (input: PadInput): CodeInput =>
  input === "up" || input === "down" || input === "left" || input === "right"
    ? input
    : input === "back"
      ? "b"
      : input === "select"
        ? "a"
        : "other";

/**
 * Maps pad input onto the existing keyboard model (M6 brief §3.1.3): arrows,
 * Enter and Escape are dispatched as key events so useMenuNav, useBackKey and
 * the lobby's rules work unchanged; select falls back to click() because
 * synthetic keys don't activate links or buttons. Mounted in LoadoutProviders
 * only. The poller itself loads on the first connected pad.
 */
export function GamepadBridge() {
  const pathname = usePathname();
  const { go } = useGo();
  const { play, unlock } = useSound();
  const ctx = useRef({ pathname, go, play, unlock });
  useEffect(() => {
    ctx.current = { pathname, go, play, unlock };
  }, [pathname, go, play, unlock]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("getGamepads" in navigator)) return;
    let stop: (() => void) | null = null;
    let cancelled = false;

    const handle = (input: PadInput) => {
      setInputMode("pad");
      const { pathname: path, go: goTo, unlock: unlockAudio } = ctx.current;
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const typing = isTextField(active);
      // Like the keyboard: inputs in a text field never count toward the hidden code.
      if (feedCode(typing ? "other" : codeInput(input))) return;

      switch (input) {
        case "up":
        case "down":
          if (typing) return moveFocus(input === "down" ? 1 : -1);
          if (!sendKey(ARROWS[input]) && (!active || active === document.body)) focusMain();
          return;
        case "left":
        case "right":
          if (!typing) sendKey(ARROWS[input]);
          return;
        case "select": {
          unlockAudio();
          if (typing) return;
          const handled = sendKey("Enter");
          if (!handled && active && active !== document.body && active.matches(CLICKABLE)) active.click();
          return;
        }
        case "back":
          sendKey("Escape");
          return;
        case "action": {
          const key = ACTION_KEY[path];
          if (key && !typing) sendKey(key);
          return;
        }
        case "prev":
        case "next":
          return moveFocus(input === "next" ? 1 : -1);
        case "menu":
          unlockAudio();
          if (path === "/") sendKey("Enter");
          else if (path !== "/menu") goTo("/menu");
          return;
      }
    };

    const begin = () => {
      if (stop || cancelled) return;
      stop = () => {}; // claim the slot while the poller loads
      import("./gamepad")
        .then(({ startGamepad }) => {
          if (cancelled) return;
          stop = startGamepad({
            onInput: handle,
            onScroll: (dy) => window.scrollBy(0, dy),
            onConnect: () => {
              setPadConnected(true);
              setInputMode("pad");
              if (announced) return;
              announced = true;
              ctx.current.play("confirm");
              showToast({
                label: "Input // Controller",
                title: (
                  <p className="font-mono text-[13px] font-medium tracking-[0.08em] text-text-0 uppercase">
                    <span className="text-ok">●</span> Controller connected
                  </p>
                ),
                line: (
                  <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1">
                    D-pad moves · <PadGlyph button="south" /> select · <PadGlyph button="east" /> back ·{" "}
                    <PadGlyph button="shoulder-l" />
                    <PadGlyph button="shoulder-r" /> next control.
                  </span>
                ),
                dwellMs: 4000,
                announce: "Controller connected.",
              });
            },
            onDisconnect: () => {
              setPadConnected(false);
              setInputMode("keyboard");
              announced = false;
              ctx.current.play("back");
              showToast({
                label: "Input // Controller",
                title: <p className="font-mono text-[13px] font-medium tracking-[0.08em] text-text-0 uppercase">○ Controller disconnected</p>,
                line: "Keyboard and mouse still work.",
                dwellMs: 3000,
                announce: "Controller disconnected.",
              });
            },
          });
        })
        .catch(() => {
          stop = null;
        });
    };

    const onConnect = () => begin();
    window.addEventListener("gamepadconnected", onConnect);
    try {
      if (Array.from(navigator.getGamepads()).some((p) => p?.connected)) begin();
    } catch {
      // no pads
    }
    return () => {
      cancelled = true;
      window.removeEventListener("gamepadconnected", onConnect);
      stop?.();
      setPadConnected(false);
    };
  }, []);

  return null;
}
