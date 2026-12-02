import { buildBriefing, missionSlugs } from "@/lib/campaign.server";
import { content } from "@/lib/content";
import { notFound } from "next/navigation";
import { OG_SIZE, renderMissionOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = `A project by ${content.operator.name}`;

export const dynamicParams = false;

export function generateStaticParams() {
  return missionSlugs().map((slug) => ({ slug }));
}

/** Per-mission share card. Unknown slugs 404, like the briefing itself. */
export default async function MissionOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = buildBriefing(slug);
  if (!data) notFound();
  return renderMissionOgImage(data);
}
