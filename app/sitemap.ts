import type { MetadataRoute } from "next";
import { missionSlugs } from "@/lib/campaign.server";
import { SCREEN_LIVE } from "@/lib/flags";
import { siteUrl } from "@/lib/site";

/** Every public route, with absolute production URLs. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const screens = Object.entries(SCREEN_LIVE)
    .filter(([id, live]) => live && id !== "campaign" && id !== "options")
    .map(([id]) => `/${id}`);
  const paths = ["/", "/recruiter", "/menu", "/campaign", ...missionSlugs().map((s) => `/campaign/${s}`), ...screens];
  return paths.map((path) => ({
    url: new URL(path, base).toString(),
    changeFrequency: "monthly",
    priority: path === "/" || path === "/recruiter" ? 1 : path.startsWith("/campaign/") ? 0.8 : 0.6,
  }));
}
