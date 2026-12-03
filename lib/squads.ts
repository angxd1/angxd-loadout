/** SQUADS (experience) model: client-safe types built by squads.server.ts. */

export type SquadLane = {
  /** Months since year 0 (year * 12 + month). */
  start: number;
  /** Undefined = ongoing (runs to `now`). */
  end?: number;
};

export type SquadEntry = {
  /** Hash target: `/squads#{id}`. */
  id: string;
  pos: number;
  org: string;
  /** Parenthetical of the org, shown as a mono suffix: "McMaster". */
  orgSuffix?: string;
  /** Timeline lane label: "AWS SBG". */
  short: string;
  role: string;
  dates?: string;
  location?: string;
  active: boolean;
  bullets: string[];
  commendation?: { id: string; title: string };
  linkedMission?: { slug: string; short: string };
  lane?: SquadLane;
};

export type SquadsData = {
  squads: SquadEntry[];
  active: number;
  /** Build-time "now" in months, so server and client agree. */
  now: number;
};
