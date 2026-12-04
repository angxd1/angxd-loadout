import Image from "next/image";
import { BackKey } from "@/components/hud/BackKey";
import { BriefSection } from "@/components/hud/BriefSection";
import { Brackets } from "@/components/hud/Brackets";
import { Commendation } from "@/components/hud/Commendation";
import { Emblem } from "@/components/hud/Emblem";
import { Frame } from "@/components/hud/Frame";
import { GoLink } from "@/components/hud/GoLink";
import { Readout } from "@/components/hud/Readout";
import { ScreenHeader } from "@/components/hud/ScreenHeader";
import { StatusChip } from "@/components/recruiter/StatusChip";
import { ClassifiedSection } from "./ClassifiedSection";
import type { BarracksData } from "@/lib/barracks.server";

const pad2 = (n: number) => String(n).padStart(2, "0");

function Photo({ src, alt, sizes, priority, tag, className }: { src: string; alt: string; sizes: string; priority?: boolean; tag?: string; className: string }) {
  return (
    <div className={`chamfer-10 relative overflow-hidden bg-bg-0 ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover object-[50%_30%] ${priority ? "" : "fade-in"}`} />
      <div aria-hidden="true" className="absolute inset-0 bg-bg-0/25" />
      <div aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgb(0_0_0/0.18)_0_1px,transparent_1px_3px)]" />
      <span aria-hidden="true" className="absolute top-1.5 left-1.5 h-2 w-2 border-t-2 border-l-2 border-text-0/70" />
      <span aria-hidden="true" className="absolute right-1.5 bottom-1.5 h-2 w-2 border-r-2 border-b-2 border-text-0/70" />
      {tag ? <span className="absolute bottom-0 left-0 bg-bg-0/80 px-2 py-1 font-mono text-[11px] tracking-[0.08em] text-text-1 uppercase">{tag}</span> : null}
    </div>
  );
}

const linkClass = "inline-flex min-h-10 items-center gap-2 border border-line-strong px-4 font-mono text-xs font-medium tracking-[0.08em] text-text-1 uppercase transition-colors duration-[120ms] hover:bg-bg-2 hover:text-text-0 focus-visible:border-accent";

/**
 * BARRACKS (M4 brief §3.3): operator file, service record ledger (values
 * verbatim from content), data-drawn commendations and the bio. A reading
 * screen: server-rendered, Tab through links, Esc back to the menu.
 */
