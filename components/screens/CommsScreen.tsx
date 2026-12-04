"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Frame } from "@/components/hud/Frame";
import { HudClock } from "@/components/hud/HudClock";
import { KeyCap } from "@/components/hud/KeyCap";
import { MenuItem } from "@/components/hud/MenuItem";
import { Readout } from "@/components/hud/Readout";
import { ScreenHeader } from "@/components/hud/ScreenHeader";
import { StatusChip } from "@/components/recruiter/StatusChip";
import { useSound } from "@/lib/audio/AudioProvider";
import type { Channel, CommsData } from "@/lib/comms";
import { useMenuNav } from "@/lib/input/useMenuNav";
import { ignoreKey, useGo } from "@/lib/input/useScreenNav";
import { useLobby, type LobbyStatus } from "@/lib/live/useLobby";
import { prefersReducedMotion } from "@/lib/settings";
import { Lobby } from "./Lobby";

const pad2 = (n: number) => String(n).padStart(2, "0");

type Toast = { kind: "copied" | "blocked"; email: string } | null;

/** Selects the printed address so it can be copied by hand when the clipboard is blocked. */
function selectAddress() {
  const el = [document.getElementById("comms-email-value-m"), document.getElementById("comms-email-value")].find((e) => e && e.offsetParent !== null);
  const sel = window.getSelection();
  if (!el || !sel) return;
  const range = document.createRange();
  range.selectNodeContents(el);
  sel.removeAllRanges();
  sel.addRange(range);
}

function open(channel: Channel) {
  if (channel.external) window.open(channel.href, "_blank", "noopener");
  else window.location.href = channel.href;
}

/**
 * COMMS (M4 brief §3.4): channel rows that print the real address/URL, a
 * copy button (and the C key), and a transmission panel. M5 adds the lobby
 * guestbook below; the panel's last line mirrors the lobby's state.
 */
