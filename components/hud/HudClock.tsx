"use client";

import { useEffect, useState } from "react";

type HudClockProps = {
  /** IANA zone, e.g. "America/Toronto". */
  timezone: string;
  /** City shown before the time; omitted in compact mode. */
  city?: string;
  compact?: boolean;
};

function format(timezone: string, now: Date): { time: string; zone: string; iso: string } | null {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: timezone,
      timeZoneName: "short",
    }).formatToParts(now);
    const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? "";
    return { time: `${get("hour")}:${get("minute")}`, zone: get("timeZoneName"), iso: now.toISOString() };
  } catch {
    return null;
  }
}

/**
 * Local time readout: `HAMILTON 03:12 EST`. Renders only on the client (the
 * server can't know the visitor's "now"); the server reserves the same width
 * with invisible digits so nothing shifts on hydration.
 */
export function HudClock({ timezone, city, compact = false }: HudClockProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let interval: number | undefined;
    const tick = () => setNow(new Date());
    tick();
    const toNextMinute = 60_000 - (Date.now() % 60_000);
    const timeout = window.setTimeout(() => {
      tick();
      interval = window.setInterval(tick, 60_000);
    }, toNextMinute);
    return () => {
      window.clearTimeout(timeout);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, []);

  const value = now ? format(timezone, now) : null;
  if (now && !value) return null; // bad timezone in content: hide rather than show junk

  return (
    <span className="font-mono text-[11px] tracking-[0.08em] whitespace-nowrap text-text-2 uppercase">
      {city && !compact ? <span>{city} </span> : null}
      {value ? (
        <time dateTime={value.iso}>
          <span className="text-data tabular-nums">{value.time}</span> {value.zone}
        </time>
      ) : (
        <span aria-hidden="true" className="invisible">
          00:00 EST
        </span>
      )}
    </span>
  );
}
