/**
 * Main menu model (client-safe types + static item config). The server fills
 * in every content-derived value via buildMenuPreviews() in menu.server.ts.
 */

import type { ReadoutRow } from "@/components/hud/Readout";

export type MenuId = "campaign" | "squads" | "loadout" | "barracks" | "comms" | "intel" | "options" | "recruiter";

/** Flavour label → plain-English tag, the recruiter's decoder (DESIGN.md §9). */
export const MENU_ITEMS: readonly { id: MenuId; label: string; plain: string; route: string; section?: string }[] = [
  { id: "campaign", label: "Campaign", plain: "Projects", route: "/campaign", section: "projects" },
  { id: "squads", label: "Squads", plain: "Experience", route: "/squads", section: "experience" },
  { id: "loadout", label: "Loadout", plain: "Skills", route: "/loadout", section: "skills" },
  { id: "barracks", label: "Barracks", plain: "About", route: "/barracks", section: "about" },
  { id: "comms", label: "Comms", plain: "Contact", route: "/comms", section: "contact" },
  { id: "intel", label: "Intel", plain: "Resume", route: "/intel" },
  { id: "options", label: "Options", plain: "Settings", route: "/options" },
  { id: "recruiter", label: "Recruiter mode", plain: "One-page", route: "/recruiter" },
];

export type PreviewVisual =
  | { kind: "photo"; src: string; alt: string; caption?: string; stamp?: string }
  | { kind: "schematic"; nodes: string[]; stack: string[] }
  | { kind: "emblem" }
  | { kind: "roster"; rows: { role: string; org: string; dates?: string; active: boolean }[] }
  | { kind: "slots"; slots: { slot: string; count: number; first?: string }[] }
  | { kind: "operator"; photo?: { src: string; alt: string }; medals: { id: string; title: string; subtitle?: string }[] }
  | { kind: "contact"; email?: string; status?: string }
  | { kind: "document"; file: string; size?: string }
  | { kind: "options" }
  | { kind: "proof"; items: string[] };

/** What Enter / click does in M2. */
export type MenuAction =
  | { type: "navigate"; href: string }
  | { type: "open"; href: string } // new tab (resume PDF)
  | { type: "options" }; // focus the live controls in the preview

export type MenuEntry = {
  id: MenuId;
  /** "01"… for primary items; undefined for the secondary RECRUITER MODE row. */
  index?: string;
  label: string;
  plain: string;
  action: MenuAction;
  description: string;
  visual: PreviewVisual;
  readout: ReadoutRow[];
  bar?: { label: string; value: number; max: number; display: string };
  cta: string;
  /** Where the CTA goes, stated plainly: "ROUTE // RECRUITER MODE › PROJECTS". */
  routeLine: string;
};

/** href for a menu action (undefined for in-panel actions). */
export function actionHref(action: MenuAction): string | undefined {
  return action.type === "options" ? undefined : action.href;
}

/* ── Return memory: Esc back to /menu lands on the screen you came from ── */
let lastMenu: MenuId | null = null;

/** Menu item that owns a route (`/campaign/dextera` → "campaign"), if any. */
export function menuIdFor(pathname: string): MenuId | undefined {
  const first = pathname.split("/")[1];
  return MENU_ITEMS.find((item) => item.route === `/${first}`)?.id;
}

export function rememberMenu(id: MenuId): void {
  lastMenu = id;
}

export function peekLastMenu(): MenuId | null {
  return lastMenu;
}

export function clearLastMenu(): void {
  lastMenu = null;
}
