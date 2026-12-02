import { Fragment } from "react";

type ArchitectureDiagramProps = {
  nodes: string[];
  figure: number;
  /** Run the cyan packet down the spine once on arrival (and again on hover). */
  packet?: boolean;
  className?: string;
};

const pad2 = (n: number) => String(n).padStart(2, "0");

/**
 * Briefing-size data-flow schematic: a spine with ports, numbered node boxes,
 * IN/OUT ends in cyan, and a single packet that runs IN → OUT. Real text (an
 * ordered list), so it reads to screen readers and survives zoom.
 */
export function ArchitectureDiagram({
  nodes,
  figure,
  packet = true,
  className = "",
}: ArchitectureDiagramProps) {
  if (nodes.length === 0) return null;
  const last = nodes.length - 1;
  return (
    <figure
      className={`arch chamfer-10 relative border border-line bg-bg-0 hud-grid px-6 pt-10 pb-6 ${className}`}
    >
      <figcaption className="absolute top-3 right-4 left-4 flex justify-between font-mono text-[11px] tracking-[0.08em] uppercase">
        <span className="text-text-2">
          FIG.{pad2(figure)} {"// "}Architecture
        </span>
        <span className="text-data tabular-nums">
          {pad2(nodes.length)} nodes
        </span>
      </figcaption>
      <div className="relative">
        {nodes.length > 1 ? (
          <span
            aria-hidden="true"
            className="absolute top-[22px] bottom-[22px] left-[19px] w-[2px] bg-line-strong"
          >
            {packet ? (
              <span className="arch-packet absolute -left-[2px] h-1.5 w-1.5 bg-data shadow-[0_0_8px_var(--data)]" />
            ) : null}
          </span>
        ) : null}
        <ol aria-label="Architecture, in data-flow order" className="relative">
          {nodes.map((node, i) => {
            const end = i === 0 || i === last;
            return (
              <Fragment key={`${node}-${i}`}>
                {i > 0 ? (
                  <li
                    aria-hidden="true"
                    className="flex h-5 w-10 items-center justify-center font-mono text-[10px] leading-none text-data"
                  >
                    ▼
                  </li>
                ) : null}
                <li className="flex min-h-11 items-center">
                  <span
                    aria-hidden="true"
                    className="flex w-10 shrink-0 items-center justify-center"
                  >
                    <span
                      className={`h-2.5 w-2.5 ${end ? "bg-data" : "border border-line-strong bg-bg-0"}`}
                    />
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px w-4 shrink-0 bg-line-strong"
                  />
                  {/* Two-layer border (as in Frame) so the chamfered corners get a border too. */}
                  <span
                    className={`chamfer-sm flex min-w-0 flex-1 p-px ${end ? "bg-data" : "bg-line-strong"}`}
                  >
                    <span className="chamfer-sm flex min-w-0 flex-1 items-baseline gap-3 bg-bg-1 px-3.5 py-2.5">
                      <span
                        aria-hidden="true"
                        className="font-mono text-[11px] text-text-2"
                      >
                        N{pad2(i + 1)}
                      </span>
                      <span className="min-w-0 flex-1 font-mono text-[13px] font-medium tracking-[0.06em] text-text-0 uppercase">
                        {node}
                      </span>
                      {i === 0 && nodes.length > 1 ? (
                        <span className="font-mono text-[11px] tracking-[0.08em] text-data uppercase">
                          In
                        </span>
                      ) : null}
                      {i === last && nodes.length > 1 ? (
                        <span className="font-mono text-[11px] tracking-[0.08em] text-data uppercase">
                          Out
                        </span>
                      ) : null}
                    </span>
                  </span>
                </li>
              </Fragment>
            );
          })}
        </ol>
      </div>
    </figure>
  );
}
