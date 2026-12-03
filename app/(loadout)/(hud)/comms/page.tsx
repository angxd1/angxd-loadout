import { CommsScreen } from "@/components/screens/CommsScreen";
import { buildComms } from "@/lib/comms.server";
import { content } from "@/lib/content";
import { screenMetadata } from "@/lib/metadata";

const data = buildComms(content);

export const metadata = screenMetadata(
  "/comms",
  "Comms — contact",
  `Contact ${data.name}: ${data.channels.map((c) => c.label).join(", ")}.${data.status ? ` ${data.status}.` : ""}`,
);

/** `/comms` — contact channels with their real values, copy-to-clipboard and status. */
export default function CommsPage() {
  return <CommsScreen data={data} />;
}
