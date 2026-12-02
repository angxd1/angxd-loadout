/**
 * qa:shots — screenshots against a local production build, at 1440×900 and
 * 390×844. Output: qa/screenshots/<milestone>/.
 * Usage: npm run qa:shots [-- m3]   (defaults to $QA_MILESTONE or "m3")
 */
import { spawn } from "node:child_process";
import { join } from "node:path";
import { chromium, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { BOOTED_KEY, MISSION_SLUGS, QA_BASE_URL, QA_PORT, VIEWPORTS } from "./routes";

const milestone = process.argv[2] ?? process.env.QA_MILESTONE ?? "m3";
const outDir = join(process.cwd(), "qa", "screenshots", milestone);

type Viewport = (typeof VIEWPORTS)[number];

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
    // Only rendered images: a lazy image inside a display:none block never loads.
    const visible = Array.from(document.images).filter((img) => img.offsetParent !== null);
    await Promise.all(
      visible.map((img) =>
        img.complete
          ? Promise.resolve()
          : Promise.race([
              new Promise((r) => img.addEventListener("load", r, { once: true })),
              new Promise((r) => setTimeout(r, 5000)),
            ]),
      ),
    );
    window.scrollTo(0, 0);
  });
}

async function newContext(browser: Browser, vp: Viewport, opts: { booted?: boolean; reduced?: boolean } = {}) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    reducedMotion: opts.reduced ? "reduce" : "no-preference",
    hasTouch: vp.name === "phone",
    isMobile: vp.name === "phone",
  });
  if (opts.booted) {
    await context.addInitScript((key) => {
      try {
        localStorage.setItem(key, "1");
      } catch {
        // ignore
      }
    }, BOOTED_KEY);
  }
  return context;
}

async function open(context: BrowserContext, path: string) {
  const page = await context.newPage();
  await page.goto(`${QA_BASE_URL}${path}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function shot(page: Page, name: string, full = false) {
  if (full) {
    await loadLazyImages(page);
    // Let entrance animations (fade-ins, stamps) finish before stitching a full page.
    await page.waitForTimeout(800);
  }
  await page.screenshot({ path: join(outDir, `${name}.png`), fullPage: full });
  console.log(`✓ ${name}`);
}

const settle = (page: Page, ms = 700) => page.waitForTimeout(ms);

async function main() {
  await mkdir(outDir, { recursive: true });
  const server = spawn("npx", ["next", "start", "-p", String(QA_PORT), "-H", "127.0.0.1"], { stdio: "ignore" });
  try {
    await waitForServer(`${QA_BASE_URL}/recruiter`);
    const browser = await chromium.launch();

    for (const vp of VIEWPORTS) {
      const tag = `${vp.name}-${vp.width}`;

      // Boot, mid-sequence (first visit).
      const fresh = await newContext(browser, vp);
      const bootPage = await fresh.newPage();
      await bootPage.goto(`${QA_BASE_URL}/`, { waitUntil: "commit" });
      await bootPage.waitForTimeout(700);
      await shot(bootPage, `boot-${tag}`);
      await fresh.close();

      const ctx = await newContext(browser, vp, { booted: true });
      const title = await open(ctx, "/");
      await settle(title);
      await shot(title, `title-${tag}`);

      const menu = await open(ctx, "/menu");
      await settle(menu, 900);
      await shot(menu, `menu-${tag}`);
      await shot(menu, `menu-${tag}-full`, true);

      if (vp.name === "desktop") {
        const items = menu.locator('nav[aria-label="Main menu"] li > a, nav[aria-label="Main menu"] li > button');
        const names = ["campaign", "squads", "loadout", "barracks", "comms", "intel", "options", "recruiter"];
        await items.first().focus();
        for (let i = 1; i < names.length; i++) {
          await menu.keyboard.press("ArrowDown");
          await settle(menu, 600);
          await shot(menu, `menu-${names[i]}-${tag}`);
        }
      } else {
        await menu.getByRole("button", { name: /comms/i }).first().tap();
        await settle(menu, 600);
        await shot(menu, `menu-expanded-comms-${tag}`, true);
      }

      // Campaign list
      const campaign = await open(ctx, "/campaign");
      await settle(campaign, 900);
      await shot(campaign, `campaign-${tag}`);
      await shot(campaign, `campaign-${tag}-full`, true);
      if (vp.name === "desktop") {
        const rows = campaign.locator('nav[aria-label="Missions"] li > a');
        await rows.first().focus();
        for (let i = 1; i < MISSION_SLUGS.length; i++) {
          await campaign.keyboard.press("ArrowDown");
          await settle(campaign, 500);
          await shot(campaign, `campaign-${MISSION_SLUGS[i]}-${tag}`);
        }
      } else {
        const doceo = campaign.getByRole("button", { name: /doceo/i }).first();
        if (await doceo.count()) {
          await doceo.tap();
          await settle(campaign, 500);
          await shot(campaign, `campaign-expanded-doceo-${tag}`, true);
        }
      }

      // Long-title clearance at the narrowest desktop width.
      if (vp.name === "desktop") {
        const narrow = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: "reduce" });
        await narrow.addInitScript((key) => localStorage.setItem(key, "1"), BOOTED_KEY);
        const dhc = await open(narrow, "/campaign/data-health-console");
        await shot(dhc, "briefing-data-health-console-desktop-1024");
        await narrow.close();
      }

      // Briefings
      for (const slug of MISSION_SLUGS) {
        const page = await open(ctx, `/campaign/${slug}`);
        await settle(page, 1200);
        await shot(page, `briefing-${slug}-${tag}`);
        await shot(page, `briefing-${slug}-${tag}-full`, true);
        await page.close();
      }

      const recruiter = await open(ctx, "/recruiter");
      await shot(recruiter, `recruiter-${tag}`);
      await shot(recruiter, `recruiter-${tag}-full`, true);
      await ctx.close();
    }

    const reduced = await newContext(browser, VIEWPORTS[0], { reduced: true });
    const rm = await open(reduced, "/menu");
    await shot(rm, "menu-reduced-motion-desktop-1440");
    const rb = await open(reduced, `/campaign/${MISSION_SLUGS[0]}`);
    await shot(rb, `briefing-${MISSION_SLUGS[0]}-reduced-motion-desktop-1440`);
    await reduced.close();

    // Per-mission share cards
    for (const slug of MISSION_SLUGS) {
      // The image route carries a build hash, so read its URL from the page's og:image tag.
      const html = await (await fetch(`${QA_BASE_URL}/campaign/${slug}`)).text();
      const og = /property="og:image" content="([^"]+)"/.exec(html)?.[1];
      if (!og) continue;
      const res = await fetch(`${QA_BASE_URL}${new URL(og).pathname}`);
      if (res.ok) {
        await writeFile(join(outDir, `og-${slug}.png`), Buffer.from(await res.arrayBuffer()));
        console.log(`✓ og-${slug}`);
      }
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
