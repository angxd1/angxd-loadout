/** Every page route to screenshot and smoke-test. Update as milestones add screens. */
export const ROUTES = ["/recruiter"] as const;

/** Routes that redirect, and where to. */
export const REDIRECTS = [{ from: "/", to: "/recruiter" }] as const;

export const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "phone", width: 390, height: 844 },
] as const;

export const QA_PORT = Number(process.env.QA_PORT ?? 3200);
export const QA_BASE_URL = `http://127.0.0.1:${QA_PORT}`;
