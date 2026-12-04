/**
 * Limits shared by the site and the Lambda (infra/lambda/api imports this
 * file), so client validation and server validation can't drift.
 */
export const LOBBY_NAME_MAX = 24;
export const LOBBY_MESSAGE_MAX = 140;
/** Heartbeat cadence while the tab is visible. */
export const HEARTBEAT_MS = 30_000;
/** A visitor counts as online if their last heartbeat is newer than this. */
export const PRESENCE_WINDOW_S = 120;
/** GET /lobby returns at most this many messages, newest first. */
export const LOBBY_PAGE = 20;
