import type { BrowserContext, Page, Route } from "@playwright/test";
import { QA_API_URL } from "./routes";

/**
 * Mocks for the live API in QA only. These sample messages are illustration
 * for screenshots and tests; they never go anywhere near the real table.
 */
export const SAMPLE_MESSAGES = [
  { id: "2026-12-04T21:05:00.000Z#a1", name: "Riya K", message: "Loved the Dextera write-up. The glove demo is wild.", createdAt: "2026-12-04T21:05:00.000Z" },
  { id: "2026-12-04T16:42:00.000Z#b2", name: "m.chen", message: "Hi from the AWS meetup 👋", createdAt: "2026-12-04T16:42:00.000Z" },
  { id: "2026-12-04T03:10:00.000Z#c3", name: "anon", message: "nice menu sounds", createdAt: "2026-12-04T03:10:00.000Z" },
  { id: "2026-12-03T19:00:00.000Z#d4", name: "Long Name Twenty Four Ch", message: "x".repeat(140), createdAt: "2026-12-03T19:00:00.000Z" },
  { id: "2026-12-03T12:00:00.000Z#e5", name: "سارا", message: "<script>alert(1)</script> should print as text", createdAt: "2026-12-03T12:00:00.000Z" },
];

export const SAMPLE_STATS = {
  visits: 1204,
  missions: { dextera: 312, memolens: 140, doceo: 88, leveldub: 51, "data-health-console": 40, openclaw: 0 },
  since: "2026-12-01T00:00:00.000Z",
};

export type Scenario = {
  online?: number;
  /** Heartbeats never answer (HUD stays "connecting" up to 6s). */
  presenceHang?: boolean;
  /** Lobby GET: messages, "hang" (never answers) or "down" (503). */
  lobby?: typeof SAMPLE_MESSAGES | "hang" | "down";
  /** Lobby POST outcome. */
  post?: "ok" | "hang" | "cooldown" | "rejected" | "rejected-links" | "down";
  stats?: typeof SAMPLE_STATS | "down";
  /** Everything 503 (API down). */
  down?: boolean;
};

const json = (route: Route, status: number, body: unknown, headers: Record<string, string> = {}) =>
  route.fulfill({
    status,
    contentType: "application/json",
    headers: { "access-control-allow-origin": "*", "access-control-expose-headers": "retry-after", ...headers },
    body: JSON.stringify(body),
  });

/** Install API mocks on a page or context. Returns a log of the requests made. */
export async function mockApi(target: Page | BrowserContext, s: Scenario = {}) {
  const calls: string[] = [];
  await target.route(`${QA_API_URL}/**`, async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    const method = req.method();
    if (method === "OPTIONS") {
      await route.fulfill({
        status: 204,
        headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "GET,POST" },
      });
      return;
    }
    calls.push(`${method} ${path}`);
    if (s.down) return json(route, 503, { error: "unavailable" });
    if (path === "/presence/heartbeat" || path === "/presence") {
      if (s.presenceHang) return new Promise<void>(() => {});
      return json(route, 200, { online: s.online ?? 3 });
    }
    if (path === "/stats") return s.stats === "down" ? json(route, 503, { error: "unavailable" }) : json(route, 200, s.stats ?? SAMPLE_STATS);
    if (path === "/lobby" && method === "GET") {
      if (s.lobby === "hang") return new Promise<void>(() => {});
      if (s.lobby === "down") return json(route, 503, { error: "unavailable" });
      return json(route, 200, { messages: s.lobby ?? SAMPLE_MESSAGES });
    }
    if (path === "/lobby" && method === "POST") {
      const body = JSON.parse(req.postData() ?? "{}") as { name?: string; message?: string };
      switch (s.post ?? "ok") {
        case "hang":
          return new Promise<void>(() => {});
        case "cooldown":
          return json(route, 429, { error: "rate_limited", retryAfter: 42 }, { "retry-after": "42" });
        case "rejected":
          return json(route, 400, { error: "rejected", reason: "language" });
        case "rejected-links":
          return json(route, 400, { error: "rejected", reason: "links" });
        case "down":
          return json(route, 503, { error: "unavailable" });
        default: {
          const createdAt = new Date().toISOString();
          return json(route, 201, { message: { id: `${createdAt}#qa`, name: body.name ?? "", message: body.message ?? "", createdAt } });
        }
      }
    }
    return json(route, 404, { error: "not_found" });
  });
  return calls;
}

/** Console errors that are expected when a mocked API answers 4xx/5xx: only resource errors. */
export function isExpectedApiError(text: string): boolean {
  return /Failed to load resource: the server responded with a status of (4\d\d|5\d\d)/.test(text);
}
