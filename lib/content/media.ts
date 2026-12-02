import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { filledList } from "./isFilled";

/**
 * Media paths that are filled in content.json AND exist in /public.
 * A filled path with no file is treated as a gap, so no broken image frames ship.
 */
export function availableMedia(paths: readonly string[] | undefined): string[] {
  return filledList(paths).filter((p) => p.startsWith("/") && existsSync(join(process.cwd(), "public", p)));
}
