import "server-only";
import { filled, filledList, getMissions, placementStamp, shortName, shortOrg, slugify, type Content, type Mission, type Squad } from "@/lib/content";
import type { LoadoutData, MissionUse, Skill, SkillSlot, SquadUse } from "@/lib/loadout";

const SLOTS = [
  ["primary", "Primary"],
  ["secondary", "Secondary"],
  ["cloudSupport", "Cloud support"],
  ["tactical", "Tactical"],
  ["perks", "Perks"],
] as const;

/**
 * The only alias table (M4 brief §3.2). Everything else matches a mission's
 * stack by exact, case-insensitive equality — never substrings, so C ≠ CSS,
 * Java ≠ JavaScript, React ≠ React Three Fiber, Git ≠ GitHub Actions.
 * `family` aliases are inferences, so the UI shows them ("via PostgreSQL").
 */
const ALIASES: Record<string, { names: string[]; family?: boolean }> = {
  "aws (ec2, s3)": { names: ["aws ec2", "amazon s3"] },
  sse: { names: ["server-sent events"] },
  "gemini api": { names: ["google gemini api"] },
  sql: { names: ["postgresql", "sqlite"], family: true },
};

/**
 * Perks are soft skills, so they match by rule instead of by stack. Each rule
 * only selects existing content; an unknown perk gets no evidence.
 */
const PERK_RULES: { test: RegExp; missions?: (m: Mission) => boolean; squads?: (s: Squad, perk: string) => boolean }[] = [
  {
    test: /workshop/i,
    missions: (m) => /workshop/i.test(`${m.event ?? ""} ${m.oneLiner ?? ""}`),
    squads: (s) => filledList(s.bullets).some((b) => /workshop/i.test(b)),
  },
  {
    test: /presented|\d+\+/i,
    squads: (s, perk) => {
      const token = /\d+\+/.exec(perk)?.[0];
      return !!token && filledList(s.bullets).some((b) => b.includes(token) && /present/i.test(b));
    },
  },
  { test: /business/i, squads: (s) => /business/i.test(`${s.org} ${s.role} ${filledList(s.bullets).join(" ")}`) },
  // Placed hackathons only: a hackathon without a placement (Doceo) is not a podium.
  { test: /podium|hackathon/i, missions: (m) => placementStamp(m.outcome) !== undefined },
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** "AWS (EC2, S3)" → "AWS"; undefined when shorter than 3 chars (no "C" matches). */
function baseName(skill: string): string | undefined {
  const base = (skill.split(" (")[0] ?? skill).trim();
  return base.length >= 3 ? base : undefined;
}

function wordMatch(needle: string, haystack: string): boolean {
  return new RegExp(`(^|[^A-Za-z0-9])${escape(needle)}($|[^A-Za-z0-9])`, "i").test(haystack);
}

function missionUse(m: Mission, pos: number, via?: string): MissionUse {
  return { slug: m.slug, pos, short: shortName(m.name), status: m.status, via };
}

function squadUse(s: Squad): SquadUse {
  return { id: slugify(s.org), label: `${s.role} — ${shortOrg(s.org)}` };
}

function techEvidence(name: string, missions: Mission[], squads: Squad[], certs: string[]): Omit<Skill, "id" | "name"> {
  const key = name.toLowerCase();
  const alias = ALIASES[key];
  const used: MissionUse[] = [];
  missions.forEach((m, i) => {
    const stack = filledList(m.stack);
    if (stack.some((s) => s.toLowerCase() === key)) used.push(missionUse(m, i + 1));
    else if (alias) {
      const hit = stack.find((s) => alias.names.includes(s.toLowerCase()));
      if (hit) used.push(missionUse(m, i + 1, alias.family ? hit : undefined));
    }
  });
  const base = baseName(name);
  return {
    missions: used,
    squads: base ? squads.filter((s) => wordMatch(base, `${s.org} ${s.role} ${filledList(s.bullets).join(" ")}`)).map(squadUse) : [],
    certs: base ? certs.filter((c) => wordMatch(base, c)) : [],
  };
}

function perkEvidence(name: string, missions: Mission[], squads: Squad[]): Omit<Skill, "id" | "name"> {
  const rule = PERK_RULES.find((r) => r.test.test(name));
  if (!rule) return { missions: [], squads: [], certs: [] };
  return {
    missions: rule.missions ? missions.flatMap((m, i) => (rule.missions!(m) ? [missionUse(m, i + 1)] : [])) : [],
    squads: rule.squads ? squads.filter((s) => rule.squads!(s, name)).map(squadUse) : [],
    certs: [],
  };
}

/** Every filled skill with the missions, roles and certs that back it (M4 brief §3.2). */
export function buildLoadout(content: Content): LoadoutData {
  const missions = getMissions().filter((m) => filled(m.name));
  const squads = content.squads;
  const certs = content.certifications.filter((c) => filled(c.name));
  const certNames = certs.map((c) => c.name);
  const seen = new Set<string>();

  const slots: SkillSlot[] = SLOTS.map(([key, slot]) => {
    const group = content.loadout[key];
    const label = filled(group.label) && group.label.toLowerCase() !== slot.toLowerCase() ? group.label : key === "perks" ? "Soft skills" : "";
    const skills = filledList(group.items).map((name): Skill => {
      let id = slugify(name);
      while (seen.has(id)) id = `${id}-x`;
      seen.add(id);
      const evidence = key === "perks" ? perkEvidence(name, missions, squads) : techEvidence(name, missions, squads, certNames);
      return { id, name, ...evidence };
    });
    return { key, slot, label, skills };
  }).filter((s) => s.skills.length > 0);

  const cert = certs[0];
  const certLine = cert
    ? `${cert.name}${filled(cert.status) ? ` — ${cert.status}` : ""}${filled(cert.target) ? ` (target ${cert.target})` : ""}`
    : undefined;

  return {
    slots,
    missions: missions.map((m, i) => ({ slug: m.slug, pos: i + 1, short: shortName(m.name) })),
    total: slots.reduce((n, s) => n + s.skills.length, 0),
    cert: certLine,
  };
}
