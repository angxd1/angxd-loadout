"use client";

import Link from "next/link";
import type { KeyboardEvent, ReactNode, Ref } from "react";
import { BriefSection } from "@/components/hud/BriefSection";
import { Brackets } from "@/components/hud/Brackets";
import { KeyCap } from "@/components/hud/KeyCap";
import { StatusTag } from "@/components/hud/StatusTag";
import { useGo } from "@/lib/input/useScreenNav";
import { evidenceCount, usedInLine, type LoadoutData, type Skill, type SkillSlot } from "@/lib/loadout";

const pad2 = (n: number) => String(n).padStart(2, "0");

type InspectProps = {
  skill: Skill;
  slot: SkillSlot;
  missions: LoadoutData["missions"];
  compact?: boolean;
  /** First link in the panel (Enter in the chip grid jumps here). */
  firstLinkRef?: Ref<HTMLAnchorElement>;
  onEscape?: () => void;
};

const rowClass =
  "group/use relative flex min-h-11 items-center gap-3 px-3 focus-visible:outline-none";

function UseRow({ href, index, label, tag, trailing, linkRef }: { href: string; index?: string; label: string; tag?: string; trailing?: ReactNode; linkRef?: Ref<HTMLAnchorElement> }) {
  const { link } = useGo();
  return (
    <li>
      <Link href={href} onClick={link(href)} ref={linkRef} className={rowClass}>
        <span
          aria-hidden="true"
          className="absolute inset-0 origin-left scale-x-0 border-l-[3px] border-accent bg-accent-dim transition-transform duration-[120ms] ease-out group-hover/use:scale-x-100 group-focus-visible/use:scale-x-100"
        />
        {index ? <span className="relative w-[2ch] shrink-0 font-mono text-[11px] text-text-2">{index}</span> : null}
        <span className="relative min-w-0 truncate font-display text-lg leading-tight font-bold tracking-[0.06em] text-text-0 uppercase md:text-[22px]">
          {label}
        </span>
        {tag ? <span className="relative shrink-0 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">via {tag}</span> : null}
        <span aria-hidden="true" className="relative mb-[3px] h-px min-w-4 flex-1 self-end border-b border-dotted border-line-strong" />
        {trailing ? <span className="relative shrink-0">{trailing}</span> : null}
        <span aria-hidden="true" className="relative font-display font-bold text-accent">
          ›
        </span>
        <span className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[180ms] group-hover/use:opacity-100 group-focus-visible/use:opacity-100">
          <Brackets active size={8} offset={0} />
        </span>
      </Link>
    </li>
  );
}

