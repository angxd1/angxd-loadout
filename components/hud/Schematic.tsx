import { Fragment } from "react";
import { ChipList } from "./Chip";

type SchematicProps = {
  /** Filled architecture nodes, in data-flow order. */
  nodes: string[];
  /** Used when there are no nodes: chips centred in the grid. */
  stack: string[];
  figure: number;
  orientation?: "vertical" | "wrap";
  className?: string;
};

/**
 * HUD-style data-flow diagram built from HTML boxes (no images, no layout shift).
 * Stands in for project media until real screenshots exist.
 */
export function Schematic({ nodes, stack, figure, orientation = "wrap", className = "" }: SchematicProps) {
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
          <ol
            aria-hidden="true"
            className={
              vertical
                ? "flex flex-col items-center gap-1"
                : "flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2"
            }
          >
            {nodes.map((node, i) => {
              const edge = i === 0 || i === nodes.length - 1;
              return (
                <Fragment key={`${node}-${i}`}>
                  {i > 0 ? (
                    <li className="font-mono text-xs leading-none text-data">{vertical ? "↓" : "→"}</li>
                  ) : null}
                  <li
                    className={`border bg-bg-1 px-2 py-1.5 font-mono text-[11px] leading-tight tracking-[0.04em] text-text-0 uppercase ${
                      edge ? "border-data" : "border-line-strong"
                    }`}
                  >
                    {node}
                  </li>
                </Fragment>
              );
            })}
          </ol>
        </>
      ) : (
        <ChipList items={stack} label="Tech stack" />
      )}
    </figure>
  );
}
