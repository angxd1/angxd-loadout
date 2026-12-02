import Image from "next/image";
import { ChipList } from "@/components/hud/Chip";
import { Frame } from "@/components/hud/Frame";
import { Label } from "@/components/hud/Label";
import { Schematic } from "@/components/hud/Schematic";
import { Stamp } from "@/components/hud/Stamp";
import { filled, filledList, placementStamp, type Mission } from "@/lib/content";
import { availableMedia } from "@/lib/content/media";

const LINKS = [
  ["code", "Code"],
  ["demo", "Live demo"],
  ["devpost", "Devpost"],
] as const;

function ProjectLinks({ mission, squad }: { mission: Mission; squad?: string }) {
  const links = LINKS.flatMap(([key, label]) => {
    const href = mission.links?.[key];
    return filled(href) ? [{ key, label, href }] : [];
  });
  if (links.length === 0 && !squad) return null;
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
      {links.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label={`${mission.name} links`}>
          {links.map((l) => (
            <li key={l.key}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 border border-line px-4 font-mono text-xs font-medium tracking-[0.08em] text-text-0 uppercase transition-colors duration-[120ms] hover:bg-bg-2"
              >
                {l.label} <span aria-hidden="true">↗</span>
                <span className="sr-only">(opens in new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <span />
      )}
      {squad ? <Label>{squad}</Label> : null}
    </div>
  );
}

function Visual({ mission, figure, flagship }: { mission: Mission; figure: number; flagship: boolean }) {
  const media = availableMedia(mission.media)[0];
  if (media) {
    return (
      <div className={`relative overflow-hidden border border-line bg-bg-0 ${flagship ? "min-h-[280px] lg:h-full" : "h-40"}`}>
        <Image
          src={media}
          alt={`${mission.name} screenshot`}
          fill
          sizes={flagship ? "(min-width: 1024px) 460px, 100vw" : "(min-width: 1024px) 360px, 100vw"}
          className="object-cover"
        />
      </div>
    );
  }
  return (
    <Schematic
      nodes={filledList(mission.architecture)}
      stack={filledList(mission.stack)}
      figure={figure}
      orientation={flagship ? "vertical" : "wrap"}
      className={flagship ? "min-h-[280px] lg:h-full" : "h-[200px]"}
    />
  );
}

/** Full project card. `flagship` = wide layout with objective, execution and note. */
export function ProjectCard({ mission, figure, flagship = false }: { mission: Mission; figure: number; flagship?: boolean }) {
  const stack = filledList(mission.stack);
  const nodes = filledList(mission.architecture);
  const hasMedia = availableMedia(mission.media).length > 0;
  // When the visual falls back to stack chips, don't repeat them under the title.
  const chipsInVisual = !hasMedia && nodes.length === 0;
  const stamp = placementStamp(mission.outcome);
  const codeline = [mission.codename, mission.event].filter(filled).join(" · ");
  const execution = filledList(mission.execution).slice(0, 3);
  const headingId = `mission-${mission.slug}`;

  const body = (
    <div>
      <div className="flex items-start justify-between gap-4">
        {codeline ? <Label>{codeline}</Label> : <span />}
        {flagship && stamp ? <Stamp label={`Outcome: ${mission.outcome}`}>{stamp}</Stamp> : null}
      </div>
      <h3
        id={headingId}
        className={`mt-2 font-display leading-tight font-bold tracking-[0.04em] text-text-0 uppercase ${
          flagship ? "text-[30px] sm:text-[36px]" : "text-[28px]"
        }`}
      >
        {mission.name}
      </h3>
      {filled(mission.oneLiner) ? (
        <p className={`mt-3 text-text-1 ${flagship ? "text-[17px]" : "text-[15px]"} leading-relaxed`}>{mission.oneLiner}</p>
      ) : null}
      {flagship && filled(mission.outcome) && !stamp ? (
        <p className="mt-3 text-[15px] text-text-0">{mission.outcome}</p>
      ) : null}

      {flagship && filled(mission.objective) ? (
        <div className="mt-5">
          <Label>{"// Objective"}</Label>
          <p className="mt-1 text-[15px] leading-relaxed text-text-1">{mission.objective}</p>
        </div>
      ) : null}
      {flagship && execution.length > 0 ? (
        <div className="mt-5">
          <Label>{"// Built"}</Label>
          <ul className="mt-1 space-y-1.5">
            {execution.map((e) => (
              <li key={e} className="flex gap-2 text-[15px] leading-relaxed text-text-1">
                <span aria-hidden="true" className="text-line-strong">
                  ›
                </span>
                <span>{e}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {!chipsInVisual && stack.length > 0 ? (
        <div className="mt-5">
          <ChipList items={stack} max={flagship ? undefined : 6} label={`${mission.name} tech stack`} />
        </div>
      ) : null}

      {filled(mission.note) ? (
        <p className="mt-5 font-mono text-xs leading-relaxed tracking-[0.04em] text-text-2">NOTE // {mission.note}</p>
      ) : null}

      <ProjectLinks mission={mission} squad={flagship && filled(mission.squad) ? mission.squad : undefined} />
    </div>
  );

  if (flagship) {
    return (
      <Frame as="article" className="col-span-full">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">{body}</div>
          <div className="lg:col-span-5">
            <Visual mission={mission} figure={figure} flagship />
          </div>
        </div>
      </Frame>
    );
  }

  return (
    <Frame as="article" className="h-full" innerClassName="flex flex-col gap-5">
      <Visual mission={mission} figure={figure} flagship={false} />
      {body}
    </Frame>
  );
}
