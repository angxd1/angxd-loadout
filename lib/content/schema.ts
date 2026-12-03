import { z } from "zod";

/**
 * Schema for content/content.json. Fields may hold "TODO…" placeholders —
 * the schema accepts them; rendering code filters them with isFilled().
 */

const text = z.string();
const status = z.enum(["ACTIVE", "COMPLETE", "IN PROGRESS", "CLASSIFIED"]);

/** A media slot: a bare path (gets a generic alt) or a path with alt text and an optional caption. */
export const mediaItemSchema = z.union([
  text,
  z.object({ src: text, alt: z.string().min(1), caption: text.optional() }),
]);

export const linksSchema = z.object({
  email: text,
  github: text,
  linkedin: text,
  resume: text,
  site: text,
});

export const operatorSchema = z.object({
  name: z.string().min(1),
  callsign: z.string().min(1),
  role: z.string().min(1),
  headline: text.optional(),
  school: text,
  graduation: text,
  location: text,
  timezone: text,
  status: text,
  /** Term length, places and relocation, shown under the status chip. */
  availability: text.optional(),
  proofBar: z.array(text),
  bio: text,
  /** Month and year the resume PDF was last updated, shown on INTEL when filled. */
  resumeUpdated: text.optional(),
  photo: text,
  /** A second, candid photo (e.g. speaking) shown in About. */
  fieldPhoto: mediaItemSchema.optional(),
  links: linksSchema,
});

export const serviceRecordSchema = z.object({
  label: text,
  value: text,
  detail: text.optional(),
});

export const emblemSchema = z.object({
  id: z.string().min(1),
  title: text,
  subtitle: text.optional(),
});

export const missionLinksSchema = z.object({
  code: text.optional(),
  demo: text.optional(),
  devpost: text.optional(),
});

export const missionSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  codename: text,
  name: z.string().min(1),
  oneLiner: text.optional(),
  status: status,
  flagship: z.boolean().optional(),
  event: text.optional(),
  outcome: text.optional(),
  squad: text.optional(),
  /** What Angad personally owned on the project. */
  role: text.optional(),
  teammates: z.array(text).optional(),
  objective: text.optional(),
  stack: z.array(text),
  execution: z.array(text).optional(),
  architecture: z.array(text).optional(),
  debrief: text.optional(),
  note: text.optional(),
  /** Guidance for whoever edits copy. Never rendered. */
  _editorNote: text.optional(),
  media: z.array(mediaItemSchema).optional(),
  links: missionLinksSchema.optional(),
});

export const squadSchema = z.object({
  org: z.string().min(1),
  role: z.string().min(1),
  dates: text,
  location: text.optional(),
  status: status,
  bullets: z.array(text),
});

const loadoutSlotSchema = z.object({ label: text, items: z.array(text) });

export const loadoutSchema = z.object({
  primary: loadoutSlotSchema,
  secondary: loadoutSlotSchema,
  cloudSupport: loadoutSlotSchema,
  tactical: loadoutSlotSchema,
  perks: loadoutSlotSchema,
});

export const certificationSchema = z.object({ name: text, status: text, target: text.optional() });

export const contentSchema = z.object({
  _notes: z.string().optional(),
  operator: operatorSchema,
  serviceRecord: z.array(serviceRecordSchema),
  emblems: z.array(emblemSchema),
  missions: z.array(missionSchema).refine(
    (ms) => new Set(ms.map((m) => m.slug)).size === ms.length,
    "mission slugs must be unique",
  ),
  squads: z.array(squadSchema),
  loadout: loadoutSchema,
  certifications: z.array(certificationSchema),
});

export type Content = z.infer<typeof contentSchema>;
export type Operator = z.infer<typeof operatorSchema>;
export type Mission = z.infer<typeof missionSchema>;
export type Squad = z.infer<typeof squadSchema>;
export type ServiceRecordItem = z.infer<typeof serviceRecordSchema>;
export type MediaItem = z.infer<typeof mediaItemSchema>;
export type Emblem = z.infer<typeof emblemSchema>;
export type Loadout = z.infer<typeof loadoutSchema>;
