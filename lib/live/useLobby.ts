"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { fetchJson, liveEnabled } from "./api";
import { HEARTBEAT_MS } from "./limits";
import { LobbyListSchema, LobbyPostSchema, type LobbyMessage } from "./schemas";

export type LobbyStatus = "loading" | "ready" | "offline";

export type PostOutcome =
  | { kind: "posted"; message: LobbyMessage }
  | { kind: "cooldown"; seconds: number }
  | { kind: "rejected"; reason: "language" | "links" }
  | { kind: "invalid"; field: "name" | "message" }
  | { kind: "failed" };

const RETRY_FIRST_MS = 2000;
const DEFAULT_COOLDOWN_S = 60;
const POST_TIMEOUT_MS = 8000;

/**
 * Lobby feed + posting (M5 brief §3.2). Two failed loads in a row → offline.
 * While ready, re-fetches every 30s when the tab is visible and the section is
 * on screen; other people's new messages are counted for a polite announcement.
 */
export function useLobby(section: RefObject<HTMLElement | null>) {
  const enabled = liveEnabled();
  const [status, setStatus] = useState<LobbyStatus>(enabled ? "loading" : "offline");
  const [messages, setMessages] = useState<LobbyMessage[]>([]);
  const [ownId, setOwnId] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<{ ids: string[]; n: number }>({ ids: [], n: 0 });
  const failures = useRef(0);
  const known = useRef<Set<string> | null>(null);
  const onScreen = useRef(true);
  const retryTimer = useRef<number | undefined>(undefined);
  const loadRef = useRef<() => Promise<void>>(async () => {});

  const load = useCallback(async () => {
    const res = await fetchJson("/lobby", {}, LobbyListSchema);
    if (res.ok) {
      failures.current = 0;
      const prev = known.current;
      const fresh = prev ? res.data.messages.filter((m) => !prev.has(m.id)) : [];
      known.current = new Set([...(prev ?? []), ...res.data.messages.map((m) => m.id)]);
      setMessages(res.data.messages);
      if (fresh.length > 0) setIncoming((cur) => ({ ids: fresh.map((m) => m.id), n: cur.n + 1 }));
      setStatus("ready");
      return;
    }
    failures.current += 1;
    if (failures.current >= 2) {
      setStatus("offline");
    } else {
      retryTimer.current = window.setTimeout(() => void loadRef.current(), RETRY_FIRST_MS);
    }
  }, []);

  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  useEffect(() => {
    if (!enabled) return;
    const first = window.setTimeout(() => void load(), 0);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(retryTimer.current);
    };
  }, [enabled, load]);

  // Track whether the section is on screen (polling only happens while it is).
  useEffect(() => {
    const el = section.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      onScreen.current = entry?.isIntersecting ?? true;
    });
    io.observe(el);
    return () => io.disconnect();
  }, [section, status]);

  // The SENT tag on your own post holds for 4s (M5 brief §3.2).
  useEffect(() => {
    if (!ownId) return;
    const t = window.setTimeout(() => setOwnId(null), 4000);
    return () => window.clearTimeout(t);
  }, [ownId]);

  useEffect(() => {
    if (status !== "ready") return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible" && onScreen.current) void load();
    }, HEARTBEAT_MS);
    return () => window.clearInterval(t);
  }, [status, load]);

  const retry = useCallback(() => {
    failures.current = 1; // one more failure → straight back to offline
    setStatus("loading");
    void load();
  }, [load]);

  const post = useCallback(async (name: string, message: string, website: string): Promise<PostOutcome> => {
    const res = await fetchJson("/lobby", { method: "POST", body: { name, message, website }, timeoutMs: POST_TIMEOUT_MS }, LobbyPostSchema);
    if (res.ok) {
      const msg = res.data.message;
      known.current = new Set([...(known.current ?? []), msg.id]);
      setMessages((cur) => [msg, ...cur.filter((m) => m.id !== msg.id)]);
      setOwnId(msg.id);
      return { kind: "posted", message: msg };
    }
    if (res.status === 429) return { kind: "cooldown", seconds: res.retryAfter ?? DEFAULT_COOLDOWN_S };
    if (res.status === 400 && res.error?.error === "rejected") return { kind: "rejected", reason: res.error.reason === "links" ? "links" : "language" };
    if (res.status === 400 && res.error?.error === "invalid" && (res.error.field === "name" || res.error.field === "message")) {
      return { kind: "invalid", field: res.error.field };
    }
    return { kind: "failed" };
  }, []);

  return { enabled, status, messages, ownId, incoming, retry, post };
}

export type Lobby = ReturnType<typeof useLobby>;
