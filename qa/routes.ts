/** Every page route to screenshot and smoke-test. Update as milestones add screens. */
export const ROUTES = ["/", "/menu", "/recruiter"] as const;

/** localStorage flag that marks a returning visitor (skips the boot). */
export const BOOTED_KEY = "loadout:booted";

export const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "phone", width: 390, height: 844 },
] as const;

export const QA_PORT = Number(process.env.QA_PORT ?? 3200);
export const QA_BASE_URL = `http://127.0.0.1:${QA_PORT}`;
