import { BarracksScreen } from "@/components/screens/BarracksScreen";
import { buildBarracks } from "@/lib/barracks.server";
import { content } from "@/lib/content";
import { screenMetadata } from "@/lib/metadata";

const data = buildBarracks(content);

export const metadata = screenMetadata(
  "/barracks",
  "Barracks — about",
  `${data.intro} ${data.record.map((r) => `${r.value} ${r.label.toLowerCase()}`).join(" · ")}.`,
);

/** `/barracks` — operator file, service record, commendations and bio. */
export default function BarracksPage() {
  return <BarracksScreen data={data} />;
}
