"use client";

import { useEffect, useState } from "react";
import { Emblem } from "@/components/hud/Emblem";
import { Loader } from "@/components/hud/Loader";
import { isUnlocked, play } from "@/lib/audio/engine";
import { prefersReducedMotion } from "@/lib/settings";
import { STORAGE_KEYS, safeGet, safeSet } from "@/lib/storage";

const BOOT_MS = 1800;
const CONNECT_MS = 1400;

/** Set by OPTIONS › REPLAY BOOT before navigating to `/`. */
let replayRequested = false;
export function requestBootReplay(): void {
  replayRequested = true;
  delete document.documentElement.dataset.boot;
}

function finish(): void {
  document.documentElement.dataset.boot = "done";
  safeSet(STORAGE_KEYS.booted, "1");
}

/**
 * Inline script that runs before first paint: returning visitors and
 * reduced-motion users never see a boot frame. Rendered just before the overlay.
 */
export const BOOT_GATE_SCRIPT = `(function(){var d=document.documentElement;try{if(!d.dataset.boot&&(localStorage.getItem("${STORAGE_KEYS.booted}")==="1"||localStorage.getItem("${STORAGE_KEYS.motion}")==="reduce"||matchMedia("(prefers-reduced-motion: reduce)").matches))d.dataset.boot="skip"}catch(e){}
addEventListener("keydown",function h(e){if(d.dataset.ready){removeEventListener("keydown",h);return}if(d.dataset.boot==="skip"&&(e.key==="Enter"||e.key===" ")&&!(e.target&&e.target.closest&&e.target.closest("a,button"))){d.dataset.earlyDeploy="1";removeEventListener("keydown",h)}})})();`;

/**
 * Boot sequence (DESIGN.md §7), ≤1.8s. The whole timeline is CSS, so it plays
 * and ends without JS. JS adds skipping (any key, click or tap — swallowed so it
 * doesn't also deploy), the booted flag, and the boot cue on replays.
 */
export function BootOverlay({ lines, subject }: { lines: string[]; subject: string }) {
  // Remount key so a replay restarts every CSS animation.
  const [run] = useState(() => (replayRequested ? 1 : 0));

  useEffect(() => {
    const root = document.documentElement;
    const reduced = prefersReducedMotion();
    if (replayRequested && !reduced) {
      replayRequested = false;
    } else if (root.dataset.boot === "done" || root.dataset.boot === "skip" || safeGet(STORAGE_KEYS.booted) === "1" || reduced) {
      root.dataset.boot = root.dataset.boot ?? "skip";
      return;
    }

    const skip = (e: Event) => {
      // Tab still moves focus; every other key/tap is swallowed so it doesn't also deploy.
      if (!(e instanceof KeyboardEvent && e.key === "Tab")) {
        e.preventDefault();
        e.stopPropagation();
      }
      finish();
      cleanup();
    };
    const opts = { capture: true } as const;
    window.addEventListener("keydown", skip, opts);
    window.addEventListener("pointerdown", skip, opts);
    const sound = window.setTimeout(() => {
      if (isUnlocked()) play("boot");
    }, CONNECT_MS);
    const done = window.setTimeout(() => {
      finish();
      cleanup();
    }, BOOT_MS);

    function cleanup() {
      window.removeEventListener("keydown", skip, opts);
      window.removeEventListener("pointerdown", skip, opts);
      window.clearTimeout(sound);
      window.clearTimeout(done);
    }
    return cleanup;
  }, []);

  return (
    <div key={run} className="boot-overlay fixed inset-0 z-[60] bg-bg-0" data-testid="boot">
      <p aria-hidden="true" className="absolute top-8 left-4 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase md:left-8">
        SYS {"// "}Boot
      </p>
      <div className="boot-glitch mx-auto mt-[24vh] w-[calc(100%-32px)] max-w-[560px] md:mt-[32vh]">
        <Emblem size={72} className="boot-emblem mb-6 h-14 w-14 md:h-[72px] md:w-[72px]" />
        <Loader lines={lines} subject={subject} doneLine="Connected" />
      </div>
      <p aria-hidden="true" className="absolute right-4 bottom-8 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase md:right-8">
        <span className="pointer-coarse:hidden">Press any key to skip</span>
        <span className="hidden pointer-coarse:inline">Tap to skip</span>
      </p>
    </div>
  );
}
