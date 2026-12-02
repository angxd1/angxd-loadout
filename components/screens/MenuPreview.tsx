"use client";

import { m } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import { Frame } from "@/components/hud/Frame";
import { KeyCap } from "@/components/hud/KeyCap";
import { Readout } from "@/components/hud/Readout";
import { StatBar } from "@/components/hud/StatBar";
import { usePointerKind, useReducedMotion } from "@/lib/input/usePointerKind";
import type { MenuEntry } from "@/lib/menu";
import { PreviewVisual } from "./previews/PreviewVisual";

type BodyProps = {
  entry: MenuEntry;
  onCta: () => void;
  compact?: boolean;
};

/** Title, description, readout, bar and CTA for one menu entry. */
export function PreviewBody({ entry, onCta, compact = false }: BodyProps) {
  const reduced = useReducedMotion();
  const rows = compact ? entry.readout.slice(0, 2) : entry.readout;
  return (
    <div className="flex h-full flex-col">
      <div className={compact ? "h-40" : "h-[180px] lg:h-60"}>
        <PreviewVisual visual={entry.visual} />
      </div>
      {compact ? null : (
        <h2 className="mt-6 flex items-baseline gap-3">
          <span className="font-display text-[32px] leading-none font-bold tracking-[0.06em] text-text-0 uppercase lg:text-[40px]">{entry.label}</span>
          <span className="font-mono text-xs tracking-[0.08em] text-text-2 uppercase">
            {"// "}
            {entry.plain}
          </span>
        </h2>
      )}
      <p className={`text-text-1 ${compact ? "mt-4 text-[15px] leading-relaxed" : "mt-2 text-[15px] leading-relaxed lg:text-[17px]"}`}>
        {entry.description}
      </p>
      {rows.length > 0 || entry.bar ? (
        <div className="mt-5 space-y-3">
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
          {entry.bar && !compact ? <StatBar {...entry.bar} delayMs={200} /> : null}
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
            {entry.cta}
            {compact ? " ›" : null}
            {compact ? null : (
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-[120ms] group-hover/cta:scale-x-100 group-focus-visible/cta:scale-x-100"
              />
            )}
          </span>
        </button>
        {compact ? null : <span className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">{entry.routeLine}</span>}
      </div>
    </div>
  );
}

/**
 * Desktop preview panel (DESIGN.md §5): framed, fixed size, swaps content in
 * 160ms. Pointer coordinate readout + ≤8px parallax on fine pointers.
 */
export function MenuPreview({ entry, onCta }: { entry: MenuEntry; onCta: () => void }) {
  const pointer = usePointerKind();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
  const interactive = pointer === "fine" && !reduced;

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (!interactive || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setCoords({ x, y });
    ref.current.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
      el.style.transform = `translate(${(0.5 - x) * 16}px, ${(0.5 - y) * 16}px)`;
    });
  };

  const onLeave = () => {
    setCoords(null);
    ref.current?.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
      el.style.transform = "";
    });
  };

  const fmt = (n: number) => n.toFixed(2).replace(/^0/, "");
  const coordText = coords ? `X${fmt(coords.x)} Y${fmt(coords.y)}` : "X.-- Y.--";

  return (
    <section ref={ref} aria-label={`Preview: ${entry.label}`} onPointerMove={onMove} onPointerLeave={onLeave} className="h-full" data-menu-preview>
      <Frame
        label={`Preview // ${entry.index ? `${entry.index} ` : ""}${entry.label}`}
        labelRight={interactive ? <span aria-hidden="true" className="tabular-nums">{coordText}</span> : undefined}
        className="h-full"
        innerClassName="lg:!p-8"
      >
        <m.div
          key={entry.id}
          className="h-full"
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <PreviewBody entry={entry} onCta={onCta} />
        </m.div>
      </Frame>
    </section>
  );
}
