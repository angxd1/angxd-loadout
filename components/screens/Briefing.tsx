import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArchitectureDiagram } from "@/components/hud/ArchitectureDiagram";
import { BriefSection } from "@/components/hud/BriefSection";
import { ChipList } from "@/components/hud/Chip";
import { Emblem } from "@/components/hud/Emblem";
import { Frame } from "@/components/hud/Frame";
import { KeyCap } from "@/components/hud/KeyCap";
import { MissionNav } from "@/components/hud/MissionNav";
import { Sitrep, type SitrepCell } from "@/components/hud/Sitrep";
import { Stamp } from "@/components/hud/Stamp";
import { StatusTag } from "@/components/hud/StatusTag";
import type { BriefingData, ResolvedPhoto } from "@/lib/campaign";

const pad2 = (n: number) => String(n).padStart(2, "0");
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function PhotoOverlay() {
  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 bg-bg-0/25" />
      <div aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgb(0_0_0/0.18)_0_1px,transparent_1px_3px)]" />
    </>
  );
}

/** Hero photo: 3:2, overlay + scanlines, caption strip, L-brackets. */
function HeroPhoto({ photo, priority = false }: { photo: ResolvedPhoto; priority?: boolean }) {
  return (
    <figure className={`relative ${priority ? "" : "fade-in"}`}>
      <div className="relative aspect-[3/2] overflow-hidden border border-line bg-bg-0">
        <Image src={photo.src} alt={photo.alt} fill priority={priority} sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
        <PhotoOverlay />
        {photo.caption ? (
          <figcaption className="absolute bottom-0 left-0 bg-bg-0/80 px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] text-text-1 uppercase">
            {photo.caption}
          </figcaption>
        ) : null}
      </div>
      <span aria-hidden="true" className="absolute -top-1 -left-1 h-2 w-2 border-t border-l border-line-strong" />
      <span aria-hidden="true" className="absolute -right-1 -bottom-1 h-2 w-2 border-r border-b border-line-strong" />
    </figure>
  );
}

function Attachment({ photo, index }: { photo: ResolvedPhoto; index: number }) {
  return (
    <figure className="grid gap-4 sm:grid-cols-[minmax(0,280px)_1fr]">
      <div className="relative aspect-[3/4] max-w-[280px] overflow-hidden border border-line bg-bg-0">
        <Image src={photo.src} alt={photo.alt} fill sizes="280px" className="object-cover" />
        <PhotoOverlay />
      </div>
      <figcaption className="flex flex-col justify-end gap-2 font-mono text-[11px] tracking-[0.08em] uppercase">
        <span className="text-text-2">ATT-{pad2(index)}</span>
        <span aria-hidden="true" className="h-px w-6 bg-line-strong" />
        {photo.caption ? <span className="text-text-1">{photo.caption}</span> : null}
      </figcaption>
    </figure>
  );
}