/** Which missions a skill appears in: a map, not a score (M4 brief §5.2). */
function CoverageStrip({ skill, missions, compact }: { skill: Skill; missions: LoadoutData["missions"]; compact: boolean }) {
  const used = new Set(skill.missions.map((m) => m.slug));
  const { link } = useGo();
  const size = compact ? "h-7 w-9" : "h-8 w-10";
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">Coverage</span>
      <ul className="flex gap-1.5" aria-label={`Missions using ${skill.name}`}>
        {missions.map((m, i) => {
          const on = used.has(m.slug);
          const cell = `cov-cell relative flex ${size} items-start justify-center border pt-1 font-mono text-[11px] tabular-nums`;
          return (
            <li key={m.slug} style={{ ["--d" as string]: `${i * 30}ms` }} className={on ? "cov-on" : undefined}>
              {on ? (
                <Link href={`/campaign/${m.slug}`} onClick={link(`/campaign/${m.slug}`)} tabIndex={-1} title={m.short} aria-label={`Mission ${pad2(m.pos)}: ${m.short}`} className={`${cell} border-data text-data hover:bg-data/10`}>
                  {pad2(m.pos)}
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-data" />
                </Link>
              ) : (
                <span className={`${cell} border-line text-text-2`} aria-label={`Mission ${pad2(m.pos)}: not used`}>
                  {pad2(m.pos)}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** INSPECT panel body: slot, name, plain "used in" line, coverage, linked rows. */
export function SkillInspect({ skill, slot, missions, compact = false, firstLinkRef, onEscape }: InspectProps) {
  const zero = evidenceCount(skill) === 0;
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && onEscape) {
      e.preventDefault();
      onEscape();
    }
  };

  return (
    <div key={skill.id} onKeyDown={onKeyDown} className="inspect-in flex h-full flex-col">
      <p className="sr-only" aria-live="polite">
        {skill.name}: {usedInLine(skill)}
      </p>
      {compact ? null : (
        <>
          <span className="font-mono text-xs tracking-[0.08em] text-text-2 uppercase">
            Slot {"// "}
            {slot.slot}
            {slot.label ? ` · ${slot.label}` : null}
          </span>
          <h2 className="mt-2 font-display text-[40px] leading-none font-bold tracking-[0.06em] break-words text-text-0 uppercase lg:text-5xl">{skill.name}</h2>
        </>
      )}
      <p className={`text-text-1 ${compact ? "text-[15px]" : "mt-3 text-[17px]"}`} aria-hidden="true">
        {usedInLine(skill)}
      </p>

      {zero ? (
        <div className="mt-6 space-y-3">
          <div className="hud-grid flex h-[120px] items-center justify-center border border-line bg-bg-0 font-mono text-xs tracking-[0.08em] text-text-2 uppercase">
            No linked mission on file
          </div>
          <CampaignLink />
        </div>
      ) : (
        <div className={compact ? "mt-4 space-y-5" : "mt-6 space-y-6"}>
          {missions.length > 0 ? <CoverageStrip skill={skill} missions={missions} compact={compact} /> : null}
          {skill.missions.length > 0 ? (
            <BriefSection flavour="Used in" plain="Projects" id={`${skill.id}-projects${compact ? "-m" : ""}`}>
              <ul className="-mx-3">
                {skill.missions.map((m, i) => (
                  <UseRow
                    key={m.slug}
                    href={`/campaign/${m.slug}`}
                    index={pad2(m.pos)}
                    label={m.short}
                    tag={m.via}
                    trailing={<StatusTag status={m.status} glyphOnly={compact} />}
                    linkRef={i === 0 ? firstLinkRef : undefined}
                  />
                ))}
              </ul>
            </BriefSection>
          ) : null}
          {skill.squads.length > 0 ? (
            <BriefSection flavour="Roles" plain="Experience" id={`${skill.id}-roles${compact ? "-m" : ""}`}>
              <ul className="-mx-3">
                {skill.squads.map((s, i) => (
                  <UseRow
                    key={s.id}
                    href={`/squads#${s.id}`}
                    label={s.label}
                    linkRef={i === 0 && skill.missions.length === 0 ? firstLinkRef : undefined}
                  />
                ))}
              </ul>
            </BriefSection>
          ) : null}
          {skill.certs.length > 0 ? (
            <BriefSection flavour="Training" plain="Certification" id={`${skill.id}-training${compact ? "-m" : ""}`}>
              <ul className="space-y-1">
                {skill.certs.map((c) => (
                  <li key={c} className="font-display text-lg font-semibold tracking-[0.04em] text-text-0 uppercase">
                    {c}
                  </li>
                ))}
              </ul>
            </BriefSection>
          ) : null}
        </div>
      )}

      {compact || zero ? null : (
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-6 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">
          <span className="hidden items-center gap-2 text-text-1 pointer-fine:flex">
            <KeyCap>Enter</KeyCap>
            Jump to {skill.missions.length > 0 ? "projects" : "roles"}
          </span>
          <span>Route {"// "}/loadout</span>
        </div>
      )}
    </div>
  );
}

function CampaignLink() {
  const { link } = useGo();
  return (
    <Link href="/campaign" onClick={link("/campaign")} className="inline-flex min-h-10 items-center font-mono text-xs tracking-[0.08em] text-text-1 uppercase hover:text-text-0">
      See all projects <span className="mx-1 text-accent">›</span> /campaign
    </Link>
  );
}
