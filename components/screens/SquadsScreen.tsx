"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Brackets } from "@/components/hud/Brackets";
import { Medal } from "@/components/hud/Medal";
import { Readout } from "@/components/hud/Readout";
import { ScreenHeader } from "@/components/hud/ScreenHeader";
import { ServiceTimeline } from "@/components/hud/ServiceTimeline";
import { StatusTag } from "@/components/hud/StatusTag";
import { useSound } from "@/lib/audio/AudioProvider";
import { ignoreKey, useBackKey, useGo } from "@/lib/input/useScreenNav";
import type { SquadEntry, SquadsData } from "@/lib/squads";

const pad2 = (n: number) => String(n).padStart(2, "0");

const ghostLink =
  "group/chip relative inline-flex min-h-10 items-center gap-2 border border-line-strong px-3 font-mono text-xs font-medium tracking-[0.08em] text-text-1 uppercase transition-colors duration-[120ms] hover:bg-bg-2 hover:text-text-0 focus-visible:border-accent focus-visible:text-text-0 focus-visible:outline-none";

function ServiceRow({
  squad,
  selected,
  onSelect,
  rowRef,
  delay,
}: {
  squad: SquadEntry;
  selected: boolean;
  onSelect: () => void;
  rowRef: (el: HTMLElement | null) => void;
  delay: number;
}) {
  const { link } = useGo();
  const headingId = `${squad.id}-heading`;
  const rows = [
    squad.dates ? { key: "Dates", value: squad.dates, tone: "data" as const } : undefined,
    squad.location ? { key: "Base", value: squad.location } : undefined,
  ].filter((r) => r !== undefined);
  const hasRight = squad.bullets.length > 0 || squad.commendation || squad.linkedMission;

  return (
    <article
      id={squad.id}
      ref={rowRef}
      tabIndex={-1}
      aria-labelledby={headingId}
      onPointerEnter={(e) => e.pointerType === "mouse" && onSelect()}
      onFocus={onSelect}
      className="brief-in group/row relative scroll-mt-[88px] focus-visible:outline-none"
      style={{ ["--d" as string]: `${delay}ms` }}
    >
      <div className="chamfer bg-line p-px">
        <div className="chamfer relative bg-bg-1 p-4 sm:p-6">
          {/* ACTIVE: ok top edge; selected: amber left edge */}
          {squad.active ? <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-0.5 bg-ok transition-opacity duration-[120ms] ${selected ? "opacity-0" : ""}`} /> : null}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-0.5 origin-top bg-accent transition-transform duration-[120ms] ease-out"
            style={{ transform: selected ? "scaleY(1)" : "scaleY(0)" }}
          />
          <div className={`grid gap-6 ${hasRight ? "md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]" : ""}`}>
            <div className={hasRight ? "md:border-r md:border-line md:pr-6" : ""}>
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">SQD-{pad2(squad.pos)}</span>
                <StatusTag status={squad.active ? "ACTIVE" : "COMPLETE"} />
              </div>
              <h2 id={headingId} className="mt-3 flex flex-wrap items-baseline gap-x-2">
                <span className="font-display text-[26px] leading-none font-bold tracking-[0.06em] text-text-0 uppercase md:text-[30px]">
                  {squad.org}
                </span>
                {squad.orgSuffix ? (
                  <span className="font-mono text-xs tracking-[0.08em] text-text-2 uppercase">
                    {"// "}
                    {squad.orgSuffix}
                  </span>
                ) : null}
              </h2>
              <p className="mt-2 font-display text-xl leading-tight font-semibold tracking-[0.06em] text-text-1 uppercase">{squad.role}</p>
              {rows.length > 0 ? <Readout rows={rows} className="mt-4" /> : null}
            </div>
            {hasRight ? (
              <div className="flex flex-col gap-4">
                {squad.bullets.length > 0 ? (
                  <ol className="space-y-3">
                    {squad.bullets.map((b, i) => (
                      <li key={b} className="flex gap-4">
                        <span aria-hidden="true" className="w-[2ch] shrink-0 pt-1 font-mono text-[11px] text-text-2">
                          {pad2(i + 1)}
                        </span>
                        <span className="border-l border-line pl-4 text-[15px] leading-relaxed text-text-1 lg:text-[17px]">{b}</span>
                      </li>
                    ))}
                  </ol>
                ) : null}
                {squad.commendation || squad.linkedMission ? (
                  <div className="mt-auto flex flex-wrap gap-3 pt-1">
                    {squad.commendation ? (
                      <Link href="/barracks#commendations" onClick={link("/barracks#commendations")} className={ghostLink}>
                        <Medal id={squad.commendation.id} size={24} />
                        Commendation {"// "}
                        {squad.commendation.title}
                      </Link>
                    ) : null}
                    {squad.linkedMission ? (
                      <Link href={`/campaign/${squad.linkedMission.slug}`} onClick={link(`/campaign/${squad.linkedMission.slug}`)} className={ghostLink}>
                        Linked mission <span className="text-accent">›</span> {squad.linkedMission.short}
                      </Link>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <Brackets active={selected} size={10} offset={2} />
    </article>
  );
}

/**
 * SQUADS (M4 brief §3.1): every role as a full-width service row, readable
 * without interaction, plus a service timeline. ↑↓ / W S select rows, Enter
 * follows a linked mission, Esc returns to the menu. `#id` selects on load.
 */
export function SquadsScreen({ data, name }: { data: SquadsData; name: string }) {
  const { squads, active, now } = data;
  const { play } = useSound();
  const { go } = useGo();
  const [selected, setSelected] = useState(0);
  const selectedRef = useRef(0);
  const rows = useRef<(HTMLElement | null)[]>([]);
  useBackKey();

  const select = useCallback(
    (index: number, focus: boolean) => {
      const next = ((index % squads.length) + squads.length) % squads.length;
      if (next !== selectedRef.current) play("tick");
      selectedRef.current = next;
      setSelected(next);
      if (focus) {
        const el = rows.current[next];
        el?.focus({ preventScroll: true });
        el?.scrollIntoView({ block: "nearest" });
      }
    },
    [play, squads.length],
  );

  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const index = squads.findIndex((s) => s.id === hash);
    if (index < 0) return;
    selectedRef.current = index;
    const el = rows.current[index];
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "start" });
    // Select explicitly too: focus events don't fire in a background tab.
    const frame = requestAnimationFrame(() => setSelected(index));
    return () => cancelAnimationFrame(frame);
  }, [squads]);

  useEffect(() => {
    if (squads.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (ignoreKey(e)) return;
      const down = e.key === "ArrowDown" || e.key === "s" || e.key === "S";
      const up = e.key === "ArrowUp" || e.key === "w" || e.key === "W";
      if (down || up) {
        e.preventDefault();
        // Move from the focused row; from elsewhere, the first press picks up the selected row itself.
        const focused = rows.current.indexOf(document.activeElement as HTMLElement);
        select(focused >= 0 ? focused + (down ? 1 : -1) : selectedRef.current, true);
      } else if (e.key === "Enter" && rows.current.includes(document.activeElement as HTMLElement)) {
        const mission = squads[rows.current.indexOf(document.activeElement as HTMLElement)]?.linkedMission;
        if (mission) {
          e.preventDefault();
          go(`/campaign/${mission.slug}`);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, select, squads]);

  const intro = squads.length > 0 ? `${name}'s experience: ${squads.length} ${squads.length === 1 ? "role" : "roles"}, ${active} active now.${active > 0 && active < squads.length ? " Active roles first." : ""}` : undefined;

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 md:pt-12 lg:px-8">
      <div className="grid gap-6 md:grid-cols-12">
        <ScreenHeader title="Squads" plain="Experience" owner={name} intro={intro} className="md:col-span-5" />
        <ServiceTimeline squads={squads} now={now} selected={squads[selected]?.id} className="brief-in md:col-span-7" />
      </div>
      {squads.length === 0 ? (
        <p className="mt-8 font-mono text-xs tracking-[0.08em] text-text-1 uppercase">
          No service record on file.{" "}
          <a href="/recruiter" className="text-text-0 underline-offset-4 hover:underline">
            Recruiter mode ›
          </a>
        </p>
      ) : (
        <div className="mt-8 space-y-4">
          {squads.map((s, i) => (
            <ServiceRow
              key={s.id}
              squad={s}
              selected={i === selected}
              onSelect={() => select(i, false)}
              rowRef={(el) => {
                rows.current[i] = el;
              }}
              delay={180 + i * 60}
            />
          ))}
        </div>
      )}
    </main>
  );
}
