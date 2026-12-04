"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Frame } from "@/components/hud/Frame";
import { useSound } from "@/lib/audio/AudioProvider";
import { LOBBY_MESSAGE_MAX, LOBBY_NAME_MAX } from "@/lib/live/limits";
import type { PostOutcome } from "@/lib/live/useLobby";
import { safeGet, safeSet, STORAGE_KEYS } from "@/lib/storage";

type Phase =
  | { kind: "idle" }
  | { kind: "posting" }
  | { kind: "posted"; name: string }
  | { kind: "cooldown"; until: number; seconds: number }
  | { kind: "rejected"; reason: "language" | "links" }
  | { kind: "invalid" }
  | { kind: "failed" };

type FieldErrors = { name?: string; message?: string };

const SEGMENTS = 14;
const pad = (n: number, w: number) => String(n).padStart(w, "0");
const clock = (s: number) => `${Math.floor(s / 60)}:${pad(s % 60, 2)}`;

const labelClass = "font-mono text-[11px] font-medium tracking-[0.08em] uppercase";
/** Invalid fields keep the --alert border while focused; focus then shows as an amber outline. */
const fieldClass =
  "w-full border border-line bg-bg-0 px-4 text-[15px] text-text-0 placeholder:text-text-2 transition-colors duration-[120ms] focus:border-accent focus:outline-none read-only:opacity-70 aria-invalid:border-alert aria-invalid:focus:border-alert aria-invalid:focus:outline-1 aria-invalid:focus:outline-solid aria-invalid:focus:outline-offset-2 aria-invalid:focus:outline-accent";

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-2 font-mono text-[11px] tracking-[0.08em] text-text-0 uppercase">
      <span aria-hidden="true" className="mr-1.5 text-alert">
        ▲
      </span>
      {text}
    </p>
  );
}

/** Status line with a hanging indent under its glyph. */
function StatusLine({ glyph, glyphClass, tone = "text-text-0", children }: { glyph: string; glyphClass: string; tone?: string; children: ReactNode }) {
  return (
    <span className={`grid grid-cols-[auto_1fr] gap-x-1.5 ${tone}`}>
      <span aria-hidden="true" className={glyphClass}>
        {glyph}
      </span>
      <span>{children}</span>
    </span>
  );
}

