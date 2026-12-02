/**
 * qa:shots — full-page screenshots of every route at 1440×900 and 390×844
 * against a local production build. Output: qa/screenshots/<milestone>/.
 * Usage: npm run qa:shots [-- m1]   (defaults to $QA_MILESTONE or "m1")
 */
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Page } from "@playwright/test";
import { QA_BASE_URL, QA_PORT, ROUTES, VIEWPORTS } from "./routes";

const milestone = process.argv[2] ?? process.env.QA_MILESTONE ?? "m1";
const outDir = join(process.cwd(), "qa", "screenshots", milestone);

async function waitForServer(url: string, timeoutMs = 60_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Server did not start at ${url}`);
}

/** Scroll through the page so lazy images load, then wait until every <img> has decoded. */
async function loadLazyImages(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    await Promise.all(
      Array.from(document.images).map((img) =>
        img.complete ? Promise.resolve() : new Promise((r) => img.addEventListener("load", r, { once: true })),
      ),
    );
    window.scrollTo(0, 0);
  });
}

function slug(route: string) {
  return route === "/" ? "home" : route.replace(/^\//, "").replace(/\//g, "_");
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const server = spawn("npx", ["next", "start", "-p", String(QA_PORT), "-H", "127.0.0.1"], { stdio: "ignore" });
  try {
    await waitForServer(`${QA_BASE_URL}/recruiter`);
    const browser = await chromium.launch();
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: "reduce" });
      const page = await context.newPage();
      for (const route of ROUTES) {
        await page.goto(`${QA_BASE_URL}${route}`, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        const base = join(outDir, `${slug(route)}-${vp.name}-${vp.width}`);
        await page.screenshot({ path: `${base}-fold.png` });
        await loadLazyImages(page);
        await page.screenshot({ path: `${base}-full.png`, fullPage: true });
        console.log(`✓ ${route} @ ${vp.width}×${vp.height}`);
      }
      await context.close();
    }
    await browser.close();
    console.log(`Screenshots → ${outDir}`);
  } finally {
    server.kill();
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
