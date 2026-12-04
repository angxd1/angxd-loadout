"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, type MouseEvent, type ReactNode } from "react";
import { useScreenTransition } from "@/components/hud/ScreenTransition";
import { PadGlyph } from "@/components/hud/PadGlyph";
import { useSound } from "@/lib/audio/AudioProvider";
import { useInputMode } from "@/lib/input/inputMode";

const MENU = "/menu";

function bootActive(): boolean {
  const state = document.documentElement.dataset.boot;
  return state !== "done" && state !== "skip";
}

/** The press: unlock audio (user gesture), confirm cue, wipe, then /menu. */
function useDeploy() {
  const router = useRouter();
  const transition = useScreenTransition();
  const { unlock, play } = useSound();
  return useCallback(() => {
    unlock();
    play("confirm");
    transition(() => router.push(`${MENU}?from=title`));
  }, [router, transition, unlock, play]);
}

/**
 * Full-screen deploy target: Enter/Space anywhere, or a click/tap anywhere
 * except the top bar and links. Ignored while the boot overlay is up.
 */
export function DeployZone({ children }: { children: ReactNode }) {
  const deploy = useDeploy();
  const router = useRouter();

  useEffect(() => {
    router.prefetch(MENU);
  }, [router]);

  // Hydrated: honour an Enter/Space pressed before JS was ready (recorded by the boot gate script).
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.ready = "1";
    if (root.dataset.earlyDeploy) {
      delete root.dataset.earlyDeploy;
      deploy();
    }
  }, [deploy]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || bootActive()) return;
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button")) return; // let focused links/buttons do their own thing
      e.preventDefault();
      deploy();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deploy]);

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (bootActive()) return;
    const target = e.target as HTMLElement;
    if (target.closest("a, button, [data-no-deploy]")) return;
    deploy();
  };

  return (
    // The click target is a convenience; the keyboard path is the Enter handler and the real link below.
    <div className="flex min-h-dvh cursor-pointer flex-col" onClick={onClick}>
      {children}
    </div>
  );
}

/** PRESS ENTER / CLICK TO DEPLOY (TAP TO DEPLOY on touch). A real link, so it works without JS. */
export function DeployPrompt() {
  const deploy = useDeploy();
  const pad = useInputMode() === "pad";
  return (
    <Link
      href={MENU}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        deploy();
      }}
      className="group flex min-h-14 items-center gap-3 px-4 font-mono text-sm font-medium tracking-[0.16em] text-accent uppercase md:text-base"
    >
      <span aria-hidden="true" className="text-line-strong transition-[transform,color] duration-[120ms] group-hover:translate-x-1 group-hover:text-accent group-focus-visible:translate-x-1 group-focus-visible:text-accent">
        ▸
      </span>
      {pad ? (
        <span className="inline-flex items-center gap-2">
          <span className="blink-text">Press</span>
          <PadGlyph button="south" />
          <span className="sr-only">select</span>
          <span className="blink-text">to deploy</span>
        </span>
      ) : (
        <span className="blink-text">
          <span className="pointer-coarse:hidden">Press Enter / Click to deploy</span>
          <span className="hidden pointer-coarse:inline">Tap to deploy</span>
        </span>
      )}
      <span aria-hidden="true" className="text-line-strong transition-[transform,color] duration-[120ms] group-hover:-translate-x-1 group-hover:text-accent group-focus-visible:-translate-x-1 group-focus-visible:text-accent">
        ◂
      </span>
    </Link>
  );
}
