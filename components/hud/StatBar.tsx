type StatBarProps = {
  label: string;
  value: number;
  max: number;
  segments?: number;
  /** Text shown after the bar, e.g. "4 / 6". Defaults to "value / max". */
  display?: string;
  /** Start delay for staggering stacked bars (40ms apart). */
  delayMs?: number;
};

/**
 * Segmented bar that fills left→right over 500ms (DESIGN.md §5).
 * A taller tick marks every 5th segment boundary, like a gauge.
 * Reduced motion: the global rule collapses the animation, so it renders filled.
 */
export function StatBar({ label, value, max, segments = 20, display, delayMs = 0 }: StatBarProps) {
  if (max <= 0) return null;
  const filledCount = Math.round((Math.min(Math.max(value, 0), max) / max) * segments);
  const text = display ?? `${value} / ${max}`;
  const step = 500 / segments;

  return (
    <div role="img" aria-label={`${label}: ${text}`} className="flex items-center gap-3 font-mono text-[11px] tracking-[0.08em] uppercase">
      <span aria-hidden="true" className="w-[12ch] shrink-0 text-text-2">
        {label}
      </span>
      <span aria-hidden="true" className="relative flex gap-[3px] pt-[3px]">
        {Array.from({ length: segments }, (_, i) => (
          <span key={i} className="relative">
            {i > 0 && i % 5 === 0 ? <span className="absolute -top-[3px] -left-[2px] h-[11px] w-px bg-line-strong" /> : null}
            <span
              className={`block h-2 w-2 sm:w-3 ${i < filledCount ? "stat-seg-on" : "bg-line"}`}
              style={i < filledCount ? { animationDelay: `${delayMs + i * step}ms` } : undefined}
            />
          </span>
        ))}
      </span>
      <span aria-hidden="true" className="text-[13px] font-medium text-data tabular-nums">
        {text}
      </span>
    </div>
  );
}
