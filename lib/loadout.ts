/** LOADOUT (skills) model: client-safe types built by loadout.server.ts. */
import type { MissionStatus } from "@/components/hud/StatusTag";

export type MissionUse = { slug: string; pos: number; short: string; status: MissionStatus; via?: string };
export type SquadUse = { id: string; label: string };

export type Skill = {
  /** Slug for `?skill=` and element ids. */
  id: string;
  name: string;
  missions: MissionUse[];
  squads: SquadUse[];
  certs: string[];
};

export type SkillSlot = {
  key: string;
  /** Our slot name: "Primary". */
  slot: string;
  /** Plain label from content: "Languages". */
  label: string;
  skills: Skill[];
};

export type LoadoutData = {
  slots: SkillSlot[];
  /** Every mission in campaign order, for the coverage strip. */
  missions: { slug: string; pos: number; short: string }[];
  total: number;
  /** "AWS Certified Cloud Practitioner — IN PROGRESS (target January 2027)". */
  cert?: string;
};

/** Links into the rest of the site that a skill has. */
export function evidenceCount(skill: Skill): number {
  return skill.missions.length + skill.squads.length;
}

/** "Used in 4 projects." / "Used in 1 project and 1 role." — counts only, never ratings. */
export function usedInLine(skill: Skill): string {
  const m = skill.missions.length;
  const r = skill.squads.length;
  if (m === 0 && r === 0) return "Listed skill — no project on this site uses it yet.";
  const parts = [m > 0 ? `${m} ${m === 1 ? "project" : "projects"}` : "", r > 0 ? `${r} ${r === 1 ? "role" : "roles"}` : ""].filter(Boolean);
  return `Used in ${parts.join(" and ")}.`;
}
