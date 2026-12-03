"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ambientOn, subscribeSettings } from "@/lib/settings";
import { useSound } from "./AudioProvider";
import { setAmbientWanted } from "./engine";

/**
 * Keeps the ambient bed in sync with OPTIONS › AMBIENT and SOUND. Pauses on
 * hidden tabs, and stops on unmount (leaving Loadout), so /recruiter is silent.
 */
export function AmbientBed() {
  const { enabled } = useSound();
  const wanted = useSyncExternalStore(subscribeSettings, ambientOn, () => false);

  useEffect(() => {
    const sync = () => setAmbientWanted(wanted && enabled && document.visibilityState === "visible");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      setAmbientWanted(false);
    };
  }, [wanted, enabled]);

  return null;
}
