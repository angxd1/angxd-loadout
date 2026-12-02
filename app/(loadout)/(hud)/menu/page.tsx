import type { Metadata } from "next";
import { MainMenu } from "@/components/screens/MainMenu";
import { content } from "@/lib/content";
import { baseMetadata, siteTitle } from "@/lib/metadata";
import { buildMenuPreviews } from "@/lib/menu.server";

export const metadata: Metadata = {
  title: "Main menu",
  alternates: { canonical: "/menu" },
  // Child openGraph replaces the parent's, so re-include the base fields + the OG image route.
  openGraph: {
    ...baseMetadata.openGraph,
    url: "/menu",
    images: [{ url: "/opengraph-image", type: "image/png", width: 1200, height: 630, alt: siteTitle }],
  },
};

/** `/menu` — main menu with live previews, all built from content.json on the server. */
export default function MenuPage() {
  return <MainMenu entries={buildMenuPreviews(content)} name={content.operator.name} />;
}
