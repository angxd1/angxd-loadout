"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useSound } from "@/lib/audio/AudioProvider";
import { unlockEmblem } from "@/lib/egg";
import { feedCode, onCode, setCodeActive, type CodeInput } from "@/lib/input/secretCode";
import { isTextField } from "@/lib/input/useScreenNav";
import { GoLink } from "./GoLink";
import { showToast } from "./HudToast";
import { OldCodeEmblem } from "./OldCodeEmblem";

const KEYS: Record<string, CodeInput> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  b: "b",
  B: "b",
  a: "a",
  A: "a",
};
const MODIFIERS = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock"]);

/**
 * Listens for the hidden-emblem sequence on HUD screens (M6 brief §3.3).
 * Off on /options (←→ edit settings there) and while typing. The pad feeds
 * the same detector from GamepadBridge. Unlocking shows a toast; it never
 * moves focus or blocks input.
 */
export function HiddenEmblem() {
  const pathname = usePathname();
  const { play } = useSound();

  useEffect(() => {
    setCodeActive(pathname !== "/options");
    return () => setCodeActive(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Pad keys arrive untrusted and are fed by the bridge itself.
      if (!e.isTrusted || MODIFIERS.has(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
      if (isTextField(e.target)) {
        feedCode("other");
        return;
      }
      if (feedCode(KEYS[e.key] ?? "other")) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  useEffect(
    () =>
      onCode(() => {
        const fresh = unlockEmblem();
        play(fresh ? "unlock" : "tick");
        showToast({
          label: fresh ? "Emblem // Unlocked" : "Emblem // On file",
          labelTone: "data",
          icon: (
            <span className="toast-emblem block">
              <OldCodeEmblem size={48} />
            </span>
          ),
          title: <p className="font-display text-2xl leading-none font-bold tracking-[0.06em] text-text-0 uppercase">Old Code</p>,
          line: fresh ? "A hidden emblem. It's saved in your Barracks file." : "Already in your Barracks file.",
          action: (
            <GoLink
              href="/barracks#classified"
              className="font-mono text-xs tracking-[0.08em] text-text-1 uppercase transition-colors duration-[120ms] hover:text-accent focus-visible:text-accent"
            >
              View in Barracks ›
            </GoLink>
          ),
          dismissible: true,
          dwellMs: 8000,
          announce: fresh ? "Hidden emblem unlocked: Old Code. It's shown in Barracks." : "Old Code is already in your Barracks file.",
        });
      }),
    [play],
  );

  return null;
}
