"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Brackets } from "@/components/hud/Brackets";
import { Frame } from "@/components/hud/Frame";
import { ScreenHeader } from "@/components/hud/ScreenHeader";
import { useSound } from "@/lib/audio/AudioProvider";
import { usePhone } from "@/lib/input/usePhone";
import { useBackKey } from "@/lib/input/useScreenNav";
import { evidenceCount, usedInLine, type LoadoutData, type Skill } from "@/lib/loadout";
import { SkillInspect } from "./SkillInspect";

const pad2 = (n: number) => String(n).padStart(2, "0");

type Pos = { slot: number; item: number };

function SkillChip({
  skill,
  selected,
  tabbable,
  expanded,
  chipRef,
  onFocus,
  onClick,
}: {
  skill: Skill;
  selected: boolean;
  tabbable: boolean;
  expanded?: boolean;
  chipRef: (el: HTMLButtonElement | null) => void;
  onFocus: () => void;
  onClick: () => void;
}) {
  const uses = evidenceCount(skill);
  return (
    <button
      type="button"
      ref={chipRef}
      id={`skill-${skill.id}`}
      tabIndex={tabbable ? 0 : -1}
      aria-pressed={selected}
      aria-expanded={expanded}
      aria-controls={expanded !== undefined ? `drawer-${skill.id}` : undefined}
      aria-label={uses > 0 ? `${skill.name}, ${usedInLine(skill).toLowerCase().replace(/\.$/, "")}` : `${skill.name}, no linked mission`}
      title={uses > 0 ? `${skill.missions.length} projects + ${skill.squads.length} roles` : undefined}
      onFocus={onFocus}
      onClick={onClick}
      className={`chamfer-sm relative inline-flex h-9 items-center gap-2 border px-3 font-mono text-xs font-medium normal-case transition-colors duration-[120ms] focus-visible:outline-none ${
        selected ? "border-accent bg-accent-dim text-text-0" : `border-line bg-bg-1 hover:bg-bg-2 ${uses > 0 ? "text-text-0" : "text-text-1"}`
      }`}
    >
      {selected ? (
        <span aria-hidden="true" className="-mr-1 font-display font-bold text-accent">
          ›
        </span>
      ) : null}
      {skill.name}
      {uses > 0 ? (
        <span aria-hidden="true" className="text-[11px] text-data tabular-nums">
          {uses}
        </span>
      ) : null}
      <Brackets active={selected} size={6} offset={3} />
    </button>
  );
}

/**
 * LOADOUT (M4 brief §3.2): five slots of skill chips; the selected skill's
 * INSPECT panel lists where it was used. No ratings — only real links.
 * One tab stop: ←→ (A D) within a slot, ↑↓ (W S) across slots, Enter jumps
 * into the panel, Esc there returns to the chip. Phone: inline drawer.
 */
