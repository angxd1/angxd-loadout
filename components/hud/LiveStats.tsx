"use client";

import { groupNumber, useStats } from "@/lib/live/useStats";
import { Readout } from "./Readout";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * DEPLOYMENTS ···· 1,204 under the main menu (M5 brief §3.3). Renders nothing
 * until /stats answers; hidden when offline. Every digit comes from the API.
 */
export function DeploymentsReadout() {
  const stats = useStats();
  if (!stats) return null;
  const since = stats.since ? new Date(stats.since) : undefined;
  return (
    <div className="fade-in mt-6 max-w-[440px]">
      <Readout rows={[{ key: "Deployments", value: groupNumber(stats.visits), tone: "data" }]} className="[&_dd]:text-[13px]" />
      <p className="mt-1.5 text-[13px] text-text-2">
        {since ? `Site visits since ${MONTHS[since.getUTCMonth()]} ${since.getUTCFullYear()}.` : "Site visits, counted by the live API."}
      </p>
    </div>
  );
}

/** ` · 312 VIEWS` on the campaign dossier route line, only when ≥1. */
export function MissionViews({ slug }: { slug: string }) {
  const stats = useStats();
  const n = stats?.missions[slug] ?? 0;
  if (n < 1) return null;
  return (
    <span className="fade-in">
      {" · "}
      <span className="text-data tabular-nums">{groupNumber(n)}</span> {n === 1 ? "view" : "views"}
    </span>
  );
}
