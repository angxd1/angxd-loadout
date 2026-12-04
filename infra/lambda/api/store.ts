/** Lobby message as stored and returned. `id` is opaque. */
export type LobbyMessage = { id: string; name: string; message: string; at: string };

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

  addStat(name: string): Promise<void>;
  stats(): Promise<Record<string, number>>;

  addLobby(msg: LobbyMessage, expiresAt: number): Promise<void>;
  listLobby(limit: number): Promise<LobbyMessage[]>;
}
