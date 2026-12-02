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
