import { SquadsScreen } from "@/components/screens/SquadsScreen";
import { content } from "@/lib/content";
import { screenMetadata } from "@/lib/metadata";
import { buildSquads } from "@/lib/squads.server";

const data = buildSquads(content);

export const metadata = screenMetadata(
  "/squads",
  "Squads — experience",
  `Experience of ${content.operator.name}: ${data.squads.map((s) => `${s.role} at ${s.org}`).join(", ")}.`,
);

/** `/squads` — every role as a service row, built from content.json on the server. */
export default function SquadsPage() {
  return <SquadsScreen data={data} name={content.operator.name} />;
}
