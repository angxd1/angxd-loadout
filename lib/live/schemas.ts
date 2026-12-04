import { z } from "zod";

/** Shapes the live API returns. Anything that fails these counts as offline (M5 brief §2.2). */
const count = z.number().int().nonnegative();

export const PresenceSchema = z.object({ online: count });
export type Presence = z.infer<typeof PresenceSchema>;

export const StatsSchema = z.object({
  visits: count,
  missions: z.record(z.string(), count),
  since: z.iso.datetime().optional(),
});
export type Stats = z.infer<typeof StatsSchema>;

export const LobbyMessageSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  message: z.string().min(1),
  createdAt: z.iso.datetime(),
});
export type LobbyMessage = z.infer<typeof LobbyMessageSchema>;

export const LobbyListSchema = z.object({ messages: z.array(LobbyMessageSchema) });
export const LobbyPostSchema = z.object({ message: LobbyMessageSchema });

export const ErrorBodySchema = z.object({
  error: z.string(),
  field: z.string().optional(),
  reason: z.string().optional(),
  retryAfter: z.number().int().positive().optional(),
});
export type ErrorBody = z.infer<typeof ErrorBodySchema>;
