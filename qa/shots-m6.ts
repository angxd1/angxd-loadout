/**
 * qa:shots:m6 — M6 states (brief §7) against the default production build:
 * pad hints / toast / focus, 404 (JS on and off), hidden emblem, reduced
 * motion. 1440×900 and 390×844 → qa/screenshots/m6/.
 * Usage: npm run build && npm run qa:shots:m6
 */
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Browser, type BrowserContextOptions, type Page } from "@playwright/test";
import { BOOTED_KEY, QA_BASE_URL, QA_PORT, VIEWPORTS } from "./routes";

const outDir = join(process.cwd(), "qa", "screenshots", "m6");
type Viewport = (typeof VIEWPORTS)[number];
type Setup = { pad?: boolean; emblem?: boolean; reduced?: boolean; js?: boolean; booted?: boolean };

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

async function open(browser: Browser, vp: Viewport, path: string, setup: Setup = {}): Promise<Page> {
  const opts: BrowserContextOptions = {
    viewport: { width: vp.width, height: vp.height },
    hasTouch: vp.name === "phone",
    isMobile: vp.name === "phone",
    javaScriptEnabled: setup.js ?? true,
    reducedMotion: setup.reduced ? "reduce" : "no-preference",
  };
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(
    ({ key, booted, emblem }) => {
      try {
        if (booted) localStorage.setItem(key, "1");
        if (emblem) localStorage.setItem("loadout:emblem-old-code", "2026-12-04T15:00:00.000Z");
      } catch {
        // ignore
      }
    },
    { key: BOOTED_KEY, booted: setup.booted ?? true, emblem: setup.emblem ?? false },
  );
  if (setup.pad) {
    // A string, not a function: tsx's transpiled functions reference a __name helper the page doesn't have.
    await ctx.addInitScript(`(() => {
      const pad = { id: "qa pad", index: 0, connected: true, mapping: "standard", timestamp: 0,
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0] };
      window.__pad = pad;
      window.__on = false;
      Object.defineProperty(navigator, "getGamepads", { value: () => [window.__on ? pad : null, null, null, null] });
      window.__connect = () => {
        window.__on = true;
        const e = new Event("gamepadconnected");
        e.gamepad = pad;
        window.dispatchEvent(e);
      };
    })();`);
  }
  const page = await ctx.newPage();
  await page.goto(`${QA_BASE_URL}${path}`, { waitUntil: "networkidle" });
  if (setup.js !== false) await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  return page;
}

async function connect(page: Page) {
  await page.evaluate(() => (window as unknown as { __connect: () => void }).__connect());
  await page.waitForTimeout(500);
}

async function press(page: Page, button: number) {
  await page.evaluate((i) => {
    (window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } }).__pad.buttons[i] = { pressed: true, value: 1 };
  }, button);
  await page.waitForTimeout(80);
  await page.evaluate((i) => {
    (window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } }).__pad.buttons[i] = { pressed: false, value: 0 };
  }, button);
  await page.waitForTimeout(120);
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const server = spawn("npx", ["next", "start", "-p", String(QA_PORT), "-H", "127.0.0.1"], { stdio: "ignore" });
  try {
    await waitForServer(`${QA_BASE_URL}/recruiter`);
    const browser = await chromium.launch();
    for (const vp of VIEWPORTS) {
      const tag = `${vp.name}-${vp.width}`;
      const take = async (name: string, path: string, setup: Setup, act?: (p: Page) => Promise<void>, full = false) => {
        const page = await open(browser, vp, path, setup);
        if (act) await act(page);
        await page.screenshot({ path: join(outDir, `${name}-${tag}.png`), fullPage: full });
        console.log(`✓ ${name}-${tag}`);
        await page.context().close();
      };

      await take("menu-pad-connected-toast", "/menu", { pad: true }, connect);
      await take("menu-pad-hints", "/menu", { pad: true }, async (p) => {
        await connect(p);
        await press(p, 13);
        await p.waitForTimeout(4500); // toast gone
      });
      await take("title-pad-prompt", "/", { pad: true }, async (p) => {
        await connect(p);
        await p.waitForTimeout(4500);
      });
      await take("options-pad-reference", "/options", { pad: true }, async (p) => {
        await connect(p);
        await p.waitForTimeout(4500);
      });
      await take("comms-pad-focus", "/comms", { pad: true }, async (p) => {
        await connect(p);
        for (let i = 0; i < 9; i++) await press(p, 5);
        await p.waitForTimeout(4500);
      });
      await take("not-found", "/nope", {});
      await take("not-found-campaign-slug", "/campaign/not-a-mission", {}, undefined, true);
      await take("not-found-nojs", "/menu/x", { js: false });
      await take("egg-toast", "/loadout", {}, async (p) => {
        for (const k of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]) await p.keyboard.press(k);
        await p.waitForTimeout(600);
      });
      await take("barracks-classified", "/barracks#classified", { emblem: true }, async (p) => {
        await p.locator("#classified").scrollIntoViewIfNeeded();
        await p.waitForTimeout(300);
      });
      await take("barracks-locked", "/barracks", {}, undefined, true);
      await take("menu-reduced-motion", "/menu", { reduced: true });
      await take("recruiter", "/recruiter", {});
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
