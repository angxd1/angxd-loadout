"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { Emblem } from "@/components/hud/Emblem";
import { Medal } from "@/components/hud/Medal";
import { Schematic } from "@/components/hud/Schematic";
import { Stamp } from "@/components/hud/Stamp";
import { CopyEmailButton } from "@/components/recruiter/CopyEmailButton";
import { StatusChip } from "@/components/recruiter/StatusChip";
import { useSound } from "@/lib/audio/AudioProvider";
import type { PreviewVisual as Visual } from "@/lib/menu";
import { OptionsControls } from "./OptionsControls";

let stampPlayed = false;

function Grid({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`hud-grid h-full w-full border border-line bg-bg-0 ${className}`}>{children}</div>;
}

export function PhotoBand({ v }: { v: Extract<Visual, { kind: "photo" }> }) {
  const { play } = useSound();
  return (
    <div className="relative h-full w-full overflow-hidden border border-line bg-bg-0">
      <div data-parallax className="absolute -inset-2 transition-transform duration-150 ease-out">
        <Image src={v.src} alt={v.alt} fill sizes="(min-width: 1024px) 730px, 100vw" className="object-cover" priority />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-bg-0/25" />
      <div aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgb(0_0_0/0.18)_0_1px,transparent_1px_3px)]" />
      {v.caption ? (
        <p className="absolute bottom-0 left-0 bg-bg-0/80 px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] text-text-1 uppercase">{v.caption}</p>
      ) : null}
      {v.stamp ? (
        <span
          className="absolute top-4 right-4"
          onAnimationEnd={() => {
            if (!stampPlayed) {
              stampPlayed = true;
              play("stamp");
            }
          }}
        >
          <Stamp animate tone="ok" label={`Result: ${v.stamp}`}>
            {v.stamp}
          </Stamp>
        </span>
      ) : null}
    </div>
  );
}

