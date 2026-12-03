"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import type { ReactNode } from "react";
import { ScreenTransitionProvider } from "@/components/hud/ScreenTransition";
import { AmbientBed } from "@/lib/audio/AmbientBed";
import { AudioProvider } from "@/lib/audio/AudioProvider";
import { useReducedMotion } from "@/lib/input/usePointerKind";

/** Client providers for Loadout routes only (never imported by /recruiter). */
export function LoadoutProviders({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <AudioProvider>
      <AmbientBed />
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion={reduced ? "always" : "user"}>
          <ScreenTransitionProvider>{children}</ScreenTransitionProvider>
        </MotionConfig>
      </LazyMotion>
    </AudioProvider>
  );
}