export function CommsScreen({ data }: { data: CommsData }) {
  const { channels, email } = data;
  const { play } = useSound();
  const { go } = useGo();
  const [toast, setToast] = useState<Toast>(null);
  const lobbySection = useRef<HTMLDivElement>(null);
  const lobby = useLobby(lobbySection);

  const copy = useCallback(async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      play("confirm");
      setToast({ kind: "copied", email });
    } catch {
      selectAddress();
      setToast({ kind: "blocked", email });
    }
  }, [email, play]);

  const nav = useMenuNav({
    count: channels.length,
    onMove: () => play("tick"),
    onSelect: (i) => {
      const channel = channels[i];
      if (!channel) return;
      play("confirm");
      open(channel);
    },
    onBack: () => go("/menu", "back"),
  });

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!email) return;
    const onKey = (e: KeyboardEvent) => {
      if (ignoreKey(e) || e.shiftKey) return;
      if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        void copy();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [copy, email]);

  const intro = channels.length > 0 ? `Contact ${data.name}.${email ? " Email is fastest." : ""}` : undefined;
  const local = [data.location ? { key: "Base", value: data.location } : undefined].filter((r) => r !== undefined);

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 md:pt-12 lg:px-8">
      <div className="grid gap-8 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-7">
          <ScreenHeader title="Comms" plain="Contact" owner={data.name} intro={intro} />
          {channels.length === 0 ? (
            <p className="mt-8 font-mono text-xs tracking-[0.08em] text-text-1 uppercase">
              No channels on file.{" "}
              <a href="/recruiter" className="text-text-0 underline-offset-4 hover:underline">
                Recruiter mode ›
              </a>
            </p>
          ) : (
            <nav aria-label="Contact channels" className="mt-6 md:mt-8">
              <ul onKeyDown={nav.onKeyDown} className="relative border-l-2 border-line">
                {channels.map((c, i) => {
                  const value = (
                    <span className="hidden min-w-0 items-baseline gap-2 normal-case sm:inline-flex">
                      <span
                        id={c.id === "email" ? "comms-email-value" : undefined}
                        className="inline-block max-w-[300px] truncate align-bottom font-mono text-xs tracking-normal md:text-[13px] lg:max-w-[340px]"
                      >
                        {c.value}
                      </span>
                      {c.size ? <span className="text-data tabular-nums">· {c.size}</span> : null}
                    </span>
                  );
                  return (
                    <li key={c.id} className="brief-in" style={{ ["--d" as string]: `${80 + i * 40}ms` }}>
                      <div className="flex items-center gap-2">
                      <span id={`comms-desc-${c.id}`} className="sr-only">
                        {c.label}: {c.value}
                        {c.external ? " (opens in a new tab)" : ""}
                      </span>
                      <div className="min-w-0 flex-1">
                        <MenuItem
                          index={pad2(i + 1)}
                          label={c.label}
                          plain={c.value}
                          tag={value}
                          labelSize="mission"
                          hideChevronOnPhone
                          href={c.href}
                          external={c.external}
                          active={i === nav.active}
                          descriptionId={`comms-desc-${c.id}`}
                          tabbable={i === nav.active}
                          itemRef={nav.register(i)}
                          onActivate={() => nav.move(i, false)}
                          onSelect={() => play("confirm")}
                        />
                      </div>
                      {c.id === "email" ? (
                        <button
                          type="button"
                          onClick={() => void copy()}
                          aria-label="Copy email address"
                          className="inline-flex h-12 shrink-0 items-center gap-2 border border-line-strong px-3 font-mono text-xs font-medium tracking-[0.08em] text-text-1 uppercase transition-colors duration-[120ms] hover:bg-bg-2 hover:text-text-0 focus-visible:border-accent md:h-10"
                        >
                          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <rect x="5" y="5" width="8" height="8" />
                            <path d="M3 10V3h7" />
                          </svg>
                          <span className="hidden sm:inline">Copy</span>
                        </button>
                      ) : null}
                      </div>
                      {/* Phone: the full value on its own line, wrapping, never truncated. */}
                      <p aria-hidden="true" className="pr-2 pb-2 pl-[calc(24px+2ch+12px)] font-mono text-xs break-all text-text-1 sm:hidden">
                        <span id={c.id === "email" ? "comms-email-value-m" : undefined}>{c.value}</span>
                        {c.size ? <span className="text-data tabular-nums"> · {c.size}</span> : null}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
          {email ? (
            <p className="mt-4 hidden items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase pointer-fine:flex">
              <KeyCap>C</KeyCap> Copy email from anywhere on this screen
            </p>
          ) : null}
        </div>

        {data.status || data.availability || local.length > 0 || data.timezone || email ? (
          <div className="brief-in md:col-span-5" style={{ ["--d" as string]: "120ms" }}>
            <Frame label="Transmission" innerClassName="sm:!p-8">
              {data.status ? (
                <div>
                  <span className="font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">Status {"// "}Availability</span>
                  <div className="mt-3">
                    <StatusChip>{data.status}</StatusChip>
                  </div>
                  {data.statusDetail ? <p className="mt-3 text-[15px] leading-relaxed text-text-0">{data.statusDetail}</p> : null}
                </div>
              ) : null}
              {data.availability ? <p className="mt-2 text-[15px] leading-relaxed text-text-1">{data.availability}</p> : null}
              {local.length > 0 || data.timezone ? (
                <div className="mt-5 space-y-2">
                  <Readout rows={local} />
                  {data.timezone ? (
                    <div className="flex items-baseline gap-2 font-mono text-xs tracking-[0.08em] uppercase">
                      <span className="shrink-0 text-text-2">Local time</span>
                      <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-line-strong" />
                      <HudClock timezone={data.timezone} />
                    </div>
                  ) : null}
                </div>
              ) : null}
              <LobbyLine status={lobby.status} email={email} />
            </Frame>
          </div>
        ) : null}
      </div>

      <Lobby lobby={lobby} name={data.name} email={email} sectionRef={lobbySection} />

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-28">
        {toast ? (
          <span className="border-l-2 border-accent bg-bg-2 px-4 py-2 font-mono text-xs tracking-[0.08em] text-text-0 uppercase shadow-lg">
            {toast.kind === "copied" ? (
              <>
                Copied {"// "}
                <span className="normal-case">{toast.email}</span>
              </>
            ) : (
              "Copy blocked — select the address"
            )}
          </span>
        ) : null}
      </div>
    </main>
  );
}

/** Last line of the Transmission panel: mirrors the lobby (M5 brief §3.2 states table). */
function LobbyLine({ status, email }: { status: LobbyStatus; email?: string }) {
  const toForm = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById("lobby");
    target?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    document.getElementById("lobby-name")?.focus({ preventScroll: true });
  };
  const line = "mt-6 border-t border-line pt-4 font-mono text-xs tracking-[0.08em] text-text-2 uppercase";
  if (status === "ready") {
    return (
      <p className={line}>
        <span aria-hidden="true" className="mr-2 text-ok">
          ●
        </span>
        Lobby {"// "}Online —{" "}
        <a href="#lobby" onClick={toForm} className="inline-flex min-h-6 items-center text-text-1 underline-offset-4 hover:text-text-0 hover:underline">
          Sign the guestbook <span aria-hidden="true">&nbsp;↓</span>
        </a>
      </p>
    );
  }
  if (status === "loading") {
    return (
      <p className={line}>
        <span aria-hidden="true" className="mr-2">
          ◌
        </span>
        Lobby {"// "}Connecting
        <span aria-hidden="true" className="live-dots inline-block w-[3ch]">
          <span>···</span>
        </span>
      </p>
    );
  }
  if (!email) return null;
  return (
    <p className={line}>
      <span aria-hidden="true" className="mr-2">
        ●
      </span>
      Lobby {"// "}Offline —{" "}
      <a href={`mailto:${email}`} className="inline-flex min-h-6 items-center text-text-1 underline-offset-4 hover:text-text-0 hover:underline">
        Email me ›
      </a>
    </p>
  );
}
