import type { ElementType, ReactNode } from "react";

type FrameProps = {
  children: ReactNode;
  /** Mono label sitting on the frame's top edge, e.g. "// PROOF". */
  label?: string;
  /** Show the 8px L-shaped corner marks (top-right + bottom-left). */
  brackets?: boolean;
  /** Node sitting on the top edge at the right, e.g. a coordinate readout. */
  labelRight?: ReactNode;
  /** Corner clip size in px. */
  chamfer?: 10 | 12 | 14;
  /** Highlighted: stronger border, amber brackets. */
  active?: boolean;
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
  labelRight,
  chamfer = 12,
  active = false,
  brackets = true,
  tone = "bg-1",
  as: Tag = "div",
  className = "",
  innerClassName = "",
}: FrameProps) {
  const clip = chamfer === 12 ? "chamfer" : `chamfer-${chamfer}`;
  const bracketColor = active ? "border-accent" : "border-line-strong group-focus-within/frame:border-accent";
  return (
    <Tag className={`group/frame relative flex flex-col ${className}`}>
      <div className={`${clip} flex flex-1 flex-col ${active ? "bg-line-strong" : "bg-line"} p-px`}>
        <div
          className={`${clip} flex-1 ${tone === "bg-1" ? "bg-bg-1" : "bg-bg-0"} p-4 sm:p-6 ${innerClassName}`}
        >
          {children}
        </div>
      </div>
      {label ? (
        <span className="absolute -top-2 left-4 bg-bg-0 px-2 font-mono text-[11px] leading-4 tracking-[0.08em] text-text-2 uppercase sm:left-6">
          {label}
        </span>
      ) : null}
      {labelRight ? (
        <span className="absolute -top-2 right-4 bg-bg-0 px-2 font-mono text-[11px] leading-4 tracking-[0.08em] text-text-2 uppercase sm:right-6">
          {labelRight}
        </span>
      ) : null}
      {brackets ? (
        <span aria-hidden="true">
          <span className={`absolute -top-px -right-px h-2 w-2 border-t border-r ${bracketColor} transition-colors duration-[120ms]`} />
          <span className={`absolute -bottom-px -left-px h-2 w-2 border-b border-l ${bracketColor} transition-colors duration-[120ms]`} />
        </span>
      ) : null}
    </Tag>
  );
}
