import type { LobbyMessage, Store } from "../lambda/api/store.js";

/** In-memory Store with the same semantics as DynamoStore, for tests. */
export class MemoryStore implements Store {
  counters = new Map<string, { n: number; ttl: number }>();
  onceKeys = new Map<string, number>();
  presence = new Map<string, number>();
  statsMap = new Map<string, number>();
  statsSince?: number;
  lobby: LobbyMessage[] = [];
  fail = false;

  private check() {
    if (this.fail) throw new Error("store down");
  }
  async salt() {
    this.check();
    return "test-salt";
  }
  async bump(key: string, expiresAt: number) {
    this.check();
    const cur = this.counters.get(key) ?? { n: 0, ttl: expiresAt };
    cur.n += 1;
    this.counters.set(key, cur);
    return cur.n;
  }
  async once(key: string, now: number, expiresAt: number) {
    this.check();
    const ttl = this.onceKeys.get(key);
    if (ttl !== undefined && ttl >= now) return false;
    this.onceKeys.set(key, expiresAt);
    return true;
  }
  async touchPresence(visitor: string, now: number) {
    this.presence.set(visitor, now);
  }
  async countPresence(since: number) {
    return [...this.presence.values()].filter((t) => t >= since).length;
  }
  async addStat(name: string, now: number) {
    this.statsMap.set(name, (this.statsMap.get(name) ?? 0) + 1);
    if (name === "visits") this.statsSince ??= now;
  }
  async stats() {
    return { counts: Object.fromEntries(this.statsMap), since: this.statsSince };
  }
  async addLobby(msg: LobbyMessage) {
    this.lobby.push(msg);
  }
  async listLobby(limit: number) {
    return [...this.lobby].sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, limit);
  }
}
