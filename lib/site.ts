import { content } from "@/lib/content";

const PRODUCTION_URL = "https://angad-portfolio1.vercel.app";

/**
 * Absolute site URL for metadata. Reads NEXT_PUBLIC_SITE_URL; falls back to the
 * production URL — never localhost, so OG previews always point somewhere real.
 */
export function siteUrl(): URL {
  const candidates = [process.env.NEXT_PUBLIC_SITE_URL, content.operator.links.site, PRODUCTION_URL];
  for (const c of candidates) {
    if (!c) continue;
    try {
      const url = new URL(c);
      if (url.protocol === "https:" && !/localhost|127\.0\.0\.1/.test(url.hostname)) return url;
    } catch {
      // ignore malformed value, try the next candidate
    }
  }
  return new URL(PRODUCTION_URL);
}
