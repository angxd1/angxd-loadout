import { filled } from "./isFilled";
import type { Mission } from "./schema";

/**
 * Small, pure transforms of content.json strings for display.
 * They only reshape existing facts — never add new ones.
 */

/** "Open to Summer 2027 co-op — backend, cloud" → ["Open to Summer 2027 co-op", "backend, cloud"]. */
export function splitStatus(status: string): { headline: string; detail?: string } {
  const [head, ...rest] = status.split(" — ");
  const detail = rest.join(" — ").trim();
  return { headline: (head ?? status).trim(), detail: detail || undefined };
}

/** "McMaster University — Honours BASc …" → "McMaster University". */
export function shortSchool(school: string): string {
  return (school.split(" — ")[0] ?? school).trim();
}

/** "2nd place of 60 teams" → "2ND / 60". Undefined when it doesn't match that shape. */
export function placementStamp(outcome: string | undefined): string | undefined {
  if (!filled(outcome)) return undefined;
  const m = /\b(\d+)(st|nd|rd|th)\b.*?\bof\s+(\d+)\b/i.exec(outcome);
  return m ? `${m[1]}${m[2]!.toUpperCase()} / ${m[3]}` : undefined;
}

/** Turn "https://github.com/angxd1" into "github.com/angxd1" for display. */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export type MissionLink = { key: "code" | "demo" | "devpost"; label: string; href: string };

/** Filled mission links in display order. A demo on a video site is labelled "Demo video", not "Live demo". */
export function missionLinks(mission: Mission): MissionLink[] {
  const order = [
    ["code", "View code"],
    ["demo", "Live demo"],
    ["devpost", "Devpost"],
  ] as const;
  return order.flatMap(([key, label]) => {
    const href = mission.links?.[key];
    if (!filled(href)) return [];
    const isVideo = key === "demo" && /(youtube\.com|youtu\.be|vimeo\.com|loom\.com)/i.test(href);
    return [{ key, label: isVideo ? "Demo video" : label, href }];
  });
}

/** "Dextera — Smart-Glove Rehab Platform" → "Dextera". */
export function shortName(name: string): string {
  return (name.split(" — ")[0] ?? name).trim();
}

/** "Dextera — Smart-Glove Rehab Platform" → "Smart-Glove Rehab Platform"; undefined when there's no subtitle. */
export function missionSubtitle(name: string): string | undefined {
  const rest = name.split(" — ").slice(1).join(" — ").trim();
  return rest || undefined;
}
