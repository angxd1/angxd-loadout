import { Frame } from "@/components/hud/Frame";
import { SectionHeading } from "@/components/hud/SectionHeading";
import { filled, filledList, type Squad } from "@/lib/content";

function StatusTag({ status }: { status: Squad["status"] }) {
  const active = status === "ACTIVE";
  return (
    <span className={`inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.08em] uppercase ${active ? "text-ok" : "text-text-2"}`}>
      {active ? <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ok" /> : null}
      {active ? "Active" : "Complete"}
    </span>
  );
}

export function ExperienceSection({ squads, index }: { squads: Squad[]; index: number }) {
  return (
    <section aria-labelledby="experience" id="experience-section" className="scroll-mt-20">
      <SectionHeading index={index} title="Experience" id="experience" />
      <ol className="space-y-4">
        {squads.map((s) => {
          const bullets = filledList(s.bullets);
          return (
            <li key={`${s.org}-${s.role}`}>
              <Frame as="article">
                <div className="grid gap-3 md:grid-cols-12 md:gap-6">
                  <div className="md:col-span-8">
                    <h3 className="font-display text-2xl leading-tight font-semibold tracking-[0.04em] text-text-0 uppercase">{s.role}</h3>
                    <p className="mt-1 font-medium text-text-0">{s.org}</p>
                    {bullets.length > 0 ? (
                      <ul className="mt-3 space-y-1.5">
                        {bullets.map((b) => (
                          <li key={b} className="flex gap-2 text-[15px] leading-relaxed text-text-1">
                            <span aria-hidden="true" className="text-line-strong">›</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  <div className="order-first flex flex-wrap items-center gap-x-4 gap-y-1 md:order-none md:col-span-4 md:flex-col md:items-end md:gap-2 md:text-right">
                    {filled(s.dates) ? (
                      <span className="font-mono text-xs tracking-[0.08em] text-data uppercase">{s.dates}</span>
                    ) : null}
                    {filled(s.location) ? <span className="text-sm text-text-2">{s.location}</span> : null}
                    <StatusTag status={s.status} />
                  </div>
                </div>
              </Frame>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
