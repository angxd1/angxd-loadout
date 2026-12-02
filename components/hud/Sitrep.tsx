import type { ReactNode } from "react";

export type SitrepCell = { key: string; value: ReactNode; tone?: "text" | "data" };

/** Horizontal key-fact strip (briefing header): STATUS · EVENT · OUTCOME · SQUAD · STACK. */
export function Sitrep({ cells, className = "" }: { cells: SitrepCell[]; className?: string }) {
  if (cells.length === 0) return null;
  return (
    <dl className={`grid grid-cols-2 border-y border-line md:flex md:min-h-[72px] md:items-stretch ${className}`}>
      {cells.map((c, i) => (
        <div
          key={c.key}
          className={`flex flex-col justify-start gap-2 border-line md:justify-center py-3 md:border-b-0 md:px-6 md:py-0 md:first:pl-0 ${
            i < cells.length - 1 ? "md:border-r" : ""
          } ${i % 2 === 0 ? "pr-3" : "pl-3"} ${cells.length % 2 === 1 && i === cells.length - 1 ? "col-span-2 pl-0" : ""} ${
            i < cells.length - (cells.length % 2 === 0 ? 2 : 1) ? "border-b" : ""
          }`}
        >
          <dt className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">{c.key}</dt>
          <dd
            className={`font-mono text-[13px] font-medium tracking-[0.06em] uppercase ${c.tone === "data" ? "text-data tabular-nums" : "text-text-0"}`}
          >
            {c.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
