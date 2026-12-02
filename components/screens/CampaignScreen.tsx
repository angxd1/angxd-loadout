"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { Label } from "@/components/hud/Label";
import { MenuItem } from "@/components/hud/MenuItem";
import { useScreenTransition } from "@/components/hud/ScreenTransition";
import { StatBar } from "@/components/hud/StatBar";
import { StatusTag } from "@/components/hud/StatusTag";
import { useSound } from "@/lib/audio/AudioProvider";
import { clearLastMission, peekLastMission, type CampaignEntry } from "@/lib/campaign";
import { useMenuNav } from "@/lib/input/useMenuNav";
import { usePhone } from "@/lib/input/usePhone";
import { CampaignBody, CampaignPreview } from "./CampaignPreview";

type CampaignScreenProps = { entries: CampaignEntry[]; name: string; complete: number };

/**
 * Mission select (DESIGN.md §11 CAMPAIGN): stacked missions left, dossier
 * preview right; phone accordion. Same keyboard model as the main menu.
 */
export function CampaignScreen({ entries, name, complete }: CampaignScreenProps) {
  const router = useRouter();
  const transition = useScreenTransition();
  const { play } = useSound();
  const phone = usePhone();
  const [collapsed, setCollapsed] = useState(false);
  // Coming back from a briefing: start on that mission.
  const [initial] = useState(() => Math.max(0, entries.findIndex((e) => e.slug === peekLastMission())));

  const open = useCallback(
    (index: number) => {
      const entry = entries[index];
      if (!entry) return;
      play("confirm");
      transition(() => router.push(`/campaign/${entry.slug}`));
    },
    [entries, play, router, transition],
  );

  const back = useCallback(() => {
    play("back");
    transition(() => router.push("/menu"));
  }, [play, router, transition]);

  const nav = useMenuNav({ count: entries.length, initial, onMove: () => play("tick"), onSelect: open, onBack: back });

  useEffect(() => {
    const returning = peekLastMission() !== null;
    clearLastMission();
    const params = new URLSearchParams(window.location.search);
    if (returning || params.get("from") === "menu") nav.focusItem(initial);
    if (params.has("from")) window.history.replaceState(null, "", "/campaign");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  const onItemClick = (index: number) => (e: MouseEvent<HTMLElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (phone) {
      if (index === nav.active && !collapsed) setCollapsed(true);
      else {
        setCollapsed(false);
        nav.move(index, false);
        play("tick");
      }
      return;
    }
    open(index);
  };

  const active = entries[nav.active] ?? entries[0];

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 md:pt-12 lg:px-8">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <Label>{"// "}Campaign</Label>
          <h1 className="mt-2 flex items-baseline gap-3">
            <span className="font-display text-4xl leading-none font-bold tracking-[0.06em] text-text-0 uppercase md:text-5xl">Campaign</span>
            <span className="font-mono text-xs tracking-[0.08em] text-text-2 uppercase">
              {"// "}Projects<span className="sr-only"> by {name}</span>
            </span>
          </h1>
          <p className="mt-2 max-w-[440px] text-[15px] leading-relaxed text-text-1 lg:text-[17px]">
            {entries.length} projects by {name}, flagship first.<span className="hidden md:inline"> Open one for the full briefing.</span>
          </p>
          {entries.length > 0 ? (
            <div className="mt-4 hidden md:block">
              <StatBar label="Complete" value={complete} max={entries.length} display={`${complete} / ${entries.length}`} delayMs={200} />
            </div>
          ) : null}
          {entries.length === 0 ? (
            <p className="mt-8 font-mono text-xs tracking-[0.08em] text-text-1 uppercase">
              No missions on file.{" "}
              <a href="/recruiter" className="text-text-0 underline-offset-4 hover:underline">
                Recruiter mode ›
              </a>
            </p>
          ) : (
            <nav aria-label="Missions" className="mt-6 md:mt-8">
              <ul onKeyDown={nav.onKeyDown} className="relative border-l-2 border-line">
                {entries.map((entry, i) => {
                  const isActive = i === nav.active;
                  const expanded = phone ? isActive && !collapsed : undefined;
                  return (
                    <li key={entry.slug}>
                      <span id={`mission-desc-${entry.slug}`} className="sr-only">
                        {entry.oneLiner}
                      </span>
                      <MenuItem
                        index={String(entry.pos).padStart(2, "0")}
                        label={entry.short}
                        plain={entry.status}
                        tag={<StatusTag status={entry.status} glyphOnly={phone} />}
                        labelSize="mission"
                        hideChevronOnPhone
                        href={`/campaign/${entry.slug}`}
                        active={isActive}
                        descriptionId={`mission-desc-${entry.slug}`}
                        tabbable={isActive}
                        itemRef={nav.register(i)}
                        onActivate={() => nav.move(i, false)}
                        onSelect={onItemClick(i)}
                        expanded={expanded}
                        controls={expanded !== undefined ? `mission-panel-${entry.slug}` : undefined}
                      />
                      <div
                        id={`mission-panel-${entry.slug}`}
                        hidden={!(isActive && !collapsed)}
                        className="border-l-2 border-line pt-3 pr-1 pb-5 pl-4 md:hidden"
                      >
                        {isActive && !collapsed ? <CampaignBody entry={entry} onCta={() => open(i)} compact /> : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>
        <div className="hidden md:col-span-7 md:block">
          {active ? (
            <div className="h-[min(680px,max(560px,calc(100dvh-64px-72px-96px)))]">
              <CampaignPreview entry={active} onCta={() => open(nav.active)} />
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
