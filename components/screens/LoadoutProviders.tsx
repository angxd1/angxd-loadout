"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { HudToastHost } from "@/components/hud/HudToast";
import { ScreenTransitionProvider } from "@/components/hud/ScreenTransition";
import { AmbientBed } from "@/lib/audio/AmbientBed";
import { AudioProvider } from "@/lib/audio/AudioProvider";
import { GamepadBridge } from "@/lib/input/GamepadBridge";
import { useReducedMotion } from "@/lib/input/usePointerKind";

const loadFeatures = () => import("./motionFeatures").then((m) => m.default);

/** Client providers for Loadout routes only (never imported by /recruiter). */
export function LoadoutProviders({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <AudioProvider>
      <AmbientBed />
      <LazyMotion features={loadFeatures} strict>
        <MotionConfig reducedMotion={reduced ? "always" : "user"}>
          <ScreenTransitionProvider>
            {children}
            <GamepadBridge />
            <HudToastHost />
          </ScreenTransitionProvider>
        </MotionConfig>
      </LazyMotion>
    </AudioProvider>
  );
}
