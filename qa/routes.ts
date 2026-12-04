import content from "../content/content.json";

/** Mission slugs with a real name (TODO names are hidden on the site). */
export const MISSION_SLUGS = content.missions
  .filter((m) => m.name.trim() !== "" && !/^todo\b/i.test(m.name.trim()))
  .map((m) => m.slug);

export const M5_ROUTES = ["/menu", "/campaign", "/comms", "/squads", "/recruiter"];

export const M4_ROUTES = ["/squads", "/loadout", "/barracks", "/comms", "/intel", "/options"];

/** Every page route to screenshot and smoke-test. Update as milestones add screens. */
export const ROUTES = ["/", "/menu", "/campaign", ...MISSION_SLUGS.map((s) => `/campaign/${s}`), ...M4_ROUTES, "/recruiter"];

/** localStorage flag that marks a returning visitor (skips the boot). */
export const BOOTED_KEY = "loadout:booted";

export const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "phone", width: 390, height: 844 },
] as const;

export const QA_PORT = Number(process.env.QA_PORT ?? 3200);
export const QA_BASE_URL = `http://127.0.0.1:${QA_PORT}`;

/**
 * Live-mode QA: a second production build (.next-live) with this fake API URL
 * inlined. `.test` never resolves, so every API call must be mocked with
 * page.route() (qa/live-mock.ts).
 */
export const QA_API_URL = "https://api.loadout.test";
export const QA_LIVE_PORT = Number(process.env.QA_LIVE_PORT ?? 3201);
export const QA_LIVE_BASE_URL = `http://127.0.0.1:${QA_LIVE_PORT}`;
export const LIVE_DIST_DIR = ".next-live";
