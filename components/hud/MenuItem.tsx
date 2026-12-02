"use client";

import type { MouseEvent, PointerEvent, ReactNode, Ref } from "react";
import { Brackets } from "./Brackets";

type MenuItemProps = {
  index?: string;
  label: string;
  /** Plain-English decoder tag, always visible: PROJECTS, SKILLS… */
  plain: string;
  href?: string;
  external?: boolean;
  active: boolean;
  variant?: "primary" | "secondary";
  descriptionId: string;
  /** Roving tabindex: only the active item is tabbable. */
  tabbable: boolean;
  itemRef?: Ref<HTMLAnchorElement & HTMLButtonElement>;
  onActivate: () => void;
  onSelect: (e: MouseEvent<HTMLElement>) => void;
  /** Accordion header mode (phone). */
  expanded?: boolean;
  controls?: string;
  /** Replaces the plain tag visually (e.g. a status glyph); `plain` stays as sr-only text. */
  tag?: ReactNode;
  /** "mission" = smaller label for long project names. */
  labelSize?: "menu" | "mission";
  /** Hide the › chevron slot below 768px (the bar + brackets carry the state). */
  hideChevronOnPhone?: boolean;
};

/**
 * Menu row (DESIGN.md §5): rail tick, index, chevron, label, dot leader and
 * plain tag. Active = amber-dim bar sliding in from the left (120ms), +8px
 * shift, chevron, four brackets (180ms) and an amber rail tick.
 */
export function MenuItem({
  index,
  label,
  plain,
  href,
  external = false,
  active,
  variant = "primary",
  descriptionId,
  tabbable,
  itemRef,
  onActivate,
  onSelect,
  expanded,
  controls,
  tag,
  labelSize = "menu",
  hideChevronOnPhone = false,
}: MenuItemProps) {
  const primary = variant === "primary";
  const body = (
    <>
      {/* selection bar */}
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left border-l-[3px] border-accent bg-accent-dim"
        style={{
          transform: active ? "scaleX(1)" : "scaleX(0)",
          transition: "transform 120ms var(--ease-out)",
        }}
      />
      {/* rail tick (primary rows only: the secondary row has no rail) */}
      <span
        hidden={!primary}
        aria-hidden="true"
        className={`absolute top-1/2 -left-[2px] h-[2px] -translate-y-1/2 ${active ? "w-3.5 bg-accent" : "w-1.5 bg-line-strong"}`}
        style={{ transition: "width 120ms var(--ease-out), background-color 120ms" }}
      />
      <span
        className="relative flex min-w-0 flex-1 items-baseline gap-3 pr-4 pl-6"
        style={{ transform: active ? "translateX(8px)" : "none", transition: "transform 120ms var(--ease-out)" }}
      >
        {index ? (
          <span aria-hidden="true" className={`w-[2ch] shrink-0 font-mono text-[11px] ${active ? "text-accent" : "text-text-2"}`}>
            {index}
          </span>
        ) : (
          <span aria-hidden="true" className="w-[2ch] shrink-0" />
        )}
        <span
          aria-hidden="true"
          className={`w-4 shrink-0 font-display font-bold text-accent ${hideChevronOnPhone ? "hidden md:inline" : ""}`}
          style={{ opacity: active ? 1 : 0, transition: active ? "opacity 120ms 80ms" : "opacity 80ms" }}
        >
          ›
        </span>
        <span
          className={`min-w-0 font-display font-bold tracking-[0.08em] text-balance uppercase ${
            !primary
              ? "text-[22px] font-semibold lg:text-[24px]"
              : labelSize === "mission"
                ? "text-[22px] leading-[0.95] tracking-[0.06em] md:text-[26px] md:leading-normal md:tracking-[0.08em] lg:text-[30px]"
                : "text-[26px] md:text-[28px] lg:text-[36px]"
          } ${active ? "text-text-0" : "text-text-1"}`}
        >
          {label}
        </span>
        <span
          aria-hidden="true"
          className={`mb-[3px] h-px min-w-4 flex-1 self-baseline border-b border-dotted ${labelSize === "mission" ? "max-md:invisible" : ""} ${active ? "border-line-strong" : "border-line"}`}
        />
        <span className={`shrink-0 font-mono text-xs font-medium tracking-[0.08em] uppercase ${active ? "text-text-1" : "text-text-2"}`}>
          <span className="sr-only">: </span>
          {tag ? (
            <>
              <span className="sr-only">{plain}</span>
              {tag}
            </>
          ) : (
            plain
          )}
          {external ? <span aria-hidden="true" className={expanded !== undefined ? "hidden" : undefined}> ↗</span> : null}
          {expanded !== undefined ? (
            <span aria-hidden="true" className="ml-2 inline-block w-3 text-text-2">
              {expanded ? "▾" : "▸"}
            </span>
          ) : null}
        </span>
      </span>
      <Brackets active={active} size={10} offset={2} />
    </>
  );

  // Focus is shown by the amber bar + brackets (DESIGN.md §12), so the generic outline is replaced, not dropped.
  const className = `relative flex w-full items-center text-left focus-visible:outline-none ${primary ? "h-14" : "h-12"}`;
  const common = {
    className,
    tabIndex: tabbable ? 0 : -1,
    "aria-describedby": descriptionId,
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return;
      onActivate();
      e.currentTarget.focus({ preventScroll: true });
    },
    onFocus: onActivate,
    onClick: onSelect,
  };

  if (href && expanded === undefined) {
    return (
      <a href={href} ref={itemRef} {...common} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
        {body}
      </a>
    );
  }
  return (
    <button type="button" ref={itemRef} {...common} aria-expanded={expanded} aria-controls={controls}>
      {body}
    </button>
  );
}
