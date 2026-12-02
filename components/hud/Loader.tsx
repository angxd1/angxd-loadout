type LoaderProps = {
  lines: string[];
  /** Spoken name for screen readers: "Loading {name}'s portfolio". */
  subject: string;
  segments?: number;
  /** When the first line and the bar start, in ms. */
  startMs?: number;
  /** How long the bar takes to fill, in ms. */
  fillMs?: number;
  /** Final line, hard-cut in when the bar is full (e.g. CONNECTED). */
  doneLine?: string;
};

/**
 * Boot log + segmented progress bar (DESIGN.md §5/§7). Pure CSS timeline, so it
 * runs before hydration and with JS disabled. Lines are spread evenly across
 * the first two-thirds of the fill.
 */
export function Loader({ lines, subject, segments = 20, startMs = 200, fillMs = 1200, doneLine }: LoaderProps) {
  const spread = (fillMs * 2) / 3;
  const gap = lines.length > 1 ? spread / (lines.length - 1) : 0;
  const segStep = fillMs / segments;
  const doneAt = startMs + fillMs;

  return (
    <div role="progressbar" aria-valuetext="Loading" aria-label={`Loading ${subject}'s portfolio`}>
      <ol aria-hidden="true" className="space-y-2 font-mono text-xs tracking-[0.08em] text-text-1 uppercase sm:text-[13px]">
        {lines.map((line, i) => (
          <li key={line} className="loader-line flex gap-[1ch]" style={{ animationDelay: `${startMs + i * gap}ms` }}>
            <span className="text-line-strong">{">"}</span>
            <span>{line}</span>
          </li>
        ))}
        {doneLine ? (
          <li className="loader-done flex gap-[1ch] text-ok" style={{ animationDelay: `${doneAt}ms` }}>
            <span className="text-line-strong">{">"}</span>
            <span>{doneLine}</span>
          </li>
        ) : null}
      </ol>
      <div aria-hidden="true" className="mt-6 flex items-center gap-4">
        <span className="flex gap-1 pt-[3px]">
          {Array.from({ length: segments }, (_, i) => (
            <span key={i} className="relative">
              {i > 0 && i % 5 === 0 ? <span className="absolute -top-[3px] -left-[3px] h-[11px] w-px bg-line-strong" /> : null}
              <span className="loader-seg block h-2 w-[13px] bg-line sm:w-5" style={{ animationDelay: `${startMs + (i + 1) * segStep}ms` }} />
            </span>
          ))}
        </span>
        <span
          className="loader-pct font-mono text-[13px] font-medium text-data tabular-nums"
          style={{ animationDuration: `${fillMs}ms`, animationDelay: `${startMs}ms` }}
        />
      </div>
    </div>
  );
}
