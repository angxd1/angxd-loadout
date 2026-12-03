import type { Metadata } from "next";
import { content, filled, filledList } from "@/lib/content";
import { siteUrl } from "@/lib/site";

const { operator } = content;

export const siteTitle = `${operator.name} — ${operator.role}`;

/** Built only from content.json: headline, status, proof bar. */
export const siteDescription = [
  filled(operator.headline) ? operator.headline : operator.role,
  filled(operator.status) ? operator.status : undefined,
  filledList(operator.proofBar).join(" · "),
]
  .filter(Boolean)
  .join(". ")
  .concat(".");

export const baseMetadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: siteTitle, template: `%s · ${operator.name}` },
  description: siteDescription,
  applicationName: `${operator.callsign} // ${operator.name}`,
  authors: [{ name: operator.name, url: operator.links.github }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: operator.name,
    title: siteTitle,
    description: siteDescription,
    url: "/",
    locale: "en_CA",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
  robots: { index: true, follow: true },
};

/** Per-screen metadata: canonical, OG/Twitter title + description, the site OG image. */
export function screenMetadata(path: string, title: string, description: string, opts: { index?: boolean } = {}): Metadata {
  const full = `${title} · ${operator.name}`;
  const desc = description.length > 200 ? `${description.slice(0, 197).trimEnd()}…` : description;
  return {
    title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      ...baseMetadata.openGraph,
      url: path,
      title: full,
      description: desc,
      images: [{ url: "/opengraph-image", type: "image/png", width: 1200, height: 630, alt: siteTitle }],
    },
    twitter: { ...baseMetadata.twitter, title: full, description: desc },
    ...(opts.index === false ? { robots: { index: false, follow: true } } : {}),
  };
}
