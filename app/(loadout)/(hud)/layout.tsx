import type { ReactNode } from "react";
import { HudChrome } from "@/components/hud/HudChrome";
import { buildLabel } from "@/lib/build";
import { content, filled } from "@/lib/content";
import { LiveProvider } from "@/lib/live/LiveProvider";
import { missionRefs } from "@/lib/campaign.server";
import { buildTickerLines } from "@/lib/menu.server";

/**
 * Persistent HUD for every Loadout screen after the title; survives route
 * changes. LiveProvider lives here only: the title and /recruiter never call the API.
 */
export default function HudLayout({ children }: { children: ReactNode }) {
  const { operator } = content;
  return (
    <LiveProvider>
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
    </LiveProvider>
  );
}
