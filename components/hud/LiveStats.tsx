"use client";

import { groupNumber, useStats } from "@/lib/live/useStats";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * DEPLOYMENTS ···· 1,204 under the main menu (M5 brief §3.3). Renders nothing
 * until /stats answers; hidden when offline. Every digit comes from the API.
 */
export function DeploymentsReadout() {
  const stats = useStats();
  if (!stats) return null;
  const since = stats.since ? new Date(stats.since) : undefined;
  const sinceLabel = since ? `${MONTHS[since.getUTCMonth()]} ${since.getUTCFullYear()}` : undefined;
  return (
    <div className="fade-in mt-6 max-w-[440px] lg:mt-2">
      {/* ≥1024: one 18px row so the menu still fits 1440×900; phone: row + plain line. */}
      <div className="flex h-[18px] items-baseline gap-2 font-mono text-xs tracking-[0.08em] uppercase">
        <span className="shrink-0 text-text-2">
          Deployments<span className="hidden lg:inline">{" // "}Site visits</span>
        </span>
        <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-line-strong" />
        <span className="text-[13px] text-data tabular-nums">{groupNumber(stats.visits)}</span>
        {sinceLabel ? <span className="hidden shrink-0 text-text-2 lg:inline">Since {sinceLabel}</span> : null}
      </div>
      <p className="mt-1.5 text-[13px] text-text-2 lg:hidden">
        {sinceLabel ? `Site visits since ${sinceLabel}.` : "Site visits, counted by the live API."}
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
