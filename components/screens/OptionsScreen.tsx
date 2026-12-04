"use client";

import { useCallback, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { BriefSection } from "@/components/hud/BriefSection";
import { Brackets } from "@/components/hud/Brackets";
import { Frame } from "@/components/hud/Frame";
import { InputCaps } from "@/components/hud/InputCap";
import { useInputMode } from "@/lib/input/inputMode";
import { ScreenHeader } from "@/components/hud/ScreenHeader";
import { Segmented } from "@/components/hud/Segmented";
import { useSound } from "@/lib/audio/AudioProvider";
import { CUES } from "@/lib/audio/engine";
import { useMenuNav } from "@/lib/input/useMenuNav";
import { useGo } from "@/lib/input/useScreenNav";
import { ambientOn, motionChoiceReduced, setAmbient, setMotionReduced, subscribeSettings, systemReducedMotion } from "@/lib/settings";
import { STORAGE_KEYS, safeRemove } from "@/lib/storage";
import { requestBootReplay } from "./BootOverlay";

/** OPTIONS key reference; the pad adds PREV / NEXT CONTROL (M6 brief §3.1.5). */
const CONTROL_ROWS: { keys: string[]; label: string }[] = [
  { keys: ["↑", "↓"], label: "Navigate" },
  { keys: ["Enter"], label: "Select" },
  { keys: ["←", "→"], label: "Change setting" },
  { keys: ["Esc"], label: "Back" },
  { keys: ["Tab"], label: "Prev / next control" },
];

type RowId = "sound" | "ambient" | "motion" | "boot" | "recruiter";

const ROWS: { id: RowId; label: string; detail: string }[] = [
  { id: "sound", label: "Sound", detail: "Menu clicks and confirms, synthesized in your browser. No recorded audio." },
  { id: "ambient", label: "Ambient", detail: "A low background drone. Off by default." },
  {
    id: "motion",
    label: "Motion",
    detail: "Turns off transitions, the boot sequence and the status ticker. Follows your system setting unless you choose Reduced.",
  },
  { id: "boot", label: "Boot sequence", detail: "Plays the start-up sequence again, then returns to the title screen." },
  { id: "recruiter", label: "Recruiter mode", detail: "The same content on one plain page. No sound, no animation." },
];

const pad2 = (n: number) => String(n).padStart(2, "0");
const ON_OFF = [
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
] as const;
const MOTION = [
  { value: "system", label: "System" },
  { value: "reduce", label: "Reduced" },
] as const;

function useSettings() {
  const ambient = useSyncExternalStore(subscribeSettings, ambientOn, () => false);
  const motionChoice = useSyncExternalStore(subscribeSettings, motionChoiceReduced, () => false);
  const systemReduce = useSyncExternalStore(subscribeSettings, systemReducedMotion, () => false);
  return { ambient, motionChoice, systemReduce };
}

function TestCues({ enabled, play }: { enabled: boolean; play: (cue: (typeof CUES)[number]) => void }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Test cues">
      {CUES.map((cue) => (
        <li key={cue}>
          <button
            type="button"
            disabled={!enabled}
            onClick={() => play(cue)}
            className="group/cue h-10 border border-line-strong px-3 font-mono text-xs tracking-[0.08em] text-text-1 uppercase transition-colors duration-[120ms] hover:bg-bg-2 hover:text-text-0 focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span aria-hidden="true" className="text-text-2 group-hover/cue:text-accent group-focus-visible/cue:text-accent">
              ▸{" "}
            </span>
            {cue}
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * OPTIONS (M4 brief §3.6): five rows (sound, ambient, motion, boot replay,
 * recruiter mode), list + detail. ↑↓ pick a row, ←→ change it, Enter/Space
 * toggle or activate, Esc back. Saved on this device.
 */
export function OptionsScreen({ name }: { name: string }) {
  const { supported, enabled, setEnabled, play } = useSound();
  const { ambient, motionChoice, systemReduce } = useSettings();
  const pad = useInputMode() === "pad";
  const { go } = useGo();

  const replayBoot = useCallback(() => {
    play("confirm");
    safeRemove(STORAGE_KEYS.booted);
    requestBootReplay();
    go("/");
  }, [go, play]);

  /** Change a toggle row: dir +1/-1 picks the next/previous value, 0 flips it. */
  const change = (id: RowId, dir: -1 | 0 | 1) => {
    if (id === "sound" && supported) {
      const next = dir === 0 ? !enabled : dir < 0;
      if (next !== enabled) setEnabled(next);
    } else if (id === "ambient" && enabled) {
      const next = dir === 0 ? !ambient : dir < 0;
      if (next !== ambient) {
        play("tick");
        setAmbient(next);
      }
    } else if (id === "motion" && !systemReduce) {
      const next = dir === 0 ? !motionChoice : dir > 0;
      if (next !== motionChoice) {
        play("tick");
        setMotionReduced(next);
      }
    } else if (id === "boot" && dir === 0) {
      replayBoot();
    } else if (id === "recruiter" && dir === 0) {
      go("/recruiter");
    }
  };

  const nav = useMenuNav({
    count: ROWS.length,
    onMove: () => play("tick"),
    onSelect: (i) => {
      const row = ROWS[i];
      if (row) change(row.id, 0);
    },
    onBack: () => go("/menu", "back"),
  });

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const row = ROWS[nav.active];
    if (row && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const left = e.key === "ArrowLeft" || e.key === "a" || e.key === "A";
      const right = e.key === "ArrowRight" || e.key === "d" || e.key === "D";
      if (left || right) {
        e.preventDefault();
        change(row.id, left ? -1 : 1);
        return;
      }
    }
    nav.onKeyDown(e);
  };

  const control = (id: RowId): ReactNode => {
    switch (id) {
      case "sound":
        return supported ? (
          <Segmented label="Sound" options={ON_OFF} value={enabled ? "on" : "off"} onChange={(v) => setEnabled(v === "on")} tabIndex={-1} />
        ) : (
          <span className="font-mono text-xs tracking-[0.08em] text-text-2 uppercase">Unavailable</span>
        );
      case "ambient":
        return enabled ? (
          <Segmented
            label="Ambient"
            options={ON_OFF}
            value={ambient ? "on" : "off"}
            onChange={(v) => {
              play("tick");
              setAmbient(v === "on");
            }}
            tabIndex={-1}
          />
        ) : (
          <span className="font-mono text-xs tracking-[0.08em] text-text-2 uppercase">Needs sound</span>
        );
      case "motion":
        return systemReduce ? (
          <span className="font-mono text-xs tracking-[0.08em] text-text-2 uppercase">Reduced · System</span>
        ) : (
          <Segmented
            label="Motion"
            options={MOTION}
            value={motionChoice ? "reduce" : "system"}
            onChange={(v) => {
              play("tick");
              setMotionReduced(v === "reduce");
            }}
            tabIndex={-1}
          />
        );
      case "boot":
        return <span className="font-mono text-xs font-medium tracking-[0.08em] text-text-0 uppercase">Replay ›</span>;
      case "recruiter":
        return <span className="font-mono text-xs font-medium tracking-[0.08em] text-text-0 uppercase">Open ›</span>;
    }
  };

  const valueText = (id: RowId): string => {
    switch (id) {
      case "sound":
        return supported ? (enabled ? "On" : "Off") : "Unavailable";
      case "ambient":
        return enabled ? (ambient ? "On" : "Off") : "Needs sound";
      case "motion":
        return systemReduce ? "Reduced by your system" : motionChoice ? "Reduced" : "System";
      case "boot":
        return "Press Enter to replay";
      case "recruiter":
        return "Press Enter to open";
    }
  };

  const active = ROWS[nav.active] ?? ROWS[0]!;

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 md:pt-12 lg:px-8">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <ScreenHeader title="Options" plain="Settings" owner={name} intro="Sound, motion and boot. Saved on this device." />
          <ul onKeyDown={onKeyDown} aria-label="Settings" className="relative mt-6 border-l-2 border-line md:mt-8">
            {ROWS.map((row, i) => {
              const isActive = i === nav.active;
              const dim = (row.id === "ambient" && !enabled) || (row.id === "motion" && systemReduce);
              return (
                <li key={row.id} className="brief-in" style={{ ["--d" as string]: `${80 + i * 40}ms` }}>
                  <span id={`opt-desc-${row.id}`} className="sr-only">
                    {row.detail} {row.id === "boot" || row.id === "recruiter" ? "" : "Use left and right arrows to change."}
                  </span>
                  <div
                    ref={nav.register(i)}
                    role="group"
                    tabIndex={isActive ? 0 : -1}
                    aria-label={`${row.label}: ${valueText(row.id)}`}
                    aria-describedby={`opt-desc-${row.id}`}
                    onFocus={() => nav.move(i, false)}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse") return;
                      nav.move(i, false);
                      e.currentTarget.focus({ preventScroll: true });
                    }}
                    onClick={() => {
                      nav.move(i, false);
                      if (row.id === "boot" || row.id === "recruiter") change(row.id, 0);
                    }}
                    className={`relative flex min-h-16 cursor-default flex-wrap items-center gap-x-3 gap-y-2 py-3 pr-2 pl-6 focus-visible:outline-none md:min-h-14 md:py-2 ${
                      row.id === "boot" || row.id === "recruiter" ? "cursor-pointer" : ""
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 origin-left border-l-[3px] border-accent bg-accent-dim"
                      style={{ transform: isActive ? "scaleX(1)" : "scaleX(0)", transition: "transform 120ms var(--ease-out)" }}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute top-7 -left-[2px] h-[2px] md:top-1/2 md:-translate-y-1/2 ${isActive ? "w-3.5 bg-accent" : "w-1.5 bg-line-strong"}`}
                    />
                    <span aria-hidden="true" className={`relative w-[2ch] shrink-0 font-mono text-[11px] ${isActive ? "text-accent" : "text-text-2"}`}>
                      {pad2(i + 1)}
                    </span>
                    <span
                      className={`relative min-w-0 font-display text-[22px] leading-none font-bold tracking-[0.06em] uppercase md:text-[26px] lg:text-[28px] ${
                        isActive ? "text-text-0" : dim ? "text-text-2" : "text-text-1"
                      }`}
                    >
                      {row.label}
                    </span>
                    <span aria-hidden="true" className="relative mb-[3px] hidden h-px min-w-4 flex-1 self-end border-b border-dotted border-line sm:block" />
                    <span className="relative ml-auto shrink-0">{control(row.id)}</span>
                    <p className="relative w-full pl-[calc(2ch+12px)] text-sm leading-snug text-text-2 md:hidden">{row.detail}</p>
                    {row.id === "sound" && supported ? (
                      <div className="relative w-full pt-1 pl-[calc(2ch+12px)] md:hidden">
                        <TestCues enabled={enabled} play={play} />
                      </div>
                    ) : null}
                    <Brackets active={isActive} size={10} offset={2} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="hidden md:col-span-7 md:block">
          <div className="brief-in" style={{ ["--d" as string]: "120ms" }}>
            <Frame label={`Detail // ${pad2(nav.active + 1)} ${active.label}`} innerClassName="sm:!p-8" className="min-h-[420px]">
              <div key={active.id} className="inspect-in">
                <h2 className="font-display text-[40px] leading-none font-bold tracking-[0.06em] text-text-0 uppercase">{active.label}</h2>
                <p className="mt-3 max-w-[560px] text-[17px] leading-relaxed text-text-1">{active.detail}</p>
                {active.id === "motion" && systemReduce ? (
                  <p className="mt-3 font-mono text-xs tracking-[0.08em] text-text-2 uppercase">Your system asks for reduced motion, so it stays on.</p>
                ) : null}
                {active.id === "sound" && supported ? (
                  <div className="mt-8">
                    <BriefSection flavour="Test cues" plain="Preview" id="test-cues">
                      <TestCues enabled={enabled} play={play} />
                    </BriefSection>
                  </div>
                ) : null}
              </div>
              <div className={`mt-10 ${pad ? "block" : "hidden pointer-fine:block"}`}>
                <BriefSection flavour="Controls" plain={pad ? "Controller" : "Keyboard"} id="controls">
                  <dl className="grid grid-cols-2 gap-3 font-mono text-[11px] tracking-[0.08em] text-text-1 uppercase">
                    {CONTROL_ROWS.filter((r) => pad || r.keys[0] !== "Tab").map((row) => (
                      <div key={row.label} className="flex items-center gap-2">
                        <dt className="flex gap-1">
                          <InputCaps keys={row.keys} />
                        </dt>
                        <dd>{row.label}</dd>
                      </div>
                    ))}
                  </dl>
                </BriefSection>
              </div>
            </Frame>
          </div>
        </div>
      </div>
    </main>
  );
}