function Roster({ rows }: { rows: Extract<Visual, { kind: "roster" }>["rows"] }) {
  return (
    <Grid className="flex flex-col justify-center px-4">
      <ul className="divide-y divide-line">
        {rows.map((r) => (
          <li key={`${r.org}-${r.role}`} className="flex items-center gap-3 py-2">
            <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${r.active ? "bg-ok" : "bg-line-strong"}`} />
            <span className="sr-only">{r.active ? "Active:" : "Complete:"}</span>
            <span className="min-w-0 flex-1 truncate">
              <span className="font-mono text-xs font-medium tracking-[0.06em] text-text-0 uppercase">{r.role}</span>
              <span className="ml-2 text-[13px] text-text-1">{r.org}</span>
            </span>
            {r.dates ? <span className="hidden shrink-0 font-mono text-[11px] text-data tabular-nums sm:inline">{r.dates}</span> : null}
          </li>
        ))}
      </ul>
    </Grid>
  );
}

function Slots({ slots }: { slots: Extract<Visual, { kind: "slots" }>["slots"] }) {
  return (
    <ul className="grid h-full grid-cols-3 gap-2 sm:grid-cols-5">
      {slots.map((s) => (
        <li key={s.slot} className="chamfer-sm flex flex-col justify-between bg-bg-0 p-3 outline outline-1 -outline-offset-1 outline-line">
          <span className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">{s.slot}</span>
          <span className="font-mono text-2xl font-medium text-data tabular-nums sm:text-[32px]">{String(s.count).padStart(2, "0")}</span>
          {s.first ? <span className="truncate text-[13px] text-text-1">{s.first}</span> : null}
        </li>
      ))}
    </ul>
  );
}

function Operator({ v }: { v: Extract<Visual, { kind: "operator" }> }) {
  return (
    <div className="flex h-full gap-6">
      <div className="chamfer relative aspect-[4/5] h-full shrink-0 overflow-hidden bg-bg-0">
        {v.photo ? (
          <>
            <div data-parallax className="absolute -inset-2 transition-transform duration-150 ease-out">
              <Image src={v.photo.src} alt={v.photo.alt} fill sizes="200px" className="object-cover object-[50%_30%]" />
            </div>
            <div aria-hidden="true" className="absolute inset-0 bg-bg-0/25" />
            <div aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgb(0_0_0/0.18)_0_1px,transparent_1px_3px)]" />
          </>
        ) : (
          <div className="hud-grid flex h-full items-center justify-center">
            <Emblem size={96} />
          </div>
        )}
      </div>
      {v.medals.length > 0 ? (
        <ul className="flex min-w-0 flex-col justify-center gap-3">
          {v.medals.map((m) => (
            <li key={m.id} className="flex items-center gap-3">
              <Medal id={m.id} size={40} />
              <span className="min-w-0">
                <span className="block truncate font-display text-lg font-semibold tracking-[0.04em] text-text-0 uppercase">{m.title}</span>
                {m.subtitle ? <span className="block truncate font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">{m.subtitle}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Contact({ v }: { v: Extract<Visual, { kind: "contact" }> }) {
  return (
    <Grid className="flex flex-col items-start justify-center gap-4 px-4 sm:px-6">
      {v.email ? (
        <div className="flex max-w-full items-center gap-3">
          <a href={`mailto:${v.email}`} className="truncate font-mono text-base font-medium text-text-0 underline-offset-4 hover:underline sm:text-xl">
            {v.email}
          </a>
          <CopyEmailButton email={v.email} />
        </div>
      ) : null}
      {v.status ? <StatusChip>{v.status}</StatusChip> : null}
    </Grid>
  );
}

/** Original document glyph: chamfered page, header block, text rows, PDF tag. */
function Document({ v }: { v: Extract<Visual, { kind: "document" }> }) {
  const widths = [100, 86, 92, 60, 100, 74, 40];
  return (
    <Grid className="flex items-center gap-6 px-6">
      <svg viewBox="0 0 120 156" width="120" height="156" aria-hidden="true" className="h-[120px] w-auto shrink-0 sm:h-[156px]">
        <path d="M12 2 H118 V144 L106 154 H2 V12 Z" fill="var(--bg-1)" stroke="var(--line-strong)" strokeWidth="2" />
        <rect x="14" y="16" width="92" height="20" fill="var(--line)" />
        {widths.map((w, i) => (
          <rect key={i} x="14" y={48 + i * 12} width={(92 * w) / 100} height="1.5" fill="var(--line)" />
        ))}
        <text x="104" y="144" textAnchor="end" fontFamily="var(--font-jetbrains), monospace" fontSize="11" fill="var(--text-2)">
          PDF
        </text>
      </svg>
      <div className="min-w-0">
        <p className="truncate font-mono text-sm text-text-0">{v.file}</p>
        {v.size ? <p className="mt-1 font-mono text-xs text-data tabular-nums">{v.size}</p> : null}
      </div>
    </Grid>
  );
}

function Proof({ items }: { items: string[] }) {
  if (items.length === 0) {
    return (
      <Grid className="flex items-center justify-center">
        <Emblem variant="mark" size={96} />
      </Grid>
    );
  }
  return (
    <Grid className="flex flex-col justify-center px-6">
      <ul className="space-y-2">
        {items.map((p) => (
          <li key={p} className="font-mono text-[13px] font-medium tracking-[0.06em] text-data uppercase sm:text-[15px]">
            <span aria-hidden="true" className="mr-3 text-line-strong">
              ▪
            </span>
            {p}
          </li>
        ))}
      </ul>
    </Grid>
  );
}

/** The visual band at the top of a preview. Never empty: every kind has a fallback. */
export function PreviewVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case "photo":
      return <PhotoBand v={visual} />;
    case "schematic":
      return <Schematic nodes={visual.nodes} stack={visual.stack} figure={1} className="h-full w-full" />;
    case "emblem":
      return (
        <Grid className="flex items-center justify-center">
          <Emblem variant="mark" size={96} />
        </Grid>
      );
    case "roster":
      return <Roster rows={visual.rows} />;
    case "slots":
      return <Slots slots={visual.slots} />;
    case "operator":
      return <Operator v={visual} />;
    case "contact":
      return <Contact v={visual} />;
    case "document":
      return <Document v={visual} />;
    case "options":
      return <OptionsControls />;
    case "proof":
      return <Proof items={visual.items} />;
  }
}
