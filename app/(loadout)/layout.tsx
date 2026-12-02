import type { ReactNode } from "react";
import { LoadoutProviders } from "@/components/screens/LoadoutProviders";

/** Loadout experience: audio, motion and transitions, plus the 3% noise layer (§6). */
export default function LoadoutLayout({ children }: { children: ReactNode }) {
  return (
    <LoadoutProviders>
      <div aria-hidden="true" className="hud-noise" />
      {children}
    </LoadoutProviders>
  );
}
