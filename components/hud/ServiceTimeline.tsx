import type { SquadEntry } from "@/lib/squads";

type ServiceTimelineProps = {
  squads: SquadEntry[];
  /** Build-time now, in months since year 0. */
  now: number;
  /** Squad id whose lane lights cyan. */
  selected?: string;
  className?: string;
};

const pad2 = (n: number) => String(n).padStart(2, "0");

/**
 * FIG.01 // SERVICE TIMELINE (M4 brief §3.1): one lane per squad with parseable
 * dates, year + quarter ticks, a dashed NOW line. Active lanes run to now and
 * end in a ▸; the selected lane lights in data cyan. Needs ≥2 lanes.
 */
export function ServiceTimeline({ squads, now, selected, className = "" }: ServiceTimelineProps) {
  const lanes = squads.filter((s): s is SquadEntry & { lane: NonNullable<SquadEntry["lane"]> } => !!s.lane);
  if (lanes.length < 2) return null;

  const from = Math.floor(Math.min(...lanes.map((s) => s.lane.start)) / 12) * 12;
  const to = now + 1;
  const span = Math.max(1, to - from);
  const at = (month: number) => `${((month - from) / span) * 100}%`;
  const years = Array.from({ length: Math.floor((to - 1) / 12) - from / 12 + 1 }, (_, i) => from / 12 + i);
  const quarters = Array.from({ length: Math.ceil(span / 3) }, (_, i) => from + i * 3).filter((m) => m % 12 !== 0 && m < to);

  return (
    <figure className={`chamfer-10 bg-line p-px ${className}`} aria-label={`Service timeline: ${lanes.length} roles`}>
      <div className="chamfer-10 hud-grid bg-bg-0 px-4 py-4 md:px-6">
        <figcaption className="flex justify-between font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">
          <span>Fig.01 {"// "}Service timeline</span>
          <span>
            <span className="text-data tabular-nums">{pad2(lanes.length)}</span> lanes
          </span>
        </figcaption>

        <div aria-hidden="true" className="mt-3 flex gap-3">
          <div className="w-[84px] shrink-0 pt-6 md:w-[104px]">
            {lanes.map((s) => (
              <span
                key={s.id}
                className={`block font-mono text-[10px] leading-6 font-medium tracking-normal whitespace-nowrap uppercase md:text-[11px] md:tracking-[0.08em] transition-colors duration-[120ms] ${
                  s.id === selected ? "text-text-0" : "text-text-2"
                }`}
              >
                {s.short}
              </span>
            ))}
          </div>
          <div className="relative mr-3 min-w-0 flex-1">
            {/* axis */}
            <div className="relative h-6">
              {years.map((y) => (
                <span key={y} className="absolute bottom-0" style={{ left: at(y * 12) }}>
                  <span className="absolute bottom-0 h-1.5 w-px bg-line-strong" />
                  <span className="absolute bottom-2 left-1 font-mono text-[11px] leading-none text-text-2 tabular-nums">{y}</span>
                </span>
              ))}
              {quarters.map((m) => (
                <span key={m} className="absolute bottom-0 h-[3px] w-px bg-line-strong" style={{ left: at(m) }} />
              ))}
              <span className="absolute right-0 bottom-2 translate-x-1/2 font-mono text-[11px] leading-none text-text-1">NOW</span>
            </div>
            {lanes.map((s, i) => {
              const on = s.id === selected;
              const end = s.lane.end !== undefined ? s.lane.end + 1 : to;
              return (
                <div key={s.id} className="relative h-6 border-t border-dotted border-line">
                  <span
                    className="lane-grow absolute top-1/2 flex h-2 -translate-y-1/2 items-center"
                    style={{
                      left: at(s.lane.start),
                      width: `max(6px, calc(${at(end)} - ${at(s.lane.start)}))`,
                      ["--d" as string]: `${120 + i * 40}ms`,
                    }}
                  >
                    <span className={`h-full flex-1 transition-colors duration-[120ms] ${on ? "bg-data" : "bg-line-strong"}`} />
                    {s.lane.end === undefined ? (
                      <span className="absolute -right-3 text-sm leading-none text-ok">▸</span>
                    ) : (
                      <span className={`h-3 w-0.5 ${on ? "bg-data" : "bg-text-2"}`} />
                    )}
                  </span>
                </div>
              );
            })}
            <span className="absolute top-6 right-0 bottom-0 border-r border-dashed border-line-strong" />
          </div>
        </div>
        <ul className="sr-only">
          {lanes.map((s) => (
            <li key={s.id}>
              {s.role}, {s.org}: {s.dates}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
