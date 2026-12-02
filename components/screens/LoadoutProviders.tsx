"use client";

import { LazyMotion, domAnimation } from "motion/react";
import type { ReactNode } from "react";
import { ScreenTransitionProvider } from "@/components/hud/ScreenTransition";
import { AudioProvider } from "@/lib/audio/AudioProvider";

/** Client providers for Loadout routes only (never imported by /recruiter). */
export function LoadoutProviders({ children }: { children: ReactNode }) {
  return (
    <AudioProvider>
      <LazyMotion features={domAnimation} strict>
        <ScreenTransitionProvider>{children}</ScreenTransitionProvider>
      </LazyMotion>
    </AudioProvider>
  );
}
