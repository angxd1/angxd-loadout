type ReadoutRow = { key: string; value: string };

/** Key/value rows with dot leaders: `LOCATION ...... HAMILTON, ON`. */
export function Readout({ rows, className = "" }: { rows: ReadoutRow[]; className?: string }) {
  if (rows.length === 0) return null;
  return (
    <dl className={`space-y-2 font-mono text-xs tracking-[0.08em] uppercase ${className}`}>
      {rows.map((row) => (
        <div key={row.key} className="flex items-baseline gap-2">
          <dt className="shrink-0 text-text-2">{row.key}</dt>
          <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-line-strong" />
          <dd className="text-right text-text-0">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
