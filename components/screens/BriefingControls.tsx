"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { hasNavigatedInApp, useScreenTransition } from "@/components/hud/ScreenTransition";
import { useSound } from "@/lib/audio/AudioProvider";
import { rememberMission } from "@/lib/campaign";

const stampedThisSession = new Set<string>();

function isTextField(el: EventTarget | null): boolean {
  return el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

/**
 * Briefing keyboard + focus island: ←/] and →/[ switch missions (wrapping),
 * Esc/Backspace return to /campaign with this mission selected. Arrow up/down,
 * Space and paging keys are left to native scrolling.
 */
export function BriefingControls({ slug, prev, next }: { slug: string; prev: string; next: string }) {
  const router = useRouter();
  const transition = useScreenTransition();
  const { play } = useSound();

  useEffect(() => {
    rememberMission(slug);
    // Client navigation into a briefing: start at the top and give screen readers the mission name.
    if (hasNavigatedInApp()) {
      window.scrollTo(0, 0);
      document.getElementById("briefing-title")?.focus({ preventScroll: true });
    }

    const stamp = document.querySelector('[data-stamp="status"]');
    const onLand = () => {
      if (stampedThisSession.has(slug)) return;
      stampedThisSession.add(slug);
      play("stamp");
    };
    stamp?.addEventListener("animationend", onLand, { once: true });

    const go = (href: string, cue: "confirm" | "back") => {
      play(cue);
      transition(() => router.push(href));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || isTextField(e.target)) return;
      if (e.key === "ArrowRight" || e.key === "]") {
        e.preventDefault();
        go(`/campaign/${next}`, "confirm");
      } else if (e.key === "ArrowLeft" || e.key === "[") {
        e.preventDefault();
        go(`/campaign/${prev}`, "confirm");
      } else if (e.key === "Escape" || e.key === "Backspace") {
        e.preventDefault();
        rememberMission(slug);
        go("/campaign", "back");
      }
    };
    window.addEventListener("keydown", onKey);
    // Marks the briefing's keys as live (tests wait on this instead of sleeping).
    document.documentElement.dataset.briefing = slug;
    return () => {
      delete document.documentElement.dataset.briefing;
      window.removeEventListener("keydown", onKey);
      stamp?.removeEventListener("animationend", onLand);
    };
  }, [slug, prev, next, play, router, transition]);

  return null;
}
