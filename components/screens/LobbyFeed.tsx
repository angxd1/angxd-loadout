"use client";

import { useState } from "react";
import { Frame } from "@/components/hud/Frame";
import type { LobbyMessage } from "@/lib/live/schemas";
import type { LobbyStatus } from "@/lib/live/useLobby";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const pad2 = (n: number) => String(n).padStart(2, "0");

/** `04 DEC 16:05` in the visitor's local time, 24-hour. */
function stamp(iso: string): string {
  const d = new Date(iso);
  return `${pad2(d.getDate())} ${MONTHS[d.getMonth()]} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** `4 December 16:05` for screen readers. */
function spoken(iso: string): string {
  const d = new Date(iso);
  const month = d.toLocaleString("en-CA", { month: "long" });
  return `${d.getDate()} ${month} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function Row({ m, own, fresh }: { m: LobbyMessage; own: boolean; fresh: boolean }) {
  return (
    <li className={`border-line [&+&]:border-t ${fresh || own ? "lobby-row-in" : ""}`}>
      <div className={own ? "lobby-sent -ml-3 pl-3" : undefined}>
        <p className="sr-only">
          <bdi>{m.name}</bdi>, {spoken(m.createdAt)}: <bdi>{m.message}</bdi>
        </p>
        <div aria-hidden="true" className="py-3 md:grid md:grid-cols-[104px_176px_1fr] md:gap-4">
          <time dateTime={m.createdAt} className="hidden pt-0.5 font-mono text-[11px] tracking-[0.08em] text-text-2 md:block">
            {stamp(m.createdAt)}
          </time>
          <p className="font-mono text-[13px] font-medium [overflow-wrap:anywhere] text-text-0">
            <bdi>{m.name}</bdi>
            <span className="font-normal text-text-2 md:hidden">
              {" · "}
              <span className="text-[11px] tracking-[0.08em]">{stamp(m.createdAt)}</span>
            </span>
            {own ? <span className="ml-2 font-mono text-[11px] tracking-[0.08em] text-ok uppercase">Sent</span> : null}
          </p>
          <p className="mt-1 text-[15px] leading-normal [overflow-wrap:anywhere] text-text-1 md:mt-0">
            <bdi>{m.message}</bdi>
          </p>
        </div>
      </div>
    </li>
  );
}

/** FEED panel: newest first, 10 (desktop) / 5 (phone) then SHOW MORE. Text only, never HTML. */
export function LobbyFeed({
  status,
  messages,
  ownId,
  freshIds,
  phone,
}: {
  status: LobbyStatus;
  messages: LobbyMessage[];
  ownId: string | null;
  freshIds: string[];
  phone: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const cap = phone ? 5 : 10;
  const shown = expanded ? messages : messages.slice(0, cap);
  const more = messages.length - shown.length;

  return (
    <Frame
      label={status === "ready" && messages.length > 0 ? `Feed // Latest ${messages.length}` : "Feed"}
      labelRight={<span className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">CH-01 · Public</span>}
      chamfer={12}
      className="h-full md:min-h-[392px]"
      innerClassName="!p-4 md:!p-6"
    >
      {status === "loading" ? (
        <p className="hud-grid flex min-h-[240px] flex-1 items-center justify-center font-mono text-xs tracking-[0.08em] text-text-2 uppercase md:min-h-[320px]">
          <span aria-hidden="true" className="mr-2">
            ◌
          </span>
          Syncing lobby
          <span aria-hidden="true" className="live-dots inline-block w-[3ch]">
            <span>···</span>
          </span>
        </p>
      ) : messages.length === 0 ? (
        <div className="hud-grid flex min-h-[240px] flex-1 flex-col items-center justify-center gap-2 px-4 text-center md:min-h-[320px]">
          <p className="font-mono text-xs tracking-[0.08em] text-text-1 uppercase">Channel clear</p>
          <p className="text-[15px] text-text-2">No messages yet. Be the first to sign the lobby.</p>
          <span aria-hidden="true" className="font-mono text-line-strong">
            <span className="md:hidden">↓</span>
            <span className="hidden md:inline">→</span>
          </span>
        </div>
      ) : (
        <>
          <ol aria-label="Lobby messages, newest first">
            {shown.map((m) => (
              <Row key={m.id} m={m} own={m.id === ownId} fresh={freshIds.includes(m.id)} />
            ))}
          </ol>
          {more > 0 ? (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="mt-4 inline-flex h-12 w-full items-center justify-center border border-line-strong px-4 font-mono text-xs font-medium tracking-[0.08em] text-text-1 uppercase transition-colors duration-[120ms] hover:bg-bg-2 hover:text-text-0 focus-visible:border-accent md:h-10 md:w-auto"
            >
              Show {more} more
            </button>
          ) : null}
        </>
      )}
    </Frame>
  );
}
