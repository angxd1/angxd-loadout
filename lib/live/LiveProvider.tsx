"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { fetchJson, liveEnabled } from "./api";
import { HEARTBEAT_MS } from "./limits";
import { PresenceSchema } from "./schemas";
import { releaseFirstHeartbeat, takeFirstHeartbeat } from "./session";

export type LinkState = "connecting" | "connected" | "offline";
export type Live = { link: LinkState; online?: number };

const OFFLINE_RETRY_MS = 60_000;
const FAILURE_RETRY_MS = 3_000;
const ROUTE_MIN_GAP_MS = 10_000;
const CONNECTING_MAX_MS = 6_000;

const LiveContext = createContext<Live>({ link: "offline" });

/** Live connection state for HUD widgets. "offline" outside the provider. */
export function useLive(): Live {
  return useContext(LiveContext);
}

/**
 * One heartbeat loop for the whole HUD layout (M5 brief §2.3). Mounted only in
 * the (hud) layout, so the title screen and /recruiter never call the API.
 * - API unset: "offline" from the first render, no requests at all.
 * - Heartbeat every 30s while the tab is visible, immediately on becoming
 *   visible, and on route change (≥10s apart) so mission views count.
 * - Two failures in a row → "offline"; then retry every 60s.
 * - "connecting" never lasts more than 6s.
 */
export function LiveProvider({ children }: { children: ReactNode }) {
  const enabled = liveEnabled();
  const pathname = usePathname();
  const [live, setLive] = useState<Live>(() => ({ link: enabled ? "connecting" : "offline" }));

  const path = useRef(pathname);
  const lastBeat = useRef(0);
  const failures = useRef(0);
  const routeDirty = useRef(false);

  useEffect(() => {
    path.current = pathname;
    routeDirty.current = true;
  }, [pathname]);

  useEffect(() => {
    if (!enabled) return;
    // Per-run flags: a remount (e.g. React dev double-invoke) starts clean.
    let alive = true;
    let inflight = false;
    lastBeat.current = 0;

    const beat = async () => {
      if (inflight) return;
      inflight = true;
      lastBeat.current = Date.now();
      routeDirty.current = false;
      const first = takeFirstHeartbeat();
      const res = await fetchJson("/presence/heartbeat", { method: "POST", body: { first, path: path.current } }, PresenceSchema);
      inflight = false;
      if (!alive) return;
      if (res.ok) {
        failures.current = 0;
        setLive({ link: "connected", online: res.data.online });
      } else if (res.status === 429) {
        // Rate-limited means the server is up: keep the current state, try again on the next beat.
        if (first) releaseFirstHeartbeat();
      } else {
        if (first) releaseFirstHeartbeat();
        failures.current += 1;
        if (failures.current >= 2) setLive({ link: "offline" });
      }
    };

    const due = () => {
      if (document.visibilityState !== "visible") return false;
      const since = Date.now() - lastBeat.current;
      if (failures.current >= 2) return since >= OFFLINE_RETRY_MS;
      if (failures.current === 1) return since >= FAILURE_RETRY_MS;
      if (routeDirty.current && since >= ROUTE_MIN_GAP_MS) return true;
      return since >= HEARTBEAT_MS;
    };

    const tick = window.setInterval(() => {
      if (due()) void beat();
    }, 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastBeat.current >= ROUTE_MIN_GAP_MS) void beat();
    };
    document.addEventListener("visibilitychange", onVisible);
    const giveUp = window.setTimeout(() => {
      setLive((cur) => (cur.link === "connecting" ? { link: "offline" } : cur));
    }, CONNECTING_MAX_MS);
    if (document.visibilityState === "visible") void beat();

    return () => {
      alive = false;
      window.clearInterval(tick);
      window.clearTimeout(giveUp);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled]);

  return <LiveContext.Provider value={live}>{children}</LiveContext.Provider>;
}
