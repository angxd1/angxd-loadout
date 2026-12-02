import "server-only";
import { statSync } from "node:fs";
import { join } from "node:path";
import type { ReadoutRow } from "@/components/hud/Readout";
import { filled, filledList, getMissions, placementStamp, shortSchool, splitStatus, displayUrl, type Content } from "@/lib/content";
import { availableMedia } from "@/lib/content/media";
import { SCREEN_LIVE } from "@/lib/flags";
import { MENU_ITEMS, type MenuAction, type MenuEntry, type MenuId, type PreviewVisual } from "@/lib/menu";

/** Readout rows with unfilled values dropped, so nothing empty ever renders. */
function rows(...candidates: (ReadoutRow | false | undefined)[]): ReadoutRow[] {
  return candidates.filter((r): r is ReadoutRow => !!r && filled(r.value));
}

const pad2 = (n: number) => String(n).padStart(2, "0");
const upper = (s: string) => s.toUpperCase();

/** "Dextera — Smart-Glove Rehab Platform" → "Dextera". */
const shortName = (name: string) => (name.split(" — ")[0] ?? name).trim();

const SLOT_NAMES = [
  ["primary", "Primary"],
  ["secondary", "Secondary"],
  ["cloudSupport", "Cloud support"],
  ["tactical", "Tactical"],
  ["perks", "Perks"],
] as const;

function fileSize(publicPath: string): string | undefined {
  if (!publicPath.startsWith("/") || publicPath.includes("..")) return undefined;
  try {
    const bytes = statSync(join(process.cwd(), "public", publicPath)).size;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  } catch {
    return undefined;
  }
}

function sectionAction(id: MenuId, route: string, section?: string): MenuAction {
  const live = id in SCREEN_LIVE && SCREEN_LIVE[id as keyof typeof SCREEN_LIVE];
  return { type: "navigate", href: live || !section ? route : `/recruiter#${section}-section` };
}

function routeLine(id: MenuId, route: string, plain: string): string {
  const live = id in SCREEN_LIVE && SCREEN_LIVE[id as keyof typeof SCREEN_LIVE];
  return live ? `Route // ${route}` : `Route // Recruiter mode › ${plain}`;
}

/**
 * Builds every main-menu entry from content.json (M2 brief §4.5). Runs on the
 * server and returns plain JSON. Items with nothing to show are dropped and
 * the rest are renumbered.
 */
