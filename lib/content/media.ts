import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { isFilled } from "./isFilled";
import type { MediaItem } from "./schema";

export type ResolvedMedia = { src: string; alt: string; caption?: string };

function existsInPublic(src: string) {
  return src.startsWith("/") && existsSync(join(process.cwd(), "public", src));
}

/**
 * Media that is filled in content.json AND exists in /public, normalised to { src, alt, caption }.
 * A filled path with no file is treated as a gap, so no broken image frames ship.
 */
export function availableMedia(items: readonly (MediaItem | undefined)[] | undefined, fallbackAlt: string): ResolvedMedia[] {
  return (items ?? []).flatMap((item) => {
    if (item === undefined) return [];
    const resolved: ResolvedMedia =
      typeof item === "string"
        ? { src: item, alt: fallbackAlt }
        : { src: item.src, alt: item.alt, ...(isFilled(item.caption) ? { caption: item.caption } : {}) };
    return isFilled(resolved.src) && existsInPublic(resolved.src) ? [resolved] : [];
  });
}
