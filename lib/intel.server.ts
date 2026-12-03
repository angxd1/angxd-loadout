import "server-only";
import { filled, type Content } from "@/lib/content";
import { fileName, fileSize } from "@/lib/files.server";

export type IntelData = { name: string; href?: string; file?: string; size?: string; updated?: string };

/** INTEL (M4 brief §3.5): the resume file, its size and (when filled) last-updated date. */
export function buildIntel(content: Content): IntelData {
  const { operator } = content;
  const href = filled(operator.links.resume) ? operator.links.resume : undefined;
  return {
    name: operator.name,
    href,
    file: href ? fileName(href) : undefined,
    size: href ? fileSize(href) : undefined,
    updated: filled(operator.resumeUpdated) ? operator.resumeUpdated : undefined,
  };
}
