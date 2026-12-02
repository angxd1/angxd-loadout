import { ChipList } from "@/components/hud/Chip";
import { Frame } from "@/components/hud/Frame";
import { Label } from "@/components/hud/Label";
import { SectionHeading } from "@/components/hud/SectionHeading";
import { filled, filledList, type Content } from "@/lib/content";

/** Our own slot names (DESIGN.md §11 CREATE-A-CLASS), paired with plain labels from content. */
const SLOTS = [
  ["primary", "Primary"],
  ["secondary", "Secondary"],
  ["cloudSupport", "Cloud support"],
  ["tactical", "Tactical"],
  ["perks", "Perks"],
] as const;

export function skillGroups(loadout: Content["loadout"]) {
  return SLOTS.map(([key, slot]) => ({ key, slot, label: loadout[key].label, items: filledList(loadout[key].items) })).filter(
    (g) => g.items.length > 0,
  );
}

export function SkillsSection({ content, index }: { content: Content; index: number }) {
  const groups = skillGroups(content.loadout);
  const certs = content.certifications.filter((c) => filled(c.name));
  return (
    <section aria-labelledby="skills" id="skills-section" className="scroll-mt-20">
      <SectionHeading index={index} title="Skills" id="skills" />
      <div className="grid gap-6 md:grid-cols-2">
        {groups.map((g, i) => (
          <Frame key={g.key} className={i === groups.length - 1 && groups.length % 2 === 1 ? "md:col-span-2" : ""}>
            <h3 className="mb-4">
              <Label>{g.slot}</Label>
              {g.label.toLowerCase() !== g.slot.toLowerCase() ? (
                <>
                  <span className="font-mono text-xs text-text-2"> {"// "}</span>
                  <span className="text-[15px] font-medium text-text-0">{g.label}</span>
                </>
              ) : null}
            </h3>
            <ChipList items={g.items} label={g.label} />
          </Frame>
        ))}
      </div>
      {certs.length > 0 ? (
        <ul className="mt-6 space-y-1">
          {certs.map((c) => (
            <li key={c.name} className="font-mono text-xs tracking-[0.04em] text-text-1">
              <span className="text-text-2">CERT // </span>
              {c.name}
              {filled(c.status) ? <span className="text-accent"> — {c.status}</span> : null}
              {filled(c.target) ? <span className="text-text-2"> · Target {c.target}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
