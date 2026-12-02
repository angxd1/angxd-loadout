import { buildBriefing, missionSlugs } from "@/lib/campaign.server";
import { content } from "@/lib/content";
import { OG_SIZE, renderMissionOgImage, renderOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = `A project by ${content.operator.name}`;

export function generateStaticParams() {
  return missionSlugs().map((slug) => ({ slug }));
}

/** Per-mission share card (falls back to the site card for an unknown slug). */
export default async function MissionOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = buildBriefing(slug);
  return data ? renderMissionOgImage(data) : renderOgImage();
}
