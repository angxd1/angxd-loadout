import "server-only";
import { statSync } from "node:fs";
import { join } from "node:path";

/** Size of a file in /public as "65 KB"; undefined if missing or outside /public. */
export function fileSize(publicPath: string): string | undefined {
  if (!publicPath.startsWith("/") || publicPath.includes("..")) return undefined;
  try {
    const bytes = statSync(join(process.cwd(), "public", publicPath)).size;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  } catch {
    return undefined;
  }
}

/** "/Angad_Singh_Resume.pdf" → "Angad_Singh_Resume.pdf". */
export function fileName(path: string): string {
  return path.split("/").pop() ?? path;
}
