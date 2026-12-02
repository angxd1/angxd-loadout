import type { ElementType, ReactNode } from "react";

type FrameProps = {
  children: ReactNode;
  /** Mono label sitting on the frame's top edge, e.g. "// PROOF". */
  label?: string;
  /** Show the 8px L-shaped corner marks (top-right + bottom-left). */
  brackets?: boolean;
  /** Panel fill. */
  tone?: "bg-1" | "bg-0";
  as?: ElementType;
  className?: string;
  innerClassName?: string;
};

/**
 * Panel with a 1px border and clipped (chamfered) TL/BR corners.
 * The border is drawn by an outer clipped layer in --line and an inner
 * clipped layer inset by 1px, so the diagonal edges get a border too.
 */
export function Frame({
  children,
  label,
  brackets = true,
  tone = "bg-1",
  as: Tag = "div",
  className = "",
  innerClassName = "",
}: FrameProps) {
  return (
    <Tag className={`group/frame relative ${className}`}>
      <div className="chamfer h-full bg-line p-px">
        <div
          className={`chamfer h-full ${tone === "bg-1" ? "bg-bg-1" : "bg-bg-0"} p-4 sm:p-6 ${innerClassName}`}
        >
          {children}
        </div>
      </div>
      {label ? (
        <span className="absolute -top-2 left-4 bg-bg-0 px-2 font-mono text-[11px] leading-4 tracking-[0.08em] text-text-2 uppercase sm:left-6">
          {label}
        </span>
      ) : null}
      {brackets ? (
        <span aria-hidden="true">
          <span className="absolute -top-px -right-px h-2 w-2 border-t border-r border-line-strong transition-colors duration-[120ms] group-focus-within/frame:border-accent" />
          <span className="absolute -bottom-px -left-px h-2 w-2 border-b border-l border-line-strong transition-colors duration-[120ms] group-focus-within/frame:border-accent" />
        </span>
      ) : null}
    </Tag>
  );
}