export function LoadoutScreen({ data, name }: { data: LoadoutData; name: string }) {
  const { slots, missions, total, cert } = data;
  const { play } = useSound();
  const phone = usePhone();
  const [pos, setPos] = useState<Pos>({ slot: 0, item: 0 });
  const posRef = useRef<Pos>({ slot: 0, item: 0 });
  const [drawer, setDrawer] = useState<string | null>(null);
  const chips = useRef<Map<string, HTMLButtonElement>>(new Map());
  const firstLink = useRef<HTMLAnchorElement>(null);
  const touched = useRef(false);
  useBackKey();

  const skillAt = (p: Pos) => slots[p.slot]?.skills[p.item];
  const selected = skillAt(pos) ?? slots[0]?.skills[0];
  const selectedSlot = slots[pos.slot] ?? slots[0];

  const select = useCallback(
    (p: Pos) => {
      const cur = posRef.current;
      if (cur.slot !== p.slot || cur.item !== p.item) play("tick");
      posRef.current = p;
      setPos(p);
      const skill = slots[p.slot]?.skills[p.item];
      if (skill && touched.current) {
        try {
          window.history.replaceState(null, "", `/loadout?skill=${skill.id}`);
        } catch {
          // ignore: sharing the URL is a nicety
        }
      }
    },
    [play, slots],
  );

  const focusAt = (p: Pos) => {
    const skill = skillAt(p);
    if (skill) chips.current.get(skill.id)?.focus();
  };

  // ?skill=python preselects (after hydration, so server and client markup agree).
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("skill");
    if (!id) return;
    const si = slots.findIndex((s) => s.skills.some((k) => k.id === id));
    if (si < 0) return;
    const ii = slots[si]!.skills.findIndex((k) => k.id === id);
    const frame = requestAnimationFrame(() => {
      touched.current = true;
      posRef.current = { slot: si, item: ii };
      setPos({ slot: si, item: ii });
    });
    return () => cancelAnimationFrame(frame);
  }, [slots]);

  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const slot = slots[pos.slot];
    if (!slot) return;
    const n = slot.skills.length;
    let next: Pos | undefined;
    switch (e.key) {
      case "ArrowRight":
      case "d":
      case "D":
        next = { slot: pos.slot, item: (pos.item + 1) % n };
        break;
      case "ArrowLeft":
      case "a":
      case "A":
        next = { slot: pos.slot, item: (pos.item - 1 + n) % n };
        break;
      case "ArrowDown":
      case "s":
      case "S":
      case "ArrowUp":
      case "w":
      case "W": {
        const dir = e.key === "ArrowDown" || e.key === "s" || e.key === "S" ? 1 : -1;
        const s = (pos.slot + dir + slots.length) % slots.length;
        next = { slot: s, item: Math.min(pos.item, (slots[s]?.skills.length ?? 1) - 1) };
        break;
      }
      case "Home":
        next = { slot: pos.slot, item: 0 };
        break;
      case "End":
        next = { slot: pos.slot, item: n - 1 };
        break;
      case "Enter":
        if (!phone && firstLink.current) {
          e.preventDefault();
          play("confirm");
          firstLink.current.focus();
        }
        return;
    }
    if (next) {
      e.preventDefault();
      touched.current = true;
      focusAt(next);
    }
  };

  const onChipClick = (p: Pos, skill: Skill) => {
    touched.current = true;
    select(p);
    if (phone) setDrawer((cur) => (cur === skill.id ? null : skill.id));
  };

  const intro = total > 0 ? `${total} skills in ${slots.length} slots. Pick one to see the projects that used it.` : undefined;

  if (!selected || !selectedSlot) {
    return (
      <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 md:pt-12 lg:px-8">
        <ScreenHeader title="Loadout" plain="Skills" owner={name} />
        <p className="mt-8 font-mono text-xs tracking-[0.08em] text-text-1 uppercase">
          No loadout on file.{" "}
          <a href="/recruiter" className="text-text-0 underline-offset-4 hover:underline">
            Recruiter mode ›
          </a>
        </p>
      </main>
    );
  }

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 md:pt-12 lg:px-8">
      <div className="grid gap-6 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-7">
          <ScreenHeader title="Loadout" plain="Skills" owner={name} intro={intro} />
          <div role="group" aria-label="Skill slots" onKeyDown={onGridKey} className="brief-in mt-6" style={{ ["--d" as string]: "80ms" }}>
            <Frame brackets={false} innerClassName="!p-0" className="">
              <div className="divide-y divide-line">
                {slots.map((slot, si) => (
                  <section key={slot.key} aria-labelledby={`slot-${slot.key}`} className="md:grid md:grid-cols-[176px_1fr]">
                    <div className="flex items-baseline justify-between gap-3 px-4 pt-4 md:block md:px-6 md:py-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <h2 id={`slot-${slot.key}`} className="font-display text-[22px] leading-none font-bold tracking-[0.06em] text-text-0 uppercase md:text-2xl">
                          {slot.slot}
                        </h2>
                        <span className="hidden font-mono text-[13px] font-medium text-data tabular-nums md:inline">{pad2(slot.skills.length)}</span>
                      </div>
                      {slot.label ? <p className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase md:mt-1.5">{slot.label}</p> : null}
                      <span className="ml-auto font-mono text-[13px] font-medium text-data tabular-nums md:hidden">{pad2(slot.skills.length)}</span>
                    </div>
                    <div className="px-4 pt-3 pb-4 md:px-6 md:py-4">
                      <ul className="flex flex-wrap gap-2">
                        {slot.skills.map((skill, ii) => {
                          const isSel = pos.slot === si && pos.item === ii;
                          return (
                            <li key={skill.id}>
                              <SkillChip
                                skill={skill}
                                selected={phone ? drawer === skill.id : isSel}
                                tabbable={isSel}
                                expanded={phone ? drawer === skill.id : undefined}
                                chipRef={(el) => {
                                  if (el) chips.current.set(skill.id, el);
                                  else chips.current.delete(skill.id);
                                }}
                                onFocus={() => select({ slot: si, item: ii })}
                                onClick={() => onChipClick({ slot: si, item: ii }, skill)}
                              />
                            </li>
                          );
                        })}
                      </ul>
                      {phone && slot.skills.some((s) => s.id === drawer) && drawer === selected.id ? (
                        <div id={`drawer-${selected.id}`} className="drawer-in mt-3 border-l-2 border-accent bg-bg-0 py-4 pr-3 pl-4">
                          <SkillInspect skill={selected} slot={slot} missions={missions} compact />
                        </div>
                      ) : null}
                    </div>
                  </section>
                ))}
              </div>
            </Frame>
          </div>
          {cert ? (
            <p className="mt-4 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">
              Cert {"// "}
              {cert}
            </p>
          ) : null}
        </div>

        <div className="hidden md:col-span-5 md:block">
          <div className="brief-in sticky top-[88px]" style={{ ["--d" as string]: "120ms" }}>
            <Frame label={`Inspect // ${selected.name}`} chamfer={12} innerClassName="!p-6 lg:!p-8" className="min-h-[520px]">
              <SkillInspect
                skill={selected}
                slot={selectedSlot}
                missions={missions}
                firstLinkRef={firstLink}
                onEscape={() => {
                  play("back");
                  focusAt(pos);
                }}
              />
            </Frame>
          </div>
        </div>
      </div>
    </main>
  );
}
