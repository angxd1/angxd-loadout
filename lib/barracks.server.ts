import "server-only";
import { emblemMatchesSquad, filled, getMissions, shortSchool, slugify, splitStatus, type Content } from "@/lib/content";
import { availableMedia, type ResolvedMedia } from "@/lib/content/media";
import type { ReadoutRow } from "@/components/hud/Readout";

export type BarracksData = {
  name: string;
  callsign: string;
  role: string;
  intro: string;
  status?: string;
  availability?: string;
  facts: ReadoutRow[];
  photo?: ResolvedMedia;
  fieldPhoto?: ResolvedMedia;
  bio?: string;
  certs: { name: string; status?: string; target?: string }[];
  record: { label: string; value: string; detail?: string }[];
  commendations: { id: string; title: string; subtitle?: string; href?: string }[];
};

/** "McMaster University — Honours BASc …" → "Honours BASc …". */
function program(school: string): string | undefined {
  const rest = school.split(" — ").slice(1).join(" — ").trim();
  return rest || undefined;
}

/** BARRACKS (M4 brief §3.3): operator file, service record and commendations, filled values only. */
export function buildBarracks(content: Content): BarracksData {
  const { operator } = content;
  const status = filled(operator.status) ? splitStatus(operator.status) : undefined;
  const missions = getMissions();

  const facts: ReadoutRow[] = [
    filled(operator.school) ? { key: "School", value: shortSchool(operator.school) } : undefined,
    filled(operator.school) && program(operator.school) ? { key: "Program", value: program(operator.school)! } : undefined,
    filled(operator.graduation) ? { key: "Grad", value: operator.graduation } : undefined,
    filled(operator.location) ? { key: "Base", value: operator.location } : undefined,
    status?.detail ? { key: "Focus", value: status.detail } : undefined,
  ].filter((r): r is ReadoutRow => r !== undefined);

  return {
    name: operator.name,
    callsign: operator.callsign,
    role: operator.role,
    intro: `About ${operator.name}: ${filled(operator.headline) ? operator.headline : operator.role}.`,
    status: status?.headline,
    availability: filled(operator.availability) ? operator.availability : undefined,
    facts,
    photo: availableMedia([operator.photo], `Portrait of ${operator.name}`)[0],
    fieldPhoto: availableMedia([operator.fieldPhoto], operator.name)[0],
    bio: filled(operator.bio) ? operator.bio : undefined,
    certs: content.certifications
      .filter((c) => filled(c.name))
      .map((c) => ({ name: c.name, status: filled(c.status) ? c.status : undefined, target: filled(c.target) ? c.target : undefined })),
    record: content.serviceRecord
      .filter((s) => filled(s.value) && filled(s.label))
      .map((s) => ({ label: s.label, value: s.value, detail: filled(s.detail) ? s.detail : undefined })),
    commendations: content.emblems
      .filter((e) => filled(e.title))
      .map((e) => {
        const mission = missions.find((m) => filled(m.event) && m.event.toLowerCase() === e.title.toLowerCase());
        const squad = content.squads.find((s) => emblemMatchesSquad(e, s.role));
        const href = mission ? `/campaign/${mission.slug}` : squad ? `/squads#${slugify(squad.org)}` : undefined;
        return { id: e.id, title: e.title, subtitle: filled(e.subtitle) ? e.subtitle : undefined, href };
      }),
  };
}
