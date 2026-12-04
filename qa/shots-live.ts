/**
 * qa:shots:live — M5 live-widget states against the .next-live build with the
 * API mocked (qa/live-mock.ts). 1440×900 and 390×844 → qa/screenshots/<m>/.
 * Usage: npm run qa:build-live && npm run qa:shots:live [-- m5]
 */
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "@playwright/test";
import { mockApi, type Scenario } from "./live-mock";
import { BOOTED_KEY, LIVE_DIST_DIR, QA_LIVE_BASE_URL, QA_LIVE_PORT, VIEWPORTS } from "./routes";

const milestone = process.argv[2] ?? process.env.QA_MILESTONE ?? "m5";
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

async function page(browser: Browser, vp: Viewport, path: string, scenario: Scenario): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: vp.name === "phone", isMobile: vp.name === "phone" });
  await ctx.addInitScript((key) => {
    try {
      localStorage.setItem(key, "1");
    } catch {
      // ignore
    }
  }, BOOTED_KEY);
  await mockApi(ctx, scenario);
  const p = await ctx.newPage();
  await p.goto(`${QA_LIVE_BASE_URL}${path}`, { waitUntil: "domcontentloaded" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(900);
  return p;
}

async function shot(p: Page, name: string, full = false) {
  await p.screenshot({ path: join(outDir, `${name}.png`), fullPage: full });
  console.log(`✓ ${name}`);
}

const toLobby = (p: Page) => p.evaluate(() => document.getElementById("lobby")?.scrollIntoView({ block: "start" }));

async function fillAndSend(p: Page) {
  await p.locator("#lobby-name").fill("Riya K");
  await p.locator("#lobby-message").fill("Loved the Dextera write-up. The glove demo is wild.");
  await p.locator("#lobby-message").press("Enter");
  await p.waitForTimeout(400);
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const server = spawn("npx", ["next", "start", "-p", String(QA_LIVE_PORT), "-H", "127.0.0.1"], {
    stdio: "ignore",
    env: { ...process.env, NEXT_DIST_DIR: LIVE_DIST_DIR },
  });
  try {
    await waitForServer(`${QA_LIVE_BASE_URL}/recruiter`);
    const browser = await chromium.launch();
    for (const vp of VIEWPORTS) {
      const tag = `${vp.name}-${vp.width}`;
      const take = async (path: string, scenario: Scenario, name: string, act?: (p: Page) => Promise<void>, full = false) => {
        const p = await page(browser, vp, path, scenario);
        if (act) await act(p);
        await shot(p, `${name}-${tag}`, full);
        await p.context().close();
      };

      await take("/menu", { down: true }, "menu-offline", async (p) => {
        await p.waitForSelector('footer [data-link="offline"]', { state: "attached", timeout: 8000 });
      });
      await take("/menu", {}, "menu-online-stats", undefined, true);
      if (vp.name === "desktop") await take("/campaign", {}, "campaign-online-views");
      const toBottom = (p: Page) => p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)).then(() => p.waitForTimeout(300));
      await take("/squads", { online: 3 }, "squads-online", toBottom);
      await take("/squads", { online: 1 }, "squads-online-just-you", toBottom);
      await take("/squads", { presenceHang: true }, "squads-connecting", async (p) => {
        await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      });

      await take("/comms", { lobby: "down" }, "comms-offline", async (p) => {
        await p.getByText("CH-01 // No signal").waitFor({ timeout: 8000 });
        await toLobby(p);
      });
      await take("/comms", { lobby: "hang" }, "comms-loading", toLobby);
      await take("/comms", { lobby: [] }, "comms-empty", toLobby);
      await take("/comms", {}, "comms-ready", toLobby);
      await take("/comms", {}, "comms-ready-full", undefined, true);
      await take("/comms", { post: "hang" }, "comms-posting", async (p) => {
        await toLobby(p);
        await fillAndSend(p);
      });
      await take("/comms", {}, "comms-posted", async (p) => {
        await toLobby(p);
        await fillAndSend(p);
      });
      await take("/comms", { post: "cooldown" }, "comms-cooldown", async (p) => {
        await toLobby(p);
        await fillAndSend(p);
        await p.waitForTimeout(1200);
      });
      await take("/comms", { post: "rejected" }, "comms-rejected", async (p) => {
        await toLobby(p);
        await fillAndSend(p);
      });
      await take("/comms", { lobby: [] }, "comms-invalid", async (p) => {
        await toLobby(p);
        await p.getByRole("button", { name: /Send to lobby/ }).click();
        await p.waitForTimeout(200);
      });
      await take("/recruiter", {}, "recruiter");
    }
    // Compact HUD (768–1279): the bottom bar must not wrap.
    const compact = { name: "desktop", width: 1024, height: 768 } as unknown as Viewport;
    for (const [path, name] of [["/comms", "hud-compact-comms-1024"], ["/menu", "hud-compact-menu-1024"]] as const) {
      const p = await page(browser, compact, path, {});
      await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await shot(p, name);
      await p.context().close();
    }
    await browser.close();
  } finally {
    server.kill();
  }
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