export function buildMenuPreviews(content: Content): MenuEntry[] {
  const { operator } = content;
  const firstName = operator.name.split(" ")[0] ?? operator.name;
  const status = filled(operator.status) ? splitStatus(operator.status).headline : undefined;
  const missions = getMissions().filter((m) => filled(m.name));
  const flagship = missions[0];
  const squads = content.squads;
  const activeSquads = squads.filter((s) => s.status === "ACTIVE");
  const slots = SLOT_NAMES.map(([key, slot]) => ({ slot, items: filledList(content.loadout[key].items) })).filter((s) => s.items.length > 0);
  const links = operator.links;
  const contactAvailable = [links.email, links.github, links.linkedin].some((l) => filled(l));

  const entries: (Omit<MenuEntry, "index"> | null)[] = MENU_ITEMS.map(({ id, label, plain, route, section }) => {
    const base = { id, label, plain };
    const action = sectionAction(id, route, section);
    const line = routeLine(id, route, plain);
    switch (id) {
      case "campaign": {
        if (!flagship) return null;
        const media = availableMedia(flagship.media, `${flagship.name} photo`)[0];
        const stamp = placementStamp(flagship.outcome);
        const visual: PreviewVisual = media
          ? { kind: "photo", src: media.src, alt: media.alt, caption: media.caption, stamp }
          : filledList(flagship.architecture).length + filledList(flagship.stack).length > 0
            ? { kind: "schematic", nodes: filledList(flagship.architecture), stack: filledList(flagship.stack) }
            : { kind: "emblem" };
        const complete = missions.filter((m) => m.status === "COMPLETE").length;
        return {
          ...base,
          action,
          description: `Projects as missions: ${missions.length} builds, flagship first.`,
          visual,
          readout: rows(
            { key: "Flagship", value: shortName(flagship.name) },
            stamp && filled(flagship.event) ? { key: "Result", value: `${stamp} @ ${flagship.event}`, tone: "data" } : undefined,
          ),
          bar: { label: "Complete", value: complete, max: missions.length, display: `${complete} / ${missions.length}` },
          cta: "Open projects",
          routeLine: line,
        };
      }
      case "squads": {
        if (squads.length === 0) return null;
        const bases = [...new Set(squads.map((s) => s.location).filter(filled))];
        const baseText = bases.length > 2 ? `${bases.slice(0, 2).join(" · ")} +${bases.length - 2}` : bases.join(" · ");
        return {
          ...base,
          action,
          description: `Experience and teams: ${squads.length} roles, ${activeSquads.length} active now.`,
          visual: {
            kind: "roster",
            rows: squads.slice(0, 4).map((s) => ({
              role: s.role,
              org: s.org,
              dates: filled(s.dates) ? s.dates : undefined,
              active: s.status === "ACTIVE",
            })),
          },
          readout: rows(
            { key: "Roles", value: pad2(squads.length), tone: "data" },
            { key: "Active", value: pad2(activeSquads.length), tone: "data" },
            { key: "Bases", value: baseText },
          ),
          cta: "Open experience",
          routeLine: line,
        };
      }
      case "loadout": {
        if (slots.length === 0) return null;
        const cert = content.certifications.find((c) => filled(c.name));
        const primary = slots.find((s) => s.slot === "Primary");
        const cloud = slots.find((s) => s.slot === "Cloud support");
        return {
          ...base,
          action,
          description: "Skills as a loadout: languages, frameworks, cloud and tools.",
          visual: { kind: "slots", slots: slots.map((s) => ({ slot: s.slot, count: s.items.length, first: s.items[0] })) },
          readout: rows(
            primary ? { key: "Primary", value: primary.items.slice(0, 3).join(" · ") } : undefined,
            cloud ? { key: "Cloud", value: cloud.items.slice(0, 3).join(" · ") } : undefined,
            cert ? { key: "Cert", value: filled(cert.status) ? `${cert.name} — ${cert.status}` : cert.name } : undefined,
          ),
          cta: "Open skills",
          routeLine: line,
        };
      }
      case "barracks": {
        const photo = availableMedia([operator.photo], `Portrait of ${operator.name}`)[0];
        return {
          ...base,
          action,
          description: `About ${firstName}: background, service record and achievements.`,
          visual: {
            kind: "operator",
            photo: photo ? { src: photo.src, alt: photo.alt } : undefined,
            medals: content.emblems
              .filter((e) => filled(e.title))
              .slice(0, 3)
              .map((e) => ({ id: e.id, title: e.title, subtitle: filled(e.subtitle) ? e.subtitle : undefined })),
          },
          readout: rows(
            filled(operator.school) ? { key: "School", value: shortSchool(operator.school) } : undefined,
            { key: "Grad", value: operator.graduation },
            { key: "Base", value: operator.location },
          ),
          cta: "Open about",
          routeLine: line,
        };
      }
      case "comms": {
        if (!contactAvailable) return null;
        return {
          ...base,
          action,
          description: filled(links.email) ? "Get in touch. Email is fastest." : "Get in touch.",
          visual: { kind: "contact", email: filled(links.email) ? links.email : undefined, status },
          readout: rows(
            filled(links.email) ? { key: "Email", value: links.email, href: `mailto:${links.email}` } : undefined,
            filled(links.github) ? { key: "GitHub", value: displayUrl(links.github), href: links.github } : undefined,
            filled(links.linkedin) ? { key: "LinkedIn", value: displayUrl(links.linkedin), href: links.linkedin } : undefined,
          ),
          cta: "Open contact",
          routeLine: line,
        };
      }
      case "intel": {
        if (!filled(links.resume)) return null;
        const file = links.resume.split("/").pop() ?? links.resume;
        const size = fileSize(links.resume);
        return {
          ...base,
          action: SCREEN_LIVE.intel ? action : { type: "open", href: links.resume },
          description: `${firstName}'s resume as a PDF. Opens in a new tab.`,
          visual: { kind: "document", file, size },
          readout: rows(
            { key: "File", value: file },
            size ? { key: "Size", value: size, tone: "data" } : undefined,
            status ? { key: "Status", value: status } : undefined,
          ),
          cta: "Open resume ↗",
          routeLine: SCREEN_LIVE.intel ? line : "Route // PDF · new tab",
        };
      }
      case "options":
        return {
          ...base,
          action: SCREEN_LIVE.options ? action : { type: "options" },
          description: "Sound and boot settings. Motion follows your system setting.",
          visual: { kind: "options" },
          readout: rows({ key: "Controls", value: "Keyboard · Mouse · Touch" }),
          cta: "Edit settings",
          routeLine: SCREEN_LIVE.options ? line : "Route // This panel",
        };
      case "recruiter":
        return {
          ...base,
          action: { type: "navigate", href: "/recruiter" },
          description: "The same content on one plain page. No sound, no animation.",
          visual: { kind: "proof", items: filledList(operator.proofBar) },
          readout: rows(
            { key: "Name", value: operator.name },
            { key: "Role", value: operator.role },
            status ? { key: "Status", value: status } : undefined,
          ),
          cta: "Open recruiter mode",
          routeLine: "Route // /recruiter",
        };
    }
  });

  let n = 0;
  return entries
    .filter((e): e is Omit<MenuEntry, "index"> => e !== null)
    .map((e) => ({ ...e, index: e.id === "recruiter" ? undefined : pad2(++n) }));
}

/** Ticker lines (M2 brief §7), uppercase, filtered to filled values only. */
export function buildTickerLines(content: Content): string[] {
  const { operator } = content;
  const lines: string[] = [];
  if (filled(operator.status)) lines.push(`Status // ${splitStatus(operator.status).headline}`);
  lines.push(...filledList(operator.proofBar));
  for (const s of content.squads.filter((q) => q.status === "ACTIVE")) lines.push(`Now // ${s.role}, ${s.org}`);
  for (const c of content.certifications.filter((x) => filled(x.name))) {
    const target = filled(c.target) ? ` (target ${c.target})` : "";
    lines.push(`Cert // ${c.name}${filled(c.status) ? ` — ${c.status}` : ""}${target}`);
  }
  const missionCount = getMissions().filter((m) => filled(m.name)).length;
  if (missionCount > 0) lines.push(`Missions // ${missionCount} on file`);
  return lines.map(upper);
}
