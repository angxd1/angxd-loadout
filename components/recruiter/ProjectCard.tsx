import Image from "next/image";
import { ChipList } from "@/components/hud/Chip";
import { Frame } from "@/components/hud/Frame";
import { Label } from "@/components/hud/Label";
import { Schematic } from "@/components/hud/Schematic";
import { Stamp } from "@/components/hud/Stamp";
import { filled, filledList, placementStamp, type Mission } from "@/lib/content";
import { availableMedia, type ResolvedMedia } from "@/lib/content/media";

const LINKS = [
  ["code", "Code"],
  ["demo", "Live demo"],
  ["devpost", "Devpost"],
] as const;

function ProjectLinks({ mission, squad }: { mission: Mission; squad?: string }) {
  const links = LINKS.flatMap(([key, label]) => {
    const href = mission.links?.[key];
    if (!filled(href)) return [];
    // A demo hosted on a video site is a recording, not a live app.
    const isVideo = key === "demo" && /(youtube\.com|youtu\.be|vimeo\.com|loom\.com)/i.test(href);
    return [{ key, label: isVideo ? "Demo video" : label, href }];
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

function Photo({ item, className, sizes }: { item: ResolvedMedia; className: string; sizes: string }) {
  return (
    <figure>
      <div className={`relative overflow-hidden border border-line bg-bg-0 ${className}`}>
        <Image src={item.src} alt={item.alt} fill sizes={sizes} className="object-cover" />
      </div>
      {item.caption ? (
        <figcaption className="mt-2 font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">{item.caption}</figcaption>
      ) : null}
    </figure>
  );
}

function Visual({ mission, figure, media }: { mission: Mission; figure: number; media: ResolvedMedia[] }) {
  const lead = media[0];
  if (lead) return <Photo item={lead} className="h-[200px]" sizes="(min-width: 1024px) 400px, 100vw" />;
  return (
    <Schematic nodes={filledList(mission.architecture)} stack={filledList(mission.stack)} figure={figure} className="h-[200px]" />
  );
}

/** Flagship visual: lead photo, then a second photo beside the data-flow schematic (photos never replace the diagram). */
function FlagshipVisual({ mission, figure, media }: { mission: Mission; figure: number; media: ResolvedMedia[] }) {
  const nodes = filledList(mission.architecture);
  const stack = filledList(mission.stack);
  const [lead, second] = media;
  if (!lead) return <Schematic nodes={nodes} stack={stack} figure={figure} orientation="vertical" className="min-h-[280px] lg:h-full" />;
  return (
    <div className="flex flex-col gap-4">
      <Photo item={lead} className="aspect-[3/2]" sizes="(min-width: 1024px) 480px, 100vw" />
      <div className={`grid gap-4 ${second ? "sm:grid-cols-2" : ""}`}>
        {second ? <Photo item={second} className="aspect-[3/4]" sizes="(min-width: 1024px) 240px, (min-width: 640px) 50vw, 100vw" /> : null}
        <Schematic nodes={nodes} stack={stack} figure={figure} orientation="vertical" className={second ? "min-h-[280px] sm:h-full" : "min-h-[280px]"} />
      </div>
    </div>
  );
}

function Debrief({ text, open }: { text: string; open: boolean }) {
  if (open) {
    return (
      <div className="mt-5">
        <Label>{"// Debrief"}</Label>
        <p className="mt-1 text-[15px] leading-relaxed text-text-1">{text}</p>
      </div>
    );
  }
  return (
    <details className="group mt-5 border-t border-line pt-3">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-mono text-xs font-medium tracking-[0.08em] text-text-1 uppercase hover:text-text-0 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="text-data transition-transform duration-[120ms] group-open:rotate-90">
          ›
        </span>
        Debrief
      </summary>
      <p className="mt-2 text-[15px] leading-relaxed text-text-1">{text}</p>
    </details>
  );
}

/** Full project card. `flagship` = wide layout with objective, execution and note. */
export function ProjectCard({ mission, figure, flagship = false }: { mission: Mission; figure: number; flagship?: boolean }) {
  const stack = filledList(mission.stack);
  const nodes = filledList(mission.architecture);
  const media = availableMedia(mission.media, `${mission.name} photo`);
  // When the visual falls back to stack chips, don't repeat them under the title.
  const chipsInVisual = media.length === 0 && nodes.length === 0;
  const stamp = placementStamp(mission.outcome);
  const codeline = [mission.codename, mission.event].filter(filled).join(" · ");
  const unfinished = mission.status === "IN PROGRESS" ? mission.status : undefined;
  const execution = filledList(mission.execution).slice(0, 3);
  const headingId = `mission-${mission.slug}`;

  const body = (
    <div>
      <div className="flex items-start justify-between gap-4">
        {codeline || unfinished ? (
          <p className="flex flex-wrap gap-x-3 gap-y-1">
            {codeline ? <Label>{codeline}</Label> : null}
            {unfinished ? (
              <Label tone="accent" className="whitespace-nowrap">
                {`[ ${unfinished} ]`}
              </Label>
            ) : null}
          </p>
        ) : (
          <span />
        )}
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
      {filled(mission.outcome) && !(flagship && stamp) ? (
        <p className="mt-3 font-mono text-xs leading-relaxed tracking-[0.08em] text-data uppercase">
          <span className="text-text-2">Outcome // </span>
          {mission.outcome}
        </p>
      ) : null}
      {filled(mission.role) ? (
        <div className="mt-5">
          <Label>{"// My role"}</Label>
          <p className="mt-1 text-[15px] leading-relaxed text-text-0">{mission.role}</p>
        </div>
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

      {flagship && filled(mission.debrief) ? <Debrief text={mission.debrief} open /> : null}

      {!chipsInVisual && stack.length > 0 ? (
        <div className="mt-5">
          <ChipList items={stack} max={flagship ? undefined : 6} label={`${mission.name} tech stack`} />
        </div>
      ) : null}

      {!flagship && filled(mission.debrief) ? <Debrief text={mission.debrief} open={false} /> : null}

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
            <FlagshipVisual mission={mission} figure={figure} media={media} />
          </div>
        </div>
      </Frame>
    );
  }

  return (
    <Frame as="article" className="h-full" innerClassName="flex flex-col gap-5">
      <Visual mission={mission} figure={figure} media={media} />
      {body}
    </Frame>
  );
}
