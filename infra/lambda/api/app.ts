import { createHash, randomBytes } from "node:crypto";
import {
  DEDUPE_WINDOW_S,
  LIMIT_ALL,
  LIMIT_HEARTBEAT,
  LIMIT_LOBBY_BURST,
  LIMIT_LOBBY_DAY,
  LIMIT_LOBBY_GLOBAL,
  LOBBY_MESSAGE_MAX,
  LOBBY_NAME_MAX,
  LOBBY_PAGE,
  LOBBY_TTL_S,
  MAX_BODY_BYTES,
  PRESENCE_TTL_S,
  PRESENCE_WINDOW_S,
  type Limit,
} from "./config.js";
import { clean, hasLink, isProfane } from "./filter.js";
import type { LobbyMessage, Store } from "./store.js";

export type Req = { method: string; path: string; ip: string; origin?: string; body?: string };
export type Res = { status: number; body: unknown; headers?: Record<string, string> };

export type AppConfig = {
  /** Origins allowed to POST (CORS is also enforced by API Gateway for browsers). */
  allowedOrigins: string[];
  /** Mission slugs whose views may be counted (from content.json at deploy). */
  missions: string[];
  now?: () => number;
};

const json = (status: number, body: unknown, headers?: Record<string, string>): Res => ({ status, body, headers });
const err = (status: number, error: string, extra: Record<string, unknown> = {}, headers?: Record<string, string>) =>
  json(status, { error, ...extra }, headers);

/**
 * Names: letters in any script (with their combining marks, so Gurmukhi,
 * Devanagari, Tamil… work), digits, spaces, . _ ' and any dash, plus emoji.
 * No angle brackets, slashes or other markup characters.
 */
