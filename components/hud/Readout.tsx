export type ReadoutRow = {
  key: string;
  value: string;
  /** "data" renders the value in cyan with tabular figures (numbers, live data). */
  tone?: "text" | "data";
  /** Makes the value a link; external URLs open in a new tab. */
  href?: string;
};

/** Key/value rows with dot leaders: `LOCATION ...... HAMILTON, ON`. */
export function Readout({ rows, className = "" }: { rows: ReadoutRow[]; className?: string }) {
  if (rows.length === 0) return null;
  return (
    <dl className={`space-y-2 font-mono text-xs tracking-[0.08em] uppercase ${className}`}>
      {rows.map((row) => {
        const tone = row.tone === "data" ? "text-data tabular-nums" : "text-text-0";
        const external = row.href ? /^https?:/.test(row.href) : false;
        return (
          <div key={row.key} className="flex items-baseline gap-2">
            <dt className="shrink-0 text-text-2">{row.key}</dt>
            <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-line-strong" />
            <dd className={`min-w-0 truncate text-right ${tone}`}>
              {row.href ? (
                <a
                  href={row.href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="normal-case underline-offset-4 hover:underline focus-visible:underline"
                >
                  {row.value}
                  {external ? <span aria-hidden="true"> ↗</span> : null}
                  {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
                </a>
              ) : (
                row.value
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