export function BarracksScreen({ data }: { data: BarracksData }) {
  const { record, commendations, bio, fieldPhoto, photo, certs } = data;
  const historyLink = (
    <GoLink href="/squads" className={linkClass}>
      Full service history <span className="text-accent">›</span> Squads
    </GoLink>
  );

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-6 md:pt-12 lg:px-8">
      <BackKey />
      <ScreenHeader title="Barracks" plain="About" owner={data.name} intro={data.intro} />

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Operator file */}
        <Frame as="section" label={`Operator file // ${data.callsign}`} chamfer={14} className="brief-in lg:sticky lg:top-[88px] lg:col-span-4 lg:self-start" innerClassName="sm:!p-8">
          <div className="flex gap-4 lg:block">
            {photo ? (
              <Photo src={photo.src} alt={photo.alt} sizes="(min-width: 1024px) 380px, 128px" priority className="aspect-square w-32 shrink-0 lg:w-full" />
            ) : (
              <div className="chamfer-10 hud-grid flex aspect-square w-32 shrink-0 items-center justify-center bg-bg-0 lg:w-full">
                <Emblem size={120} />
              </div>
            )}
            <div className="min-w-0 lg:mt-6">
              <h2 className="font-display text-[28px] leading-none font-bold tracking-[0.04em] text-text-0 uppercase lg:text-[40px]">{data.name}</h2>
              <p className="mt-2 font-mono text-xs tracking-[0.08em] text-text-2 uppercase">
                Callsign {"// "}
                {data.callsign}
              </p>
              <p className="mt-2 font-display text-lg leading-tight font-semibold tracking-[0.06em] text-text-1 uppercase lg:text-xl">{data.role}</p>
            </div>
          </div>
          {data.status ? (
            <div className="mt-4">
              <StatusChip>{data.status}</StatusChip>
            </div>
          ) : null}
          {data.availability ? <p className="mt-2 text-sm leading-relaxed text-text-1">{data.availability}</p> : null}
          {data.facts.length > 0 ? <Readout rows={data.facts} wrap className="mt-5" /> : null}
          {certs.length > 0 ? (
            <div className="mt-6">
              <BriefSection flavour="Training" plain="Certification" id="training">
                <ul className="space-y-2">
                  {certs.map((c) => (
                    <li key={c.name}>
                      <p className="font-display text-lg leading-tight font-semibold tracking-[0.04em] text-text-0 uppercase">{c.name}</p>
                      {c.status || c.target ? (
                        <p className="mt-1 font-mono text-[11px] tracking-[0.08em] uppercase">
                          {c.status ? <span className="text-data">{c.status}</span> : null}
                          {c.target ? <span className="text-text-2">{c.status ? " · " : ""}Target {c.target}</span> : null}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </BriefSection>
            </div>
          ) : null}
        </Frame>

        <div className="flex flex-col gap-10 lg:col-span-8">
          {record.length > 0 ? (
            <BriefSection flavour="Service record" plain="By the numbers" id="service-record">
              <ol className="divide-y divide-line border-y border-line">
                {record.map((r, i) => (
                  <li
                    key={r.label}
                    className="brief-in grid min-h-16 grid-cols-[24px_88px_1fr] items-center gap-x-3 py-3 md:grid-cols-[32px_128px_1fr] md:gap-x-4"
                    style={{ ["--d" as string]: `${120 + i * 40}ms` }}
                  >
                    <span aria-hidden="true" className="font-mono text-[11px] text-text-2">
                      {pad2(i + 1)}
                    </span>
                    <span className="value-reveal font-mono text-[28px] leading-none font-medium text-data tabular-nums md:text-[32px]">{r.value}</span>
                    <span className="min-w-0">
                      <span className="block font-display text-lg leading-tight font-semibold tracking-[0.04em] text-text-0 uppercase md:text-xl">{r.label}</span>
                      {r.detail ? <span className="mt-0.5 block text-sm leading-snug text-text-2">{r.detail}</span> : null}
                    </span>
                  </li>
                ))}
              </ol>
            </BriefSection>
          ) : null}

          {commendations.length > 0 ? (
            <BriefSection flavour="Commendations" plain="Achievements" id="commendations">
              <ul className={`grid gap-4 ${commendations.length >= 3 ? "grid-cols-3" : "grid-cols-[repeat(auto-fill,200px)]"}`}>
                {commendations.map((c, i) => {
                  const body = (
                    <>
                      <span style={{ ["--d" as string]: `${300 + i * 80}ms` }} className="block">
                        <Commendation id={c.id} title={c.title} subtitle={c.subtitle} className="h-[72px] w-[72px] md:h-24 md:w-24" />
                      </span>
                      <span className="mt-3 block font-display text-base leading-tight font-bold tracking-[0.06em] text-text-0 uppercase md:text-xl">{c.title}</span>
                      {c.subtitle ? <span className="mt-1 block font-mono text-[11px] tracking-[0.08em] text-text-2 uppercase">{c.subtitle}</span> : null}
                    </>
                  );
                  return (
                    <li key={c.id}>
                      {c.href ? (
                        <GoLink href={c.href} className="group/com relative flex flex-col items-center p-3 text-center focus-visible:outline-none">
                          {body}
                          <span className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[180ms] group-hover/com:opacity-100 group-focus-visible/com:opacity-100">
                            <Brackets active size={10} offset={0} />
                          </span>
                        </GoLink>
                      ) : (
                        <div className="flex flex-col items-center p-3 text-center">{body}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </BriefSection>
          ) : null}

          {bio ? (
            <BriefSection flavour="Dossier" plain="My story" id="dossier">
              <div className={fieldPhoto ? "grid gap-6 md:grid-cols-8" : ""}>
                <div className={fieldPhoto ? "md:col-span-5" : ""}>
                  <p className="max-w-[680px] text-[15px] leading-relaxed text-text-1 lg:text-[17px]">{bio}</p>
                  <div className="mt-6">{historyLink}</div>
                </div>
                {fieldPhoto ? (
                  <Photo
                    src={fieldPhoto.src}
                    alt={fieldPhoto.alt}
                    sizes="(min-width: 1024px) 300px, 100vw"
                    tag={fieldPhoto.caption ? `ATT-01 // ${fieldPhoto.caption}` : "ATT-01"}
                    className="aspect-square w-full max-w-[342px] md:col-span-3"
                  />
                ) : null}
              </div>
            </BriefSection>
          ) : (
            <div>{historyLink}</div>
          )}

          <ClassifiedSection name={data.name} />
        </div>
      </div>
    </main>
  );
}
