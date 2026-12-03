import raw from "@/content/content.json";
import { contentSchema, type Content, type Mission } from "./schema";

export { isFilled, filled, filledList } from "./isFilled";
export {
  splitStatus,
  shortSchool,
  placementStamp,
  displayUrl,
  missionLinks,
  shortName,
  missionSubtitle,
  slugify,
  orgParts,
  shortOrg,
  emblemMatchesSquad,
  parseDateRange,
  type MissionLink,
} from "./derive";
export type * from "./schema";

/**
 * Parsed + validated site content. Parsing at module load means a malformed
 * content.json fails `next build` instead of shipping a broken page.
 */
export const content: Content = contentSchema.parse(raw);

/** Missions in DESIGN.md §11 order: flagship first, then file order. */
export function getMissions(): Mission[] {
  return [...content.missions].sort((a, b) => Number(!!b.flagship) - Number(!!a.flagship));
}

export function getMission(slug: string): Mission | undefined {
  return content.missions.find((m) => m.slug === slug);
}
