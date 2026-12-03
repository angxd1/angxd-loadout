import type { ReactNode } from "react";
import { HudChrome } from "@/components/hud/HudChrome";
import { buildLabel } from "@/lib/build";
import { content, filled } from "@/lib/content";
import { missionRefs } from "@/lib/campaign.server";
import { buildTickerLines } from "@/lib/menu.server";

/** Persistent HUD for every Loadout screen after the title; survives route changes. */
export default function HudLayout({ children }: { children: ReactNode }) {
  const { operator } = content;
  return (
    <HudChrome
      name={operator.name}
      role={filled(operator.role) ? operator.role : undefined}
      timezone={filled(operator.timezone) ? operator.timezone : undefined}
      city={filled(operator.location) ? operator.location.split(",")[0]?.trim() : undefined}
      buildLabel={buildLabel}
      tickerLines={buildTickerLines(content)}
      missions={missionRefs()}
      resume={filled(operator.links.resume) ? operator.links.resume : undefined}
    >
      {children}
    </HudChrome>
  );
}
