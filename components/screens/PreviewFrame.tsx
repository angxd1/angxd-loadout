"use client";

import { m } from "motion/react";
import { createContext, useContext, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Frame } from "@/components/hud/Frame";
import { usePointerKind, useReducedMotion } from "@/lib/input/usePointerKind";

/**
 * False while the panel still shows the content it was server-rendered with.
 * The first paint must not start at opacity 0: that held the menu's LCP image
 * back until hydration. Entrances play only once the visitor swaps content.
 */
const SwapEntrance = createContext(false);

/** True once the visitor has swapped the preview (later images needn't preload). */
export function usePreviewSwapped(): boolean {
  return useContext(SwapEntrance);
}

/** Motion `initial` for a preview child: none on first paint or reduced motion. */
export function usePreviewEntrance<T>(from: T): T | false {
  const animate = useContext(SwapEntrance);
  const reduced = useReducedMotion();
  return animate && !reduced ? from : false;
}

type PreviewFrameProps = {
  /** Accessible name of the panel, e.g. "Preview: Campaign". */
  ariaLabel: string;
  /** Mono label on the frame edge, e.g. "Preview // 01 Campaign". */
  label: string;
  /** Changes when the content swaps (drives the 160ms fade/slide). */
  swapKey: string;
  children: ReactNode;
  /** Marker attribute so callers can find the panel (e.g. to focus its controls). */
  marker?: string;
};

/**
 * Fixed-size framed preview panel (DESIGN.md §5): content swaps in 160ms,
 * with a pointer coordinate readout and ≤8px parallax on fine pointers.
 */
export function PreviewFrame({ ariaLabel, label, swapKey, children, marker }: PreviewFrameProps) {
  const pointer = usePointerKind();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
  const interactive = pointer === "fine" && !reduced;
  const [firstKey] = useState(swapKey);
  const [swapped, setSwapped] = useState(false);
  if (!swapped && swapKey !== firstKey) setSwapped(true);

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
    <section
      ref={ref}
      aria-label={ariaLabel}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="h-full"
      {...(marker ? { [`data-${marker}`]: "" } : {})}
    >
      <Frame
        label={label}
        labelRight={interactive ? <span aria-hidden="true" className="tabular-nums">{coordText}</span> : undefined}
        className="h-full"
        innerClassName="lg:!p-8"
      >
        <m.div
          key={swapKey}
          className="h-full"
          initial={swapped && !reduced ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <SwapEntrance.Provider value={swapped}>{children}</SwapEntrance.Provider>
        </m.div>
      </Frame>
    </section>
  );
}
