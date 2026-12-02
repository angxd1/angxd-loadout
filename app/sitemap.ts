import type { MetadataRoute } from "next";
import { missionSlugs } from "@/lib/campaign.server";
import { siteUrl } from "@/lib/site";

/** Every public route, with absolute production URLs. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = ["/", "/recruiter", "/menu", "/campaign", ...missionSlugs().map((s) => `/campaign/${s}`)];
  return paths.map((path) => ({
    url: new URL(path, base).toString(),
    changeFrequency: "monthly",
    priority: path === "/" || path === "/recruiter" ? 1 : path.startsWith("/campaign/") ? 0.8 : 0.6,
  }));
}
