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

/** "AWS Student Builder Group (McMaster)" → "aws-student-builder-group-mcmaster". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "AWS Student Builder Group (McMaster)" → { main: "AWS Student Builder Group", suffix: "McMaster" }. */
export function orgParts(org: string): { main: string; suffix?: string } {
  const m = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(org);
  return m ? { main: m[1]!.trim(), suffix: m[2]!.trim() } : { main: org.trim() };
}

/**
 * Short org for tight labels (timeline lanes): ≥3 words → initials, keeping an
 * all-caps first word ("AWS SBG"); otherwise the first word if the name is long.
 */
export function shortOrg(org: string): string {
  const { main } = orgParts(org);
  const words = main.split(/\s+/).filter(Boolean);
  if (words.length >= 3) {
    const [first, ...rest] = words;
    const lead = first && first === first.toUpperCase() && /[A-Z]/.test(first) ? `${first} ` : (first?.[0] ?? "");
    return `${lead}${rest.map((w) => w[0]).join("")}`.toUpperCase();
  }
  return main.length > 10 ? (words[0] ?? main) : main;
}

/**
 * Emblem ↔ squad link (M4 brief §3.1): the emblem title or subtitle contains
 * the squad role, or the role contains the emblem title (case-insensitive).
 */
export function emblemMatchesSquad(emblem: { title: string; subtitle?: string }, role: string): boolean {
  if (!filled(emblem.title) || !filled(role)) return false;
  const r = role.toLowerCase();
  const title = emblem.title.toLowerCase();
  const subtitle = filled(emblem.subtitle) ? emblem.subtitle.toLowerCase() : "";
  return title.includes(r) || subtitle.includes(r) || r.includes(title);
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Oct 2026" → months since year 0 (year * 12 + month index); undefined if it doesn't parse. */
function parseMonth(text: string): number | undefined {
  const m = /^([A-Za-z]{3})[a-z]*\.?\s+(\d{4})$/.exec(text.trim());
  if (!m) return undefined;
  const month = MONTHS.indexOf(m[1]!.toLowerCase());
  return month < 0 ? undefined : Number(m[2]) * 12 + month;
}

/** "Oct 2026 – Present" → { start, end? } in months; end undefined = ongoing. */
export function parseDateRange(dates: string | undefined): { start: number; end?: number } | undefined {
  if (!filled(dates)) return undefined;
  const parts = dates.split(/\s+[–—-]\s+/);
  if (parts.length !== 2) return undefined;
  const start = parseMonth(parts[0]!);
  if (start === undefined) return undefined;
  if (/^present$/i.test(parts[1]!.trim())) return { start };
  const end = parseMonth(parts[1]!);
  return end === undefined || end < start ? undefined : { start, end };
}
