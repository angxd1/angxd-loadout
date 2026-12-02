import { Fragment } from "react";
import { ChipList } from "./Chip";

type SchematicProps = {
  /** Filled architecture nodes, in data-flow order. */
  nodes: string[];
  /** Used when there are no nodes: chips centred in the grid. */
  stack: string[];
  figure: number;
  orientation?: "vertical" | "wrap";
  /** Nodes per row in wrap mode (default 2, fits a ~280px card). */
  perRow?: number;
  className?: string;
};

/**
 * Split nodes into explicit rows so arrows never dangle at a line break:
 * vertical = one node per row; otherwise 2 per row (fits a ~280px card without overflow).
 */
function toRows(nodes: string[], vertical: boolean, wrapPerRow = 2) {
  const indexed = nodes.map((node, index) => ({ node, index }));
  const perRow = vertical ? 1 : wrapPerRow;
  const rows: (typeof indexed)[] = [];
  for (let i = 0; i < indexed.length; i += perRow) rows.push(indexed.slice(i, i + perRow));
  return rows;
}

/**
 * HUD-style data-flow diagram built from HTML boxes (no images, no layout shift).
 * Stands in for project media until real screenshots exist.
 */
export function Schematic({ nodes, stack, figure, orientation = "wrap", perRow = 2, className = "" }: SchematicProps) {
  if (nodes.length === 0 && stack.length === 0) return null;
  const vertical = orientation === "vertical";
  const fig = `FIG.${String(figure).padStart(2, "0")} // ${nodes.length > 0 ? "Data flow" : "Stack"}`;

  return (
    <figure
      className={`relative flex items-center justify-center overflow-hidden border border-line bg-bg-0 px-4 pt-10 pb-6 ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(to right, rgb(42 51 60 / 0.4) 1px, transparent 1px), linear-gradient(to bottom, rgb(42 51 60 / 0.4) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    >
      <figcaption className="absolute top-2 left-3 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">
        {fig}
      </figcaption>
      {nodes.length > 0 ? (
        <>
          <p className="sr-only">Architecture: {nodes.join(" → ")}.</p>
          <div aria-hidden="true" className="flex flex-col items-center gap-1">
            {toRows(nodes, vertical, perRow).map((row, r) => (
              <Fragment key={r}>
                {/* Flow continues from the end of the previous row, so the arrow sits under its last node. */}
                {r > 0 ? <span className={`font-mono text-xs leading-none text-data ${vertical ? "" : "self-end pr-6"}`}>↓</span> : null}
                <div className="flex items-center gap-1.5">
                  {row.map(({ node, index }, i) => (
                    <Fragment key={`${node}-${index}`}>
                      {i > 0 ? <span className="font-mono text-xs leading-none text-data">→</span> : null}
                      <span
                        className={`border bg-bg-1 px-2 py-1.5 text-center font-mono text-[11px] leading-tight tracking-[0.04em] text-text-0 uppercase ${
                          index === 0 || index === nodes.length - 1 ? "border-data" : "border-line-strong"
                        }`}
                      >
                        {node}
                      </span>
                    </Fragment>
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
        </>
      ) : (
        <ChipList items={stack} label="Tech stack" />
      )}
    </figure>
  );
}