const NAME_OK = /^[\p{L}\p{M}\p{N}\p{Pd} _.'’\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u200c\u200d\ufe0f]+$/u;
/** More than 3 marks in a row is "zalgo" stacking, not a real name. */
const STACKED_MARKS = /\p{M}{4,}/u;

class Limited extends Error {
  constructor(readonly retryAfter: number) {
    super("rate_limited");
  }
}

/** Parse a small JSON object body. Undefined when it isn't one. */
function parseBody(body: string | undefined): Record<string, unknown> | undefined {
  if (!body) return {};
  try {
    const v: unknown = JSON.parse(body);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}

export function createApp(store: Store, config: AppConfig) {
  const now = config.now ?? (() => Math.floor(Date.now() / 1000));
  const missions = new Set(config.missions);
  const origins = new Set(config.allowedOrigins);

  /** Salted, truncated hash of the caller's IP. The raw IP is never stored. */
  async function visitorId(ip: string): Promise<string> {
    const salt = await store.salt();
    return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 20);
  }

  /** Fixed-window counter in DynamoDB. Throws Limited when over the limit. */
  async function limit(l: Limit, visitor: string, t: number): Promise<void> {
    const start = t - (t % l.windowS);
    const end = start + l.windowS;
    const key = `${l.bucket}#${l.perVisitor ? visitor : "*"}#${start}`;
    const n = await store.bump(key, end + 60);
    if (n > l.limit) throw new Limited(Math.max(1, end - t));
  }

  async function online(t: number) {
    return store.countPresence(t - PRESENCE_WINDOW_S);
  }

  /**
   * Heartbeat body: { first?: boolean, path?: string }. The first heartbeat of a
   * tab session counts a visit ("deployment"); a heartbeat on /campaign/<slug>
   * counts a mission view. Both are deduped per visitor for 30 minutes on the
   * server, whatever the client claims.
   */
  async function heartbeat(visitor: string, body: Record<string, unknown>, t: number): Promise<Res> {
    await limit(LIMIT_HEARTBEAT, visitor, t);
    await store.touchPresence(visitor, t, t + PRESENCE_TTL_S);
    if (body.first === true && (await store.once(`visit#${visitor}`, t, t + DEDUPE_WINDOW_S))) {
      await store.addStat("visits", t);
    }
    const slug = typeof body.path === "string" ? /^\/campaign\/([a-z0-9-]{1,64})\/?$/.exec(body.path)?.[1] : undefined;
    if (slug && missions.has(slug) && (await store.once(`view#${slug}#${visitor}`, t, t + DEDUPE_WINDOW_S))) {
      await store.addStat(`mission#${slug}`, t);
    }
    return json(200, { online: await online(t) });
  }

  async function stats(): Promise<Res> {
    const { counts, since } = await store.stats();
    const byMission: Record<string, number> = {};
    for (const slug of missions) byMission[slug] = counts[`mission#${slug}`] ?? 0;
    const body: Record<string, unknown> = { visits: counts.visits ?? 0, missions: byMission };
    if (since !== undefined) body.since = new Date(since * 1000).toISOString();
    return json(200, body, { "cache-control": "public, max-age=30" });
  }

  async function lobbyPost(visitor: string, body: Record<string, unknown>, t: number): Promise<Res> {
    // Honeypot: a hidden field humans never fill. Bots get a fake success.
    if (typeof body.website === "string" && body.website.length > 0) return json(201, { ok: true });

    const name = typeof body.name === "string" ? clean(body.name) : "";
    const message = typeof body.message === "string" ? clean(body.message) : "";
    if (name.length < 1 || [...name].length > LOBBY_NAME_MAX || !NAME_OK.test(name) || STACKED_MARKS.test(name)) {
      return err(400, "invalid", { field: "name" });
    }
    if (message.length < 1 || [...message].length > LOBBY_MESSAGE_MAX) return err(400, "invalid", { field: "message" });
    if (hasLink(name) || hasLink(message)) return err(400, "rejected", { reason: "links" });
    if (isProfane(name) || isProfane(message)) return err(400, "rejected", { reason: "language" });

    // Count only well-formed posts, so a typo doesn't burn the visitor's quota.
    await limit(LIMIT_LOBBY_BURST, visitor, t);
    await limit(LIMIT_LOBBY_DAY, visitor, t);
    await limit(LIMIT_LOBBY_GLOBAL, visitor, t);

    const createdAt = new Date(t * 1000).toISOString();
    const msg: LobbyMessage = { id: `${createdAt}#${randomBytes(3).toString("hex")}`, name, message, createdAt };
    await store.addLobby(msg, t + LOBBY_TTL_S);
    return json(201, { message: msg });
  }

  return async function handle(req: Req): Promise<Res> {
    const t = now();
    const route = `${req.method.toUpperCase()} ${req.path.replace(/\/+$/, "") || "/"}`;
    const post = req.method.toUpperCase() === "POST";

    if (post) {
      // Browsers always send Origin on cross-site POSTs; anything else isn't the site.
      if (!req.origin || !origins.has(req.origin)) return err(403, "forbidden");
      if (Buffer.byteLength(req.body ?? "", "utf8") > MAX_BODY_BYTES) return err(413, "too_large");
    }
    const body = post ? parseBody(req.body) : {};
    if (!body) return err(400, "invalid", { field: "body" });

    try {
      const visitor = await visitorId(req.ip);
      await limit(LIMIT_ALL, visitor, t);
      switch (route) {
        case "GET /presence":
          return json(200, { online: await online(t) });
        case "POST /presence/heartbeat":
          return await heartbeat(visitor, body, t);
        case "GET /stats":
          return await stats();
        case "GET /lobby":
          return json(200, { messages: await store.listLobby(LOBBY_PAGE) });
        case "POST /lobby":
          return await lobbyPost(visitor, body, t);
        default:
          return err(404, "not_found");
      }
    } catch (e) {
      if (e instanceof Limited) return err(429, "rate_limited", { retryAfter: e.retryAfter }, { "retry-after": String(e.retryAfter) });
      console.error(JSON.stringify({ msg: "handler_error", route, error: e instanceof Error ? e.message : String(e) }));
      return err(503, "unavailable");
    }
  };
}
