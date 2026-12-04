/**
 * qa:readme-shots — the only committed screenshots: docs/screenshots/ for the
 * README. Production build, API unset (offline state, no mocked lobby data,
 * no fake counts), real content, animations settled. JPEG so each stays
 * well under 300 KB. Usage: npm run build && npm run qa:readme-shots
 */
import { spawn } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Browser } from "@playwright/test";
import { BOOTED_KEY } from "./routes";

const PORT = 3300;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = join(process.cwd(), "docs", "screenshots");

const DESKTOP = { width: 1440, height: 900, deviceScaleFactor: 1 };
const PHONE = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

const SHOTS: { name: string; path: string; device: "desktop" | "phone" }[] = [
  { name: "menu-desktop", path: "/menu", device: "desktop" },
  { name: "title-desktop", path: "/", device: "desktop" },
  { name: "briefing-dextera-desktop", path: "/campaign/dextera", device: "desktop" },
  { name: "loadout-desktop", path: "/loadout", device: "desktop" },
  { name: "barracks-desktop", path: "/barracks", device: "desktop" },
  { name: "comms-offline-desktop", path: "/comms", device: "desktop" },
  { name: "not-found-desktop", path: "/campaign/not-a-mission", device: "desktop" },
  { name: "menu-phone", path: "/menu", device: "phone" },
  { name: "briefing-dextera-phone", path: "/campaign/dextera", device: "phone" },
  { name: "recruiter-phone", path: "/recruiter", device: "phone" },
];

async function waitForServer(url: string) {
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Server did not start at ${url}`);
}

async function shoot(browser: Browser, shot: (typeof SHOTS)[number]) {
  const ctx = await browser.newContext(shot.device === "desktop" ? { viewport: DESKTOP, deviceScaleFactor: 1 } : { viewport: PHONE, ...PHONE });
  await ctx.addInitScript((key) => {
    try {
      localStorage.setItem(key, "1");
    } catch {
      // ignore
    }
  }, BOOTED_KEY);
  const page = await ctx.newPage();
  await page.goto(`${BASE}${shot.path}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1800); // stamps, stat bars, fades and the 6s offline check settle
  const file = join(OUT, `${shot.name}.jpg`);
  await page.screenshot({ path: file, type: "jpeg", quality: 82 });
  const kb = Math.round((await stat(file)).size / 1024);
  console.log(`✓ ${shot.name}.jpg ${kb} KB`);
  if (kb > 300) throw new Error(`${shot.name} is ${kb} KB (limit 300)`);
  await ctx.close();
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const server = spawn("npx", ["next", "start", "-p", String(PORT), "-H", "127.0.0.1"], { stdio: "ignore", env: { ...process.env, NEXT_PUBLIC_API_URL: "" } });
  try {
    await waitForServer(`${BASE}/recruiter`);
    const browser = await chromium.launch();
    for (const shot of SHOTS) await shoot(browser, shot);
    await browser.close();
  } finally {
    server.kill();
  }
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
