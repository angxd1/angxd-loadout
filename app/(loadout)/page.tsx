import type { Metadata } from "next";
import { BOOT_GATE_SCRIPT, BootOverlay } from "@/components/screens/BootOverlay";
import { TitleScreen } from "@/components/screens/TitleScreen";
import { buildLabel } from "@/lib/build";
import { content, filled, getMissions, splitStatus } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const pad2 = (n: number) => String(n).padStart(2, "0");

/** `/` — boot (first visit only) over the title screen. */
export default function TitlePage() {
  const { operator, squads } = content;
  const missions = getMissions().filter((m) => filled(m.name)).length;

  // Boot log: every value from content.json; empty counts drop their line.
  const lines = [
    "Establishing secure link...",
    `Loading operator profile: ${operator.name}`,
    filled(operator.role) ? `Role: ${operator.role}` : undefined,
    missions > 0 ? `Syncing mission data [${pad2(missions)}]` : undefined,
    squads.length > 0 ? `Syncing squad records [${pad2(squads.length)}]` : undefined,
  ].filter((l): l is string => !!l);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BOOT_GATE_SCRIPT }} />
      <BootOverlay lines={lines} subject={operator.name} />
      <TitleScreen
        name={operator.name}
        callsign={operator.callsign}
        roleLine={filled(operator.headline) ? operator.headline : operator.role}
        status={filled(operator.status) ? splitStatus(operator.status).headline : undefined}
        timezone={filled(operator.timezone) ? operator.timezone : undefined}
        city={filled(operator.location) ? operator.location.split(",")[0]?.trim() : undefined}
        buildLabel={buildLabel}
      />
    </>
  );
}
