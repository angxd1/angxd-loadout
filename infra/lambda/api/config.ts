/**
 * Every limit the API enforces, in one place. Numbers are deliberately small:
 * this is a portfolio, so any traffic beyond these is either a bug or abuse.
 */

/** A visitor counts as "online" if their last heartbeat is newer than this. */
export const PRESENCE_WINDOW_S = 120;
/** Presence rows expire (DynamoDB TTL) a while after the window closes. */
export const PRESENCE_TTL_S = 600;

/** One visit / one mission view per visitor per this long. */
export const DEDUPE_WINDOW_S = 30 * 60;

export const LOBBY_NAME_MAX = 24;
export const LOBBY_MESSAGE_MAX = 140;
/** How many lobby messages GET /lobby returns, newest first. */
export const LOBBY_PAGE = 25;
/** Lobby messages are kept for a year, then DynamoDB expires them. */
export const LOBBY_TTL_S = 365 * 24 * 3600;

/** Requests larger than this are refused before parsing. */
export const MAX_BODY_BYTES = 2048;

export type Limit = { bucket: string; limit: number; windowS: number; perVisitor: boolean };

/** Per-visitor cap across every route (on top of API Gateway's stage throttle). */
export const LIMIT_ALL: Limit = { bucket: "all", limit: 120, windowS: 60, perVisitor: true };
/** Clients send one heartbeat per 30s; 6/min leaves room for a few tabs. */
export const LIMIT_HEARTBEAT: Limit = { bucket: "hb", limit: 6, windowS: 60, perVisitor: true };
export const LIMIT_VIEW: Limit = { bucket: "view", limit: 20, windowS: 60, perVisitor: true };
/** Lobby posts: 2 per 10 minutes and 5 per day per visitor... */
export const LIMIT_LOBBY_BURST: Limit = { bucket: "lobby10m", limit: 2, windowS: 600, perVisitor: true };
export const LIMIT_LOBBY_DAY: Limit = { bucket: "lobbyday", limit: 5, windowS: 86_400, perVisitor: true };
/** ...and 100 per day for everyone combined, so a botnet can't flood it either. */
export const LIMIT_LOBBY_GLOBAL: Limit = { bucket: "lobbyall", limit: 100, windowS: 86_400, perVisitor: false };