/** TRANSMIT panel: name + message, counters, 14-segment meter, privacy note, SEND (M5 brief §3.2). */
export function LobbyForm({ ready, email, onPost }: { ready: boolean; email?: string; onPost: (name: string, message: string, website: string) => Promise<PostOutcome> }) {
  const { play } = useSound();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [now, setNow] = useState(() => Date.now());
  const nameRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Prefill the last name used (after hydration, so markup matches the server).
  useEffect(() => {
    const saved = safeGet(STORAGE_KEYS.lobbyName);
    if (!saved) return;
    const t = window.setTimeout(() => setName((cur) => cur || saved.slice(0, LOBBY_NAME_MAX)), 0);
    return () => window.clearTimeout(t);
  }, []);

  // Cooldown countdown; when it ends the button re-enables and the line clears.
  useEffect(() => {
    if (phase.kind !== "cooldown") return;
    const t = window.setInterval(() => {
      const n = Date.now();
      if (n >= phase.until) setPhase({ kind: "idle" });
      else setNow(n);
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  // "Sent — thanks" clears after 6s.
  useEffect(() => {
    if (phase.kind !== "posted") return;
    const t = window.setTimeout(() => setPhase({ kind: "idle" }), 6000);
    return () => window.clearTimeout(t);
  }, [phase]);

  const posting = phase.kind === "posting";
  const cooling = phase.kind === "cooldown";
  const left = cooling ? Math.max(1, Math.ceil((phase.until - now) / 1000)) : 0;

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!ready || posting || cooling) return;
    const n = name.trim();
    const m = message.trim();
    const errs: FieldErrors = {};
    if (!n) errs.name = "Name required";
    if (!m) errs.message = "Message required";
    setErrors(errs);
    if (errs.name || errs.message) {
      (errs.name ? nameRef : messageRef).current?.focus();
      return;
    }
    setPhase({ kind: "posting" });
    const out = await onPost(n, m, honeypot.current?.value ?? "");
    switch (out.kind) {
      case "posted":
        play("confirm");
        safeSet(STORAGE_KEYS.lobbyName, n);
        setMessage("");
        setPhase({ kind: "posted", name: out.message.name });
        messageRef.current?.focus();
        break;
      case "cooldown":
        setNow(Date.now());
        setPhase({ kind: "cooldown", until: Date.now() + out.seconds * 1000, seconds: out.seconds });
        break;
      case "rejected":
        setErrors({ message: undefined });
        setPhase({ kind: "rejected", reason: out.reason });
        messageRef.current?.focus();
        break;
      case "invalid":
        setErrors({ [out.field]: out.field === "name" ? "Use letters, numbers, spaces or . _ ' -" : "Check the message" });
        setPhase({ kind: "invalid" });
        (out.field === "name" ? nameRef : messageRef).current?.focus();
        break;
      default:
        setPhase({ kind: "failed" });
    }
  };

  /** Esc in a field leaves the field (focus → panel heading) instead of leaving the screen. */
  const onFieldKey = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      headingRef.current?.focus();
    }
  };

  const onMessageKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      e.preventDefault(); // one-line messages: Enter sends, Shift+Enter is swallowed
      if (!e.shiftKey) void submit();
      return;
    }
    onFieldKey(e);
  };

  const filled = Math.ceil((message.length / LOBBY_MESSAGE_MAX) * SEGMENTS);
  const messageBad = Boolean(errors.message) || phase.kind === "rejected";

  return (
    <Frame label="Transmit // Post a message" chamfer={12} className="h-full" innerClassName="!p-4 md:!p-8">
      {/* Esc from a field lands here: hidden until focused, then a visible amber-outlined line. */}
      <h3
        id="lobby-form-title"
        ref={headingRef}
        tabIndex={-1}
        className="sr-only font-mono text-[11px] tracking-[0.08em] text-text-1 uppercase focus:not-sr-only focus:mb-4 focus:block focus:outline-1 focus:outline-offset-4 focus:outline-accent"
      >
        Post a message to the lobby
      </h3>
      <form aria-labelledby="lobby-form-title" aria-busy={posting} noValidate onSubmit={submit} className="space-y-6">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="lobby-name" className={labelClass}>
              <span className="text-text-1">Callsign</span> <span className="text-text-2">{"// "}Your name</span>
            </label>
            <span id="lobby-name-count" className={`font-mono text-[11px] tabular-nums ${name.length >= LOBBY_NAME_MAX - 4 ? "text-text-0" : "text-text-2"}`}>
              {pad(name.length, 2)} / {LOBBY_NAME_MAX}
            </span>
          </div>
          <input
            ref={nameRef}
            id="lobby-name"
            name="name"
            type="text"
            value={name}
            maxLength={LOBBY_NAME_MAX}
            autoComplete="nickname"
            spellCheck={false}
            readOnly={posting}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={`lobby-name-count${errors.name ? " lobby-name-error" : ""}`}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((cur) => ({ ...cur, name: undefined }));
            }}
            onKeyDown={onFieldKey}
            className={`${fieldClass} mt-2 h-12`}
          />
          <FieldError id="lobby-name-error" text={errors.name} />
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="lobby-message" className={labelClass}>
              <span className="text-text-1">Message</span> <span className="text-text-2">{"// "}{LOBBY_MESSAGE_MAX} max</span>
            </label>
            <span
              id="lobby-message-count"
              className={`font-mono text-[11px] tabular-nums ${message.length >= LOBBY_MESSAGE_MAX - 20 ? "text-text-0" : "text-text-2"}`}
            >
              {pad(message.length, 3)} / {LOBBY_MESSAGE_MAX}
            </span>
          </div>
          <textarea
            ref={messageRef}
            id="lobby-message"
            name="message"
            rows={3}
            value={message}
            maxLength={LOBBY_MESSAGE_MAX}
            readOnly={posting}
            aria-invalid={messageBad ? true : undefined}
            aria-describedby={`lobby-message-count${errors.message ? " lobby-message-error" : ""}`}
            onChange={(e) => {
              setMessage(e.target.value.replace(/[\r\n]+/g, " "));
              if (errors.message) setErrors((cur) => ({ ...cur, message: undefined }));
              if (phase.kind === "rejected" || phase.kind === "invalid") setPhase({ kind: "idle" });
            }}
            onKeyDown={onMessageKey}
            className={`${fieldClass} mt-2 block h-24 resize-none py-3 leading-normal`}
          />
          <div aria-hidden="true" className="mt-2 flex gap-0.5">
            {Array.from({ length: SEGMENTS }, (_, i) => (
              <span key={i} className={`h-1 flex-1 ${i < filled ? "bg-data" : "bg-line"}`} />
            ))}
          </div>
          <FieldError id="lobby-message-error" text={errors.message} />
        </div>

        {/* Honeypot: hidden from people and assistive tech; bots that fill it are dropped server-side. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="lobby-website">Website</label>
          <input ref={honeypot} id="lobby-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>

        <p className="text-[13px] leading-normal text-text-2">Public: anyone visiting can read it. Your IP isn&rsquo;t stored; a salted hash limits spam.</p>

        <div>
          <button
            type="submit"
            disabled={!ready}
            aria-disabled={posting || cooling || undefined}
            data-cooling={cooling || undefined}
            className="relative inline-flex h-12 w-full min-w-[200px] items-center justify-center gap-2 overflow-hidden bg-accent px-6 font-mono text-[13px] font-medium tracking-[0.08em] text-bg-0 uppercase transition-[filter] duration-[120ms] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:bg-bg-2 disabled:text-text-2 data-cooling:cursor-not-allowed data-cooling:bg-bg-2 data-cooling:text-text-2 data-cooling:hover:brightness-100 md:w-auto"
          >
            {posting ? (
              <>
                <span aria-hidden="true" className="absolute inset-y-0 left-0 flex w-full">
                  {Array.from({ length: 6 }, (_, i) => (
                    <span key={i} className="tx-sweep h-full flex-1 bg-bg-0/30" style={{ ["--d" as string]: `${i * 100}ms` }} />
                  ))}
                </span>
                <span className="relative">Sending…</span>
              </>
            ) : cooling ? (
              <>
                Cooldown{" "}
                <span aria-hidden="true" className="text-data tabular-nums">
                  {clock(left)}
                </span>
              </>
            ) : ready ? (
              <>
                Send to lobby <span aria-hidden="true">›</span>
              </>
            ) : (
              "Syncing…"
            )}
          </button>
          <p role="status" aria-live="polite" className="mt-4 min-h-5 font-mono text-xs tracking-[0.08em] uppercase md:min-h-10">
            {phase.kind === "posted" ? (
              <StatusLine glyph="●" glyphClass="text-ok" tone="text-text-1">
                Sent — thanks, <span className="normal-case">{phase.name}</span>.
              </StatusLine>
            ) : cooling ? (
              <StatusLine glyph="■" glyphClass="text-data" tone="text-text-1">
                Cooldown — try again in {phase.seconds} sec.
              </StatusLine>
            ) : phase.kind === "rejected" ? (
              <StatusLine glyph="▲" glyphClass="text-alert">
                {phase.reason === "links" ? "Not sent — links aren’t allowed in the lobby. Remove it and try again." : "Not sent — blocked by the language filter. Reword and try again."}
              </StatusLine>
            ) : phase.kind === "invalid" ? (
              <StatusLine glyph="▲" glyphClass="text-alert">
                Not sent — check the highlighted field.
              </StatusLine>
            ) : phase.kind === "failed" ? (
              <StatusLine glyph="▲" glyphClass="text-alert">
                Not sent — link dropped. Try again
                {email ? (
                  <>
                    {" or "}
                    <a href={`mailto:${email}`} className="inline-flex min-h-6 items-center text-text-1 underline-offset-4 hover:text-text-0 hover:underline">
                      email me ›
                    </a>
                  </>
                ) : (
                  "."
                )}
              </StatusLine>
            ) : null}
          </p>
        </div>
      </form>
    </Frame>
  );
}
