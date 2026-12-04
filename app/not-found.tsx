import type { Metadata } from "next";
import { MissionFailed } from "@/components/screens/MissionFailed";
import { missionRefs } from "@/lib/campaign.server";
import { content, filled } from "@/lib/content";

/** Overrides the root layout's "index, follow" so the page carries a single noindex. */
export const metadata: Metadata = {
  title: "Mission failed (404)",
  robots: { index: false, follow: true },
};

/** One 404 for unknown routes, nested routes and unknown mission slugs (M6 brief §3.2.1). */
export default function NotFound() {
  const { operator } = content;
  return (
    <MissionFailed
      name={operator.name}
      role={filled(operator.role) ? operator.role : undefined}
      missionsOnFile={missionRefs().length}
    />
  );
}
