import { content } from "@/lib/content";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = `${content.operator.name} — ${content.operator.role}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage();
}
