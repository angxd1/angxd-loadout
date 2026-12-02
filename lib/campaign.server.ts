import "server-only";
import { filled, filledList, getMissions, missionLinks, missionSubtitle, placementStamp, shortName, type Mission } from "@/lib/content";
import { availableMedia } from "@/lib/content/media";
import type { BriefingData, CampaignEntry, MissionRef, NavTarget } from "@/lib/campaign";

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Missions that can be shown: filled name, in getMissions() order (flagship first). */
function missions(): Mission[] {
  return getMissions().filter((m) => filled(m.name));
}

function code(m: Mission, pos: number): string {
  return filled(m.codename) ? m.codename : `Mission ${pad2(pos)}`;
}

/**
 * One list entry, built from content.json. Every string passes filled(); the
 * client never receives a raw Mission, so TODO text and editor notes can't leak.
 */
function toEntry(m: Mission, pos: number, total: number): CampaignEntry {
  const stack = filledList(m.stack);
  const nodes = filledList(m.architecture);
  const photo = availableMedia(m.media, `${m.name} photo`)[0];
  const short = shortName(m.name);
  return {
    slug: m.slug,
    pos,
    total,
    code: code(m, pos),
    short,
    subtitle: missionSubtitle(m.name),
    status: m.status,
    flagship: !!m.flagship,
    // Composed only from content when the one-liner is missing.
    oneLiner: filled(m.oneLiner) ? m.oneLiner : `${short}: built with ${stack.slice(0, 4).join(", ")}.`,
    note: filled(m.note) ? m.note : undefined,
    event: filled(m.event) ? m.event : undefined,
    outcome: filled(m.outcome) ? m.outcome : undefined,
    squad: filled(m.squad) ? m.squad : undefined,
    placement: placementStamp(m.outcome),
    stack,
    visual: photo ? { kind: "photo", ...photo } : nodes.length > 0 ? { kind: "schematic", nodes } : { kind: "chips" },
  };
}

export function buildCampaign(): CampaignEntry[] {
  const list = missions();
  return list.map((m, i) => toEntry(m, i + 1, list.length));
}

export function missionRefs(): MissionRef[] {
  return missions().map((m, i) => ({ slug: m.slug, pos: i + 1, code: code(m, i + 1) }));
}

export function missionSlugs(): string[] {
  return missions().map((m) => m.slug);
}

function navTarget(m: Mission, pos: number): NavTarget {
  const subtitle = missionSubtitle(m.name);
  return {
    slug: m.slug,
    pos,
    code: code(m, pos),
    short: shortName(m.name),
    tagline: subtitle ?? (filledList(m.stack).slice(0, 3).join(" · ") || undefined),
  };
}

export function buildBriefing(slug: string): BriefingData | undefined {
  const list = missions();
  const i = list.findIndex((m) => m.slug === slug);
  const m = list[i];
  if (!m) return undefined;
  const total = list.length;
  const prevIndex = (i - 1 + total) % total;
  const nextIndex = (i + 1) % total;
  return {
    ...toEntry(m, i + 1, total),
    name: m.name,
    hasOneLiner: filled(m.oneLiner),
    role: filled(m.role) ? m.role : undefined,
    objective: filled(m.objective) ? m.objective : undefined,
    execution: filledList(m.execution),
    architecture: filledList(m.architecture),
    teammates: filledList(m.teammates),
    debrief: filled(m.debrief) ? m.debrief : undefined,
    media: availableMedia(m.media, `${m.name} photo`),
    links: missionLinks(m),
    prev: navTarget(list[prevIndex]!, prevIndex + 1),
    next: navTarget(list[nextIndex]!, nextIndex + 1),
  };
}
