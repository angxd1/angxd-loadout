import { Disclaimer } from "@/components/hud/Disclaimer";
import { Emblem } from "@/components/hud/Emblem";
import { HudClock } from "@/components/hud/HudClock";
import { keepSegments } from "@/components/hud/NoBreak";
import { RecruiterLink } from "@/components/hud/RecruiterLink";
import { StatusChip } from "@/components/recruiter/StatusChip";
import { DeployPrompt, DeployZone } from "./TitleDeploy";

type TitleScreenProps = {
  name: string;
  callsign: string;
  roleLine?: string;
  status?: string;
  timezone?: string;
  city?: string;
  buildLabel: string;
};

/** Tick rule under the wordmark: 1px rule, ticks every 48px (24 on phone), amber start tick. */
function TickRule() {
  return (
    <span
      aria-hidden="true"
      className="relative my-6 block h-2.5 w-60 md:w-[480px]"
      style={{
        background:
          "linear-gradient(var(--line), var(--line)) 0 50% / 100% 1px no-repeat, repeating-linear-gradient(to right, var(--line-strong) 0 1px, transparent 1px var(--tick-gap)) 0 50% / 100% 4px no-repeat",
      }}
    >
      <span className="absolute top-0 left-0 h-2.5 w-px bg-accent" />
    </span>
  );
}

/**
 * Title screen (DESIGN.md §2/§7): original ANGXD wordmark with a 6s light
 * sweep, name + role + status, and PRESS ENTER / CLICK TO DEPLOY. Fully
 * server-rendered; the deploy prompt is a real link to /menu.
 */
export function TitleScreen({ name, callsign, roleLine, status, timezone, city, buildLabel }: TitleScreenProps) {
  return (
    <DeployZone>
      <header className="relative z-10 flex items-center justify-between px-4 pt-6 md:px-8 md:pt-8" data-no-deploy>
        <span className="flex items-center gap-3 font-mono text-xs tracking-[0.08em] text-text-2 uppercase">
          <Emblem variant="mark" size={24} />
          <span>
            {callsign}
            <span className="hidden md:inline"> {"// "}Operator file</span>
          </span>
        </span>
        <RecruiterLink />
      </header>

      <main id="main" className="flex flex-1 flex-col px-4 md:px-8 lg:pl-[calc((100vw-1376px)/2+116px)]">
        <div className="mt-[10vh] md:mt-[14vh]">
          <Emblem size={88} className="mb-6 h-16 w-16 md:h-[88px] md:w-[88px]" />
          <div aria-hidden="true">
            <span
              className="title-wordmark block font-display text-[88px] leading-[0.85] font-bold tracking-[0.12em] text-text-0 md:text-[160px]"
              data-text={callsign}
            >
              {callsign}
            </span>
            <span className="mt-3 block font-display text-xl font-semibold tracking-[0.3em] text-text-1 uppercase md:text-[32px] md:tracking-[0.4em]">
              {"// "}Operations
            </span>
          </div>
          <div className="[--tick-gap:24px] md:[--tick-gap:48px]">
            <TickRule />
          </div>
          <h1 className="font-display text-[32px] leading-tight font-bold tracking-[0.04em] text-text-0 uppercase md:text-[40px]">{name}</h1>
          <p className="sr-only">
            {callsign} {"// "}Operations
          </p>
          {roleLine ? <p className="mt-2 text-[17px] font-medium text-text-1 md:text-xl">{keepSegments(roleLine)}</p> : null}
          {status ? (
            <p className="mt-4">
              <StatusChip>{status}</StatusChip>
            </p>
          ) : null}
        </div>

        <div className="mt-auto flex justify-center pt-12 pb-10 md:pb-14">
          <DeployPrompt />
        </div>
      </main>

      <footer className="flex flex-col gap-2 px-4 pb-4 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:px-8 md:pb-5">
        <span className="hidden normal-case md:inline">{buildLabel}</span>
        <Disclaimer className="normal-case" />
        <span className="hidden justify-self-end md:inline">{timezone ? <HudClock timezone={timezone} city={city} /> : null}</span>
      </footer>
    </DeployZone>
  );
}
