import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { contentSchema } from "../lib/content/schema";
import { isFilled } from "../lib/content/isFilled";

const file = resolve(process.cwd(), "content/content.json");
const result = contentSchema.safeParse(JSON.parse(readFileSync(file, "utf8")));

if (!result.success) {
  console.error("✗ content.json failed schema validation:\n");
  for (const issue of result.error.issues) {
    console.error(`  • ${issue.path.join(".") || "(root)"} — ${issue.message}`);
  }
  process.exit(1);
}

// Informational: count unfilled leaf strings so gaps are visible in CI logs.
let gaps = 0;
const walk = (v: unknown): void => {
  if (typeof v === "string") gaps += isFilled(v) ? 0 : 1;
  else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === "object") Object.values(v).forEach(walk);
};
walk(result.data);

console.log(`✓ content.json is valid (${gaps} unfilled field${gaps === 1 ? "" : "s"} will be hidden).`);
