import { IntelScreen } from "@/components/screens/IntelScreen";
import { content } from "@/lib/content";
import { buildIntel } from "@/lib/intel.server";
import { screenMetadata } from "@/lib/metadata";

const data = buildIntel(content);

export const metadata = screenMetadata("/intel", "Intel — resume", `${data.name}'s resume as a PDF${data.size ? ` (${data.size})` : ""}: read it here or download it.`);

/** `/intel` — the resume PDF: embedded on desktop, a document card on phone. */
export default function IntelPage() {
  return <IntelScreen data={data} />;
}