function LinkRow({ data }: { data: BriefingData }) {
  if (data.links.length === 0) return null;
  return (
    <ul aria-label={`${data.short} links`} className="brief-in mt-6 flex flex-wrap gap-2" style={delay(300)}>
      {data.links.map((l) => (
        <li key={l.key}>
          <a
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 border border-line-strong px-4 font-mono text-xs font-medium tracking-[0.08em] text-text-0 uppercase transition-colors duration-[120ms] hover:bg-bg-2 focus-visible:border-accent"
          >
            {l.label} <span aria-hidden="true">↗</span>
            <span className="sr-only">(opens in new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Mission briefing (DESIGN.md §11): breadcrumb, header frame (eyebrow, name,
 * stamps, lede, note, sitrep, links, hero), two-column body, mission nav.
 * Server-rendered; every field is pre-filtered, and empty ones leave no trace.
 */
export function Briefing({ data, operatorName }: { data: BriefingData; operatorName: string }) {
  const photo = data.media[0];
  const attachments = data.media.slice(1);
  // Hero priority: photo → diagram → chips → emblem. Whatever the hero shows isn't repeated in the rail.
  const hero: "photo" | "diagram" | "chips" | "emblem" = photo
    ? "photo"
    : data.architecture.length > 0
      ? "diagram"
      : data.stack.length > 0
        ? "chips"
        : "emblem";

  const eyebrow = [data.code, data.flagship ? "Flagship" : undefined, data.event].filter(Boolean).join(" // ");
  const complete = data.status === "COMPLETE";

  const cells: SitrepCell[] = [
    { key: "Status", value: <StatusTag status={data.status} /> },
    ...(data.event ? [{ key: "Event", value: data.event }] : []),
    ...(data.outcome ? [{ key: "Outcome", value: data.outcome, tone: "data" as const }] : []),
    ...(data.squad ? [{ key: "Squad", value: data.squad }] : []),
    ...(data.stack.length > 0 ? [{ key: "Stack", value: `${pad2(data.stack.length)} technologies`, tone: "data" as const }] : []),
  ];

  const reading: ReactNode[] = [];
  if (data.objective)
    reading.push(
      <BriefSection key="objective" flavour="Objective" plain="The problem" id="objective">
        <p className="max-w-[680px] text-[15px] leading-relaxed text-text-1 md:text-[17px]">{data.objective}</p>
      </BriefSection>,
    );
  if (data.role)
    reading.push(
      <BriefSection key="role" flavour="My role" plain="What I owned" id="role">
        <p className="max-w-[680px] border-l-2 border-accent-dim pl-4 text-[15px] leading-relaxed text-text-0 md:text-[17px]">{data.role}</p>
      </BriefSection>,
    );
  if (data.execution.length > 0)
    reading.push(
      <BriefSection key="execution" flavour="Execution" plain="The build" id="execution">
        <ol className="max-w-[680px] space-y-4">
          {data.execution.map((item, i) => (
            <li key={item} className="flex gap-4">
              <span aria-hidden="true" className="w-[2ch] shrink-0 pt-1 font-mono text-[11px] text-text-2">
                {pad2(i + 1)}
              </span>
              <span aria-hidden="true" className="w-px shrink-0 self-stretch bg-line" />
              <span className="text-[15px] leading-relaxed text-text-1 md:text-[17px]">{item}</span>
            </li>
          ))}
        </ol>
      </BriefSection>,
    );
  const debrief = data.debrief ? (
    <BriefSection key="debrief" flavour="Debrief" plain="What I learned" id="debrief">
      <p className="max-w-[680px] border-l-2 border-line-strong pl-4 text-[15px] leading-relaxed text-text-1 md:text-[17px]">{data.debrief}</p>
    </BriefSection>
  ) : null;

  const rail: ReactNode[] = [];
  if (hero !== "diagram" && data.architecture.length > 0)
    rail.push(
      <BriefSection key="architecture" flavour="Architecture" plain="Data flow" id="architecture">
        <ArchitectureDiagram nodes={data.architecture} figure={data.pos} />
      </BriefSection>,
    );
  if (hero !== "chips" && data.stack.length > 0)
    rail.push(
      <BriefSection key="intel" flavour="Intel" plain="Tech stack" id="intel">
        <ChipList items={data.stack} label={`${data.short} tech stack`} />
      </BriefSection>,
    );
  if (data.teammates.length > 0)
    rail.push(
      <BriefSection key="squad" flavour="Squad" plain="Team" id="squad">
        {data.squad ? <p className="text-[15px] text-text-0 md:text-[17px]">{data.squad}</p> : null}
        <ul className="mt-3 divide-y divide-line border-y border-line font-mono text-xs font-medium tracking-[0.08em] uppercase">
          {[operatorName, ...data.teammates].map((n, i) => (
            <li key={n} className="flex h-8 items-center gap-3">
              <span aria-hidden="true" className="text-line-strong">
                ▪
              </span>
              <span className="flex-1 text-text-0">{n}</span>
              {i === 0 ? <span className="text-text-2">Me</span> : null}
            </li>
          ))}
        </ul>
      </BriefSection>,
    );

  const attachmentSection =
    attachments.length > 0 ? (
      <BriefSection key="attachments" flavour="Attachments" plain="Photos" id="attachments">
        <div className="space-y-6">
          {attachments.map((p, i) => (
            <Attachment key={p.src} photo={p} index={i + 2} />
          ))}
        </div>
      </BriefSection>
    ) : null;

  // Rendered once per breakpoint (header order differs); only the desktop copy is preloaded.
  const heroFor = (priority: boolean) =>
    hero === "photo" && photo ? (
      <HeroPhoto photo={photo} priority={priority} />
    ) : hero === "diagram" ? (
      <ArchitectureDiagram nodes={data.architecture} figure={data.pos} />
    ) : hero === "chips" ? (
      <div className="hud-grid flex min-h-[200px] items-center justify-center border border-line bg-bg-0 p-6">
        <ChipList items={data.stack} label={`${data.short} tech stack`} />
      </div>
    ) : (
      <div className="hud-grid flex min-h-[200px] items-center justify-center border border-line bg-bg-0 opacity-50">
        <Emblem size={120} />
      </div>
    );

  const hasRail = rail.length > 0 || attachmentSection !== null;

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="flex h-10 items-center justify-between font-mono text-xs tracking-[0.08em] uppercase">
        <p className="flex items-center gap-2">
          <Link href="/campaign" className="-mx-2 inline-flex min-h-11 items-center px-2 font-medium text-text-1 hover:text-text-0">
            ‹ Campaign
          </Link>
          <span aria-hidden="true" className="text-line-strong">
            /
          </span>
          <span className="text-text-2">
            Mission <span className="tabular-nums">{pad2(data.pos)}</span> of <span className="tabular-nums">{pad2(data.total)}</span>
          </span>
        </p>
        <p className="hidden items-center gap-4 text-[11px] text-text-2 pointer-fine:md:flex">
          <Link href={`/campaign/${data.prev.slug}`} className="inline-flex items-center gap-1.5 hover:text-text-0">
            <KeyCap>←</KeyCap> Prev
          </Link>
          <Link href={`/campaign/${data.next.slug}`} className="inline-flex items-center gap-1.5 hover:text-text-0">
            <KeyCap>→</KeyCap> Next
          </Link>
        </p>
      </div>

      {/* Header */}
      <Frame as="header" chamfer={14} className="mt-4" innerClassName="!p-5 md:!p-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-6">
          {hero === "photo" ? <div className="lg:hidden">{heroFor(false)}</div> : null}
          <div className="relative lg:col-span-7">
            <p className="eyebrow-reveal font-mono text-xs font-medium tracking-[0.12em] text-text-2 uppercase lg:pr-[248px]">{eyebrow}</p>
            <h1 id="briefing-title" tabIndex={-1} className="brief-in mt-4 outline-none lg:pr-[248px]" style={delay(60)}>
              <span className="sr-only">{data.name}</span>
              <span aria-hidden="true" className="block font-display text-[44px] leading-[0.92] font-bold tracking-[0.06em] text-balance text-text-0 uppercase md:text-[56px] lg:text-[64px]">
                {data.short}
              </span>
              {data.subtitle ? (
                <span aria-hidden="true" className="mt-2 block font-display text-xl font-semibold tracking-[0.06em] text-text-1 uppercase md:text-2xl">
                  {data.subtitle}
                </span>
              ) : null}
            </h1>
            <div className="mt-4 flex flex-wrap items-start gap-3 lg:absolute lg:top-0 lg:right-0 lg:mt-0 lg:flex-col lg:items-end">
              <Stamp size="lg" tone={complete ? "ok" : "data"} animate delayMs={420} marker="status" label={`Status: ${data.status}`}>
                {complete ? "Mission complete" : data.status}
              </Stamp>
              {data.placement ? (
                <span className="lg:-mr-3">
                  <Stamp tone="ok" animate delayMs={500} rotate={3} label={`Outcome: ${data.outcome ?? data.placement}`}>
                    {data.placement}
                  </Stamp>
                </span>
              ) : null}
            </div>
            {data.hasOneLiner ? (
              <p className="brief-in mt-4 max-w-[680px] text-[17px] leading-[1.55] text-text-0 md:text-[19px]" style={delay(120)}>
                {data.oneLiner}
              </p>
            ) : null}
            {data.note ? (
              <p role="note" className="brief-in mt-4 flex max-w-[680px] items-baseline gap-3 border border-line-strong px-4 py-3" style={delay(180)}>
                <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-data uppercase">Note</span>
                <span className="text-[15px] text-text-0">{data.note}</span>
              </p>
            ) : null}
          </div>
          <div className="hidden lg:col-span-5 lg:block">{heroFor(true)}</div>
        </div>

        <div className="brief-in mt-8" style={delay(240)}>
          <Sitrep cells={cells} />
        </div>
        <LinkRow data={data} />
        {hero !== "photo" ? <div className="mt-6 lg:hidden">{heroFor(false)}</div> : null}
      </Frame>

      {/* Body. Each section renders once; on phones the columns dissolve (display: contents)
          and `order` puts the debrief after the rail, before the attachments. */}
      <div className={`mt-12 flex flex-col gap-12 ${hasRail && (reading.length > 0 || debrief) ? "lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-6" : ""}`}>
        {reading.length > 0 || debrief ? (
          <div className={`contents lg:flex lg:flex-col lg:gap-12 ${hasRail ? "lg:col-span-7" : "lg:max-w-[calc(7/12*100%)]"}`}>
            {reading.map((section, i) => (
              <div key={i} className="order-1 lg:order-none">
                {section}
              </div>
            ))}
            {debrief ? <div className="order-3 lg:order-none">{debrief}</div> : null}
          </div>
        ) : null}
        {hasRail ? (
          <div className="contents lg:col-span-5 lg:flex lg:flex-col lg:gap-12">
            {rail.map((section, i) => (
              <div key={i} className="order-2 lg:order-none">
                {section}
              </div>
            ))}
            {attachmentSection ? <div className="order-4 lg:order-none">{attachmentSection}</div> : null}
          </div>
        ) : null}
      </div>

      <div className="mt-16">
        <MissionNav prev={data.prev} next={data.next} />
      </div>
    </main>
  );
}
