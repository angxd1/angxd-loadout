/** Lobby message as stored and returned. `id` is opaque. */
export type LobbyMessage = { id: string; name: string; message: string; createdAt: string };

/**
 * Everything the API needs from storage. DynamoStore implements it for real;
 * tests use an in-memory version. All times are epoch seconds.
 */
export interface Store {
  /** A stable random secret used to salt visitor hashes (created on first use). */
  salt(): Promise<string>;
  /** Atomically add 1 to a counter that expires at `expiresAt`; returns the new value. */
  bump(key: string, expiresAt: number): Promise<number>;
  /** Write `key` unless a live copy exists. True when written (i.e. first time in the window). */
  once(key: string, now: number, expiresAt: number): Promise<boolean>;

  touchPresence(visitor: string, now: number, expiresAt: number): Promise<void>;
  countPresence(since: number): Promise<number>;

  /** Add 1 to an aggregate counter; the first increment records `since`. */
  addStat(name: string, now: number): Promise<void>;
  /** All counters, plus when the visits counter started (epoch s). */
  stats(): Promise<{ counts: Record<string, number>; since?: number }>;

  addLobby(msg: LobbyMessage, expiresAt: number): Promise<void>;
  listLobby(limit: number): Promise<LobbyMessage[]>;
}
