/**
 * Campaign (missions) model: client-safe types + the "last mission" memory used
 * to restore the list selection when backing out of a briefing.
 */
import type { MissionStatus } from "@/components/hud/StatusTag";
import type { MissionLink } from "@/lib/content/derive";

export type ResolvedPhoto = { src: string; alt: string; caption?: string };

export type CampaignVisual = ({ kind: "photo" } & ResolvedPhoto) | { kind: "schematic"; nodes: string[] } | { kind: "chips" };

export type CampaignEntry = {
  slug: string;
  pos: number;
  total: number;
  /** "MISSION 01" */
  code: string;
  /** "Dextera" */
  short: string;
  /** "Smart-Glove Rehab Platform" */
  subtitle?: string;
  status: MissionStatus;
  flagship: boolean;
  oneLiner: string;
  note?: string;
  event?: string;
  outcome?: string;
  squad?: string;
  /** "2ND / 60" */
  placement?: string;
  stack: string[];
  visual: CampaignVisual;
};

export type NavTarget = { slug: string; code: string; pos: number; short: string; tagline?: string };

export type BriefingData = CampaignEntry & {
  name: string;
  hasOneLiner: boolean;
  role?: string;
  objective?: string;
  execution: string[];
  architecture: string[];
  teammates: string[];
  debrief?: string;
  media: ResolvedPhoto[];
  links: MissionLink[];
  prev: NavTarget;
  next: NavTarget;
};

/** HUD lookup for briefing screen codes. */
export type MissionRef = { slug: string; pos: number; code: string };

let lastMission: string | null = null;

export function rememberMission(slug: string): void {
  lastMission = slug;
}

/** The mission the visitor last backed out of (null if none). */
export function peekLastMission(): string | null {
  return lastMission;
}

export function clearLastMission(): void {
  lastMission = null;
}
