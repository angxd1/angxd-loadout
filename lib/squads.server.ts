import "server-only";
import { emblemMatchesSquad, filled, filledList, getMissions, orgParts, parseDateRange, shortName, shortOrg, slugify, type Content } from "@/lib/content";
import type { SquadEntry, SquadsData } from "@/lib/squads";

/** Missions whose event names the squad's org: "AWS Student Builder Group workshop" → AWS SBG. */
function linkedMission(org: string): SquadEntry["linkedMission"] {
  const main = orgParts(org).main.toLowerCase();
  const mission = getMissions().find((m) => filled(m.event) && m.event.toLowerCase().includes(main));
  return mission ? { slug: mission.slug, short: shortName(mission.name) } : undefined;
}

/**
 * Every role from content.json as plain JSON (M4 brief §3.1), active roles
 * first (stable), unfilled fields dropped. Counts are derived, never typed.
 */
export function buildSquads(content: Content): SquadsData {
  const now = new Date();
  const ordered = [...content.squads].sort((a, b) => Number(b.status === "ACTIVE") - Number(a.status === "ACTIVE"));
  const squads = ordered.map((s, i): SquadEntry => {
    const { main, suffix } = orgParts(s.org);
    const emblem = content.emblems.find((e) => emblemMatchesSquad(e, s.role));
    return {
      id: slugify(s.org),
      pos: i + 1,
      org: main,
      orgSuffix: suffix,
      short: shortOrg(s.org),
      role: s.role,
      dates: filled(s.dates) ? s.dates : undefined,
      location: filled(s.location) ? s.location : undefined,
      active: s.status === "ACTIVE",
      bullets: filledList(s.bullets),
      commendation: emblem ? { id: emblem.id, title: emblem.title } : undefined,
      linkedMission: linkedMission(s.org),
      lane: parseDateRange(s.dates),
    };
  });
  return {
    squads,
    active: squads.filter((s) => s.active).length,
    now: now.getFullYear() * 12 + now.getMonth(),
  };
}
