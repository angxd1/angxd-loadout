import type { Metadata } from "next";
import { MainMenu } from "@/components/screens/MainMenu";
import { content } from "@/lib/content";
import { baseMetadata } from "@/lib/metadata";
import { buildMenuPreviews } from "@/lib/menu.server";

export const metadata: Metadata = {
  title: "Main menu",
  alternates: { canonical: "/menu" },
  openGraph: { ...baseMetadata.openGraph, url: "/menu" },
};

/** `/menu` — main menu with live previews, all built from content.json on the server. */
export default function MenuPage() {
  return <MainMenu entries={buildMenuPreviews(content)} name={content.operator.name} />;
}
