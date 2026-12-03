"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, type MouseEvent } from "react";
import { useScreenTransition } from "@/components/hud/ScreenTransition";
import { useSound } from "@/lib/audio/AudioProvider";

export function isTextField(el: EventTarget | null): boolean {
  return el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

/** True for key events a screen shortcut should ignore (modifiers, typing, already handled). */
export function ignoreKey(e: KeyboardEvent): boolean {
  return e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || isTextField(e.target);
}

/** In-app screen change with cue + wipe. `go(href)` navigates; `link(href)` is an onClick for real <a>s. */
export function useGo() {
  const router = useRouter();
  const transition = useScreenTransition();
  const { play } = useSound();

  const go = useCallback(
    (href: string, cue: "confirm" | "back" = "confirm") => {
      play(cue);
      transition(() => router.push(href));
    },
    [play, router, transition],
  );

  const link = useCallback(
    (href: string, cue: "confirm" | "back" = "confirm") => (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      go(href, cue);
    },
    [go],
  );

  return { go, link };
}

/** Esc / Backspace (not while typing) return to `href` with the back cue. */
export function useBackKey(href = "/menu", enabled = true) {
  const { go } = useGo();
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (ignoreKey(e)) return;
      if (e.key === "Escape" || e.key === "Backspace") {
        e.preventDefault();
        go(href, "back");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, go, href]);
}
