import type { Metadata } from "next";
import { CampaignScreen } from "@/components/screens/CampaignScreen";
import { buildCampaign } from "@/lib/campaign.server";
import { content } from "@/lib/content";
import { baseMetadata, siteTitle } from "@/lib/metadata";

const entries = buildCampaign();
const description = `${entries.length} projects by ${content.operator.name}, flagship first: ${entries.map((e) => e.short).join(", ")}.`;

export const metadata: Metadata = {
  title: "Campaign — projects",
  description,
  alternates: { canonical: "/campaign" },
  openGraph: {
    ...baseMetadata.openGraph,
    url: "/campaign",
    title: `Campaign — projects · ${content.operator.name}`,
    description,
    images: [{ url: "/opengraph-image", type: "image/png", width: 1200, height: 630, alt: siteTitle }],
  },
  twitter: { ...baseMetadata.twitter, title: `Campaign — projects · ${content.operator.name}`, description },
};

/** `/campaign` — mission select, built from content.json on the server. */
export default function CampaignPage() {
  const complete = entries.filter((e) => e.status === "COMPLETE").length;
  return <CampaignScreen entries={entries} name={content.operator.name} complete={complete} />;
}
