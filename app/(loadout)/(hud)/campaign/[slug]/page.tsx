import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Briefing } from "@/components/screens/Briefing";
import { BriefingControls } from "@/components/screens/BriefingControls";
import { buildBriefing, missionSlugs } from "@/lib/campaign.server";
import { content } from "@/lib/content";
import { baseMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return missionSlugs().map((slug) => ({ slug }));
}

/** ≤200 chars, cut at a word boundary. */
function clip(text: string, max = 200): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = buildBriefing(slug);
  if (!data) return {};
  const base = data.hasOneLiner ? data.oneLiner : `${data.name}: ${data.stack.slice(0, 5).join(", ")}.`;
  const description = clip([base, data.note].filter(Boolean).join(" "));
  const url = `/campaign/${slug}`;
  return {
    title: data.name,
    description,
    alternates: { canonical: url },
    openGraph: { ...baseMetadata.openGraph, type: "article", url, title: `${data.name} · ${content.operator.name}`, description },
    twitter: { ...baseMetadata.twitter, title: `${data.name} · ${content.operator.name}`, description },
  };
}

/** `/campaign/[slug]` — a mission briefing, statically generated for every mission. */
export default async function BriefingPage({ params }: Props) {
  const { slug } = await params;
  const data = buildBriefing(slug);
  if (!data) notFound();
  return (
    <>
      <Briefing data={data} operatorName={content.operator.name} />
      <BriefingControls slug={data.slug} prev={data.prev.slug} next={data.next.slug} />
    </>
  );
}
