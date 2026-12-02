import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Allow everything and point crawlers at the sitemap (absolute production URL). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", siteUrl()).toString(),
  };
}
