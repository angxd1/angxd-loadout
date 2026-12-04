"use client";

import { m } from "motion/react";
import { ChipList } from "@/components/hud/Chip";
import { KeyCap } from "@/components/hud/KeyCap";
import { MissionViews } from "@/components/hud/LiveStats";
import { Readout, type ReadoutRow } from "@/components/hud/Readout";
import { Schematic } from "@/components/hud/Schematic";
import { StatusTag } from "@/components/hud/StatusTag";
import type { CampaignEntry } from "@/lib/campaign";
import { useReducedMotion } from "@/lib/input/usePointerKind";
import { PreviewFrame } from "./PreviewFrame";
import { PhotoBand } from "./previews/PreviewVisual";

/** Up to 3 readout rows, filled only: OUTCOME (or EVENT), SQUAD, STACK. */
function readoutRows(entry: CampaignEntry, compact: boolean): ReadoutRow[] {
  const rows: ReadoutRow[] = [];
  if (entry.outcome) rows.push({ key: "Outcome", value: entry.outcome, tone: "data" });
  else if (entry.event) rows.push({ key: "Event", value: entry.event });
  if (entry.squad) rows.push({ key: "Squad", value: entry.squad });
  if (!compact && entry.stack.length > 0) {
    const rest = entry.stack.length - 3;
    rows.push({ key: "Stack", value: `${entry.stack.slice(0, 3).join(" · ")}${rest > 0 ? ` +${rest}` : ""}` });
  }
  return compact ? rows.slice(0, 2) : rows;
}

function Band({ entry, compact }: { entry: CampaignEntry; compact: boolean }) {
  const v = entry.visual;
  if (v.kind === "photo") {
    return (
      <div className={compact ? "h-40" : "h-[180px] lg:h-[200px]"}>
        <PhotoBand v={{ ...v, stamp: entry.placement }} />
      </div>
    );
  }
  // A schematic is unreadable at phone size: show the stack instead.
  if (v.kind === "schematic" && !compact) {
    return <Schematic nodes={v.nodes} stack={[]} figure={entry.pos} perRow={3} className="h-[200px] lg:h-[240px]" />;
  }
  return (
    <div className={`hud-grid flex items-center justify-center border border-line bg-bg-0 px-4 ${compact ? "py-4" : "h-[180px] lg:h-[200px]"}`}>
      <ChipList items={entry.stack} max={compact ? 6 : 8} label={`${entry.short} tech stack`} />
    </div>
  );
}

/** Mission dossier: band, eyebrow, title, one-liner, note, readout, CTA. */
export function CampaignBody({ entry, onCta, compact = false }: { entry: CampaignEntry; onCta: () => void; compact?: boolean }) {
  const reduced = useReducedMotion();
  const eyebrow = [entry.code, entry.flagship ? "Flagship" : undefined, entry.event].filter(Boolean).join(" · ");
  const rows = readoutRows(entry, compact);
  return (
    <div className="flex h-full flex-col">
      <Band entry={entry} compact={compact} />
      <div className={`flex items-center justify-between gap-4 ${compact ? "mt-4" : "mt-6"}`}>
        <span className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase md:text-xs">{eyebrow}</span>
        {compact ? null : <StatusTag status={entry.status} />}
      </div>
      {compact ? null : (
        <h2 className="mt-2 flex flex-wrap items-baseline gap-x-3">
          <span className="font-display text-[32px] leading-none font-bold tracking-[0.06em] text-text-0 uppercase lg:text-[40px]">
            {entry.short}
          </span>
          {entry.subtitle ? (
            <span className="font-mono text-xs tracking-[0.08em] text-text-2 uppercase">
              {"// "}
              {entry.subtitle}
            </span>
          ) : null}
        </h2>
      )}
      <p className={`text-text-1 ${compact ? "mt-2 text-[15px] leading-relaxed" : "mt-2 text-[15px] leading-relaxed lg:text-[17px]"}`}>
        {entry.oneLiner}
      </p>
      {entry.note ? (
        <p className={`mt-2 font-mono text-[11px] tracking-[0.04em] text-text-2 ${compact ? "" : "truncate"}`}>NOTE {"// "}{entry.note}</p>
      ) : null}
      {rows.length > 0 ? (
        <div className="mt-4 space-y-2">
          {rows.map((row, i) => (
            <m.div
              key={row.key}
              initial={reduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
            >
              <Readout rows={[row]} />
            </m.div>
          ))}
        </div>
      ) : null}
      <div className={`mt-auto pt-6 ${compact ? "" : "flex flex-wrap items-center justify-between gap-x-6 gap-y-2"}`}>
        <button
          type="button"
          onClick={onCta}
          className={
            compact
              ? "flex h-12 w-full items-center justify-center bg-accent font-mono text-sm font-medium tracking-[0.08em] text-bg-0 uppercase"
              : "group/cta inline-flex min-h-10 items-center gap-2 font-mono text-[13px] font-medium tracking-[0.08em] text-text-0 uppercase"
          }
        >
          {compact ? null : <KeyCap>Enter</KeyCap>}
          <span className={compact ? "" : "relative group-hover/cta:text-accent group-focus-visible/cta:text-accent"}>
            Open briefing{compact ? " ›" : null}
            {compact ? null : (
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-[120ms] group-hover/cta:scale-x-100 group-focus-visible/cta:scale-x-100"
              />
            )}
          </span>
        </button>
        {compact ? null : (
          <span className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">
            Route {"// "}/campaign/{entry.slug}
            <MissionViews slug={entry.slug} />
          </span>
        )}
      </div>
    </div>
  );
}

/** Desktop dossier panel for the active mission. */
export function CampaignPreview({ entry, onCta }: { entry: CampaignEntry; onCta: () => void }) {
  return (
    <PreviewFrame ariaLabel={`Dossier: ${entry.short}`} label={`Dossier // ${entry.code}`} swapKey={entry.slug}>
      <CampaignBody entry={entry} onCta={onCta} />
    </PreviewFrame>
  );
}
