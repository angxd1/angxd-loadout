"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { BriefSection } from "@/components/hud/BriefSection";
import { Frame } from "@/components/hud/Frame";
import { SignalGlyph } from "@/components/hud/SignalGlyph";
import { usePhone } from "@/lib/input/usePhone";
import type { Lobby as LobbyState } from "@/lib/live/useLobby";
import { LobbyFeed } from "./LobbyFeed";
import { LobbyForm } from "./LobbyForm";

function Offline({ email, canRetry, onRetry, focusRetry }: { email?: string; canRetry: boolean; onRetry: () => void; focusRetry: boolean }) {
  const retryRef = useRef<HTMLButtonElement>(null);
  // A retry that failed again lands focus back on the button.
  useEffect(() => {
    if (focusRetry) retryRef.current?.focus();
  }, [focusRetry]);
  return (
    <div className="md:grid md:grid-cols-12 md:gap-6">
      <Frame label="CH-01 // No signal" labelRight={<SignalGlyph state="offline" />} chamfer={12} className="md:col-span-7" innerClassName="relative !p-4 md:!p-6">
        <div aria-hidden="true" className="hud-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative space-y-3">
          <p className="font-mono text-[13px] tracking-[0.08em] text-text-0 uppercase">
            <span aria-hidden="true" className="mr-2 text-text-2">
              ○
            </span>
            Comms offline —{" "}
            {email ? (
              <a href={`mailto:${email}`} className="inline-flex min-h-6 items-center text-text-1 underline-offset-4 hover:text-text-0 hover:underline">
                Email me ›
              </a>
            ) : (
              "email me"
            )}
          </p>
          <p className="text-[15px] leading-relaxed text-text-1">The guestbook can&rsquo;t reach its server right now.</p>
          {email ? (
            <p className="text-[15px] leading-relaxed text-text-1">
              Email still works: <span className="font-mono text-[13px] break-all text-text-0">{email}</span>
            </p>
          ) : null}
          {canRetry ? (
            <button
              ref={retryRef}
              type="button"
              onClick={onRetry}
              className="mt-2 inline-flex h-10 items-center border border-line-strong px-4 font-mono text-xs font-medium tracking-[0.08em] text-text-1 uppercase transition-colors duration-[120ms] hover:bg-bg-2 hover:text-text-0 focus-visible:border-accent"
            >
              Retry link
            </button>
          ) : null}
        </div>
      </Frame>
    </div>
  );
}

/**
 * LOBBY (M5 brief §3.2): a public guestbook under COMMS. Feed (7 cols) +
 * transmit form (5 cols); phone stacks feed → form. When the API is down or
 * unset the whole section becomes one designed offline frame.
 */
export function Lobby({ lobby, name, email, sectionRef }: { lobby: LobbyState; name: string; email?: string; sectionRef: Ref<HTMLDivElement> }) {
  const phone = usePhone();
  const [retried, setRetried] = useState(false);
  if (lobby.status === "offline" && !email) return null;

  return (
    <div ref={sectionRef} className="brief-in mt-12 md:mt-16" style={{ ["--d" as string]: "200ms" }}>
      <BriefSection flavour="Lobby" plain="Guestbook" id="lobby">
        <p className="max-w-[560px] text-[15px] leading-relaxed text-text-1">Leave {name} a short public note. Name and message only, no sign-in.</p>
        <div className="mt-6">
          {lobby.status === "offline" ? (
            <Offline
              email={email}
              canRetry={lobby.enabled}
              focusRetry={retried}
              onRetry={() => {
                setRetried(true);
                lobby.retry();
              }}
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-12">
              <div className="md:col-span-7">
                <LobbyFeed status={lobby.status} messages={lobby.messages} ownId={lobby.ownId} freshIds={lobby.incoming.ids} phone={phone} />
              </div>
              <div className="md:col-span-5">
                <LobbyForm ready={lobby.status === "ready"} email={email} onPost={lobby.post} />
              </div>
            </div>
          )}
        </div>
        <p role="status" className="sr-only">
          {lobby.incoming.ids.length > 0 ? (lobby.incoming.ids.length === 1 ? "1 new message" : `${lobby.incoming.ids.length} new messages`) : ""}
        </p>
      </BriefSection>
    </div>
  );
}
