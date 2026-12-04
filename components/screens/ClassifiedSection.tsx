"use client";

import {
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react";
import { BriefSection } from "@/components/hud/BriefSection";
import { OldCodeEmblem } from "@/components/hud/OldCodeEmblem";
import { emblemUnlockedAt, forgetEmblem, subscribeEmblem } from "@/lib/egg";
import { usePointerKind, useReducedMotion } from "@/lib/input/usePointerKind";

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

function foundOn(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * BARRACKS › CLASSIFIED (M6 brief §3.3.4): renders nothing until the hidden
 * emblem is unlocked on this device, so a locked BARRACKS has no trace of it.
 * Kept apart from COMMENDATIONS and labelled as a site easter egg, not one of
 * the owner's achievements.
 */
export function ClassifiedSection({ name }: { name: string }) {
  const unlockedAt = useSyncExternalStore(
    subscribeEmblem,
    emblemUnlockedAt,
    () => null,
  );
  const pointer = usePointerKind();
  const reduced = useReducedMotion();
  const tiltRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("");
  const tilt = pointer === "fine" && !reduced;

  // Always mounted, so "Hidden emblem removed." is announced when it's set.
  const live = (
    <p role="status" className="sr-only">
      {status}
    </p>
  );
  if (!unlockedAt) return <>{live}</>;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!tilt || !el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--tilt-y", `${(x * 12).toFixed(1)}deg`);
    el.style.setProperty("--tilt-x", `${(-y * 12).toFixed(1)}deg`);
  };
  const onLeave = () => {
    tiltRef.current?.style.removeProperty("--tilt-x");
    tiltRef.current?.style.removeProperty("--tilt-y");
  };

  const forget = () => {
    forgetEmblem();
    setStatus("Hidden emblem removed.");
    document.getElementById("dossier-heading")?.setAttribute("tabindex", "-1");
    document.getElementById("dossier-heading")?.focus();
  };

  return (
    <>
      {live}
      <div className="border-t border-line pt-10">
        <BriefSection flavour="Classified" plain="Easter egg" id="classified">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div
              ref={tiltRef}
              onPointerMove={onMove}
              onPointerLeave={onLeave}
              className={`w-[72px] shrink-0 sm:w-24 ${tilt ? "emblem-tilt" : ""}`}
            >
              <OldCodeEmblem
                size={96}
                className="h-auto w-full"
                title="Hidden emblem: Old Code"
              />
            </div>
            <div className="min-w-0">
              <p className="font-display text-[28px] leading-none font-bold tracking-[0.06em] text-text-0 uppercase">
                Old Code
              </p>
              <p className="mt-2 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">
                Found <time dateTime={unlockedAt}>{foundOn(unlockedAt)}</time>
              </p>
              <p className="mt-3 max-w-[520px] text-[15px] leading-relaxed text-text-1">
                You found the hidden emblem. It&apos;s a site easter egg, not
                one of {name}&apos;s achievements.
              </p>
              <button
                type="button"
                onClick={forget}
                className="mt-4 inline-flex h-12 w-full items-center justify-center border border-line-strong px-4 font-mono text-xs font-medium tracking-[0.08em] text-text-1 uppercase transition-colors duration-[120ms] hover:bg-bg-2 hover:text-text-0 sm:h-10 sm:w-auto"
              >
                Forget emblem
              </button>
            </div>
          </div>
        </BriefSection>
      </div>
    </>
  );
}
