"use client";

import { useEffect } from "react";
import { useSound } from "@/lib/audio/AudioProvider";
import { ignoreKey, useBackKey } from "@/lib/input/useScreenNav";

/** INTEL keys: Enter / O open the PDF in a new tab, D downloads, Esc back. Ignored while the PDF has focus. */
export function IntelKeys({ href }: { href: string }) {
  const { play } = useSound();
  useBackKey();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ignoreKey(e) || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("object")) return;
      // Enter on a focused link/button keeps its native behaviour.
      if (e.key === "Enter" && target && target !== document.body && target.matches("a, button")) return;
      const key = e.key.toLowerCase();
      if (key === "enter" || key === "o") {
        e.preventDefault();
        play("confirm");
        window.open(href, "_blank", "noopener");
      } else if (key === "d") {
        e.preventDefault();
        play("confirm");
        document.querySelector<HTMLAnchorElement>("[data-intel-download]")?.click();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [href, play]);

  return null;
}
