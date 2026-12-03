import { OptionsScreen } from "@/components/screens/OptionsScreen";
import { content } from "@/lib/content";
import { screenMetadata } from "@/lib/metadata";

export const metadata = screenMetadata("/options", "Options — settings", "Sound, ambient, motion and boot settings for the Loadout portfolio.", { index: false });

/** `/options` — device settings. Not indexed. */
export default function OptionsPage() {
  return <OptionsScreen name={content.operator.name} />;
}
