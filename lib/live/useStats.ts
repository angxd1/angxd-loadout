"use client";

import { useEffect, useState } from "react";
import { fetchJson, liveEnabled } from "./api";
import { StatsSchema, type Stats } from "./schemas";

const TTL_MS = 60_000;
let cache: { at: number; promise: Promise<Stats | undefined> } | undefined;

function loadStats(): Promise<Stats | undefined> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.promise;
  const promise = fetchJson("/stats", {}, StatsSchema).then((r) => (r.ok ? r.data : undefined));
  cache = { at: Date.now(), promise };
  return promise;
}

/** Aggregate site stats, or undefined while loading, when offline or when the API is unset. */
export function useStats(): Stats | undefined {
  const [stats, setStats] = useState<Stats | undefined>(undefined);
  useEffect(() => {
    if (!liveEnabled()) return;
    let alive = true;
    void loadStats().then((s) => {
      if (alive) setStats(s);
    });
    return () => {
      alive = false;
    };
  }, []);
  return stats;
}

/** en-CA grouping: 1,204. */
export const groupNumber = (n: number) => n.toLocaleString("en-CA");
