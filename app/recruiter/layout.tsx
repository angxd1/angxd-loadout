import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";

/** Recruiter mode keeps its plain footer; Loadout screens carry the disclaimer in their HUD. */
export default function RecruiterLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SiteFooter />
    </>
  );
}
