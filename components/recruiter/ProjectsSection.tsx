import { ChipList } from "@/components/hud/Chip";
import { Label } from "@/components/hud/Label";
import { SectionHeading } from "@/components/hud/SectionHeading";
import { filled, filledList, type Mission } from "@/lib/content";
import { ProjectCard } from "./ProjectCard";

/** Projects split by content density: full cards (with a one-liner) and compact rows (name + stack only). */
export function splitMissions(missions: Mission[]) {
  const full = missions.filter((m) => filled(m.oneLiner));
  const compact = missions.filter((m) => !filled(m.oneLiner) && filledList(m.stack).length > 0);
  return { full, compact };
}

export function ProjectsSection({ missions, index }: { missions: Mission[]; index: number }) {
  const { full, compact } = splitMissions(missions);
  const [flagship, ...rest] = full;
  return (
    <section aria-labelledby="projects" id="projects-section" className="scroll-mt-20">
      <SectionHeading index={index} title="Projects" id="projects" />
      <div className="grid gap-6 lg:grid-cols-3">
        {flagship ? <ProjectCard mission={flagship} figure={1} flagship={!!flagship.flagship} /> : null}
        {rest.map((m, i) => (
          <ProjectCard key={m.slug} mission={m} figure={i + 2} />
        ))}
      </div>

      {compact.length > 0 ? (
        <div className="mt-8">
          <Label>{"// Additional ops"}</Label>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {compact.map((m) => (
              <li key={m.slug} className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:gap-6">
                <div className="flex items-baseline gap-3 md:w-64 md:shrink-0">
                  {filled(m.codename) ? <Label>{m.codename}</Label> : null}
                  <h3 className="font-display text-2xl font-bold tracking-[0.04em] text-text-0 uppercase">{m.name}</h3>
                </div>
                <ChipList items={filledList(m.stack)} label={`${m.name} tech stack`} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
