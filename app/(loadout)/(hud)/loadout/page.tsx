import { LoadoutScreen } from "@/components/screens/LoadoutScreen";
import { content } from "@/lib/content";
import { buildLoadout } from "@/lib/loadout.server";
import { screenMetadata } from "@/lib/metadata";

const data = buildLoadout(content);

export const metadata = screenMetadata(
  "/loadout",
  "Loadout — skills",
  `Skills of ${content.operator.name}: ${data.slots.map((s) => `${s.label || s.slot} (${s.skills.slice(0, 3).map((k) => k.name).join(", ")})`).join("; ")}. Each links to the projects that used it.`,
);

/** `/loadout` — skills as a loadout; each skill links to the missions and roles that used it. */
export default function LoadoutPage() {
  return <LoadoutScreen data={data} name={content.operator.name} />;
}
