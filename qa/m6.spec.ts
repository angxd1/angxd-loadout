import { expect, test, type Page } from "@playwright/test";
import content from "../content/content.json";
import pkg from "../package.json";
import { BOOTED_KEY, MISSION_SLUGS } from "./routes";

/* ── helpers ────────────────────────────────────────────────────────── */

async function returning(page: Page) {
  await page.addInitScript((key) => {
    try {
      localStorage.setItem(key, "1");
    } catch {
      // ignore
    }
  }, BOOTED_KEY);
}

const screenReady = (page: Page, path: string) => page.locator(`html[data-screen="${path}"]`).waitFor({ state: "attached" });

/** Errors other than the document's own 404 status. */
function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

type FakePadWindow = Window & {
  __pad: { buttons: { pressed: boolean; value: number }[]; axes: number[] };
  __connect: () => void;
  __disconnect: () => void;
};

/** A standard-mapping pad behind navigator.getGamepads, connected on demand. */
async function fakePad(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as FakePadWindow & { __connected: boolean };
    const pad = {
      id: "qa pad",
      index: 0,
      connected: true,
      mapping: "standard",
      timestamp: 0,
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
      axes: [0, 0, 0, 0],
    };
    w.__pad = pad;
    w.__connected = false;
    Object.defineProperty(navigator, "getGamepads", { value: () => [w.__connected ? pad : null, null, null, null] });
    const fire = (type: string) => {
      const e = new Event(type) as Event & { gamepad: typeof pad };
      e.gamepad = pad;
      window.dispatchEvent(e);
    };
    w.__connect = () => {
      w.__connected = true;
      fire("gamepadconnected");
    };
    w.__disconnect = () => {
      w.__connected = false;
      fire("gamepaddisconnected");
    };
  });
}

/** Press and release a standard-layout button for a few frames. */
async function press(page: Page, button: number) {
  await page.evaluate((i) => {
    const w = window as unknown as FakePadWindow;
    w.__pad.buttons[i] = { pressed: true, value: 1 };
  }, button);
  await page.waitForTimeout(80);
  await page.evaluate((i) => {
    const w = window as unknown as FakePadWindow;
    w.__pad.buttons[i] = { pressed: false, value: 0 };
  }, button);
  await page.waitForTimeout(100);
}

const PAD = { south: 0, east: 1, west: 2, lb: 4, rb: 5, start: 9, up: 12, down: 13, left: 14, right: 15 } as const;
const CODE_KEYS = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight"];

/* ── 404 ────────────────────────────────────────────────────────────── */

test.describe("404 · MISSION FAILED", () => {
  for (const path of ["/nope", "/menu/x", "/campaign/nope", "/%3Cscript%3Ealert(1)%3C/script%3E"]) {
    test(`${decodeURIComponent(path)} is a 404 with the designed page`, async ({ page }) => {
      const errors = collectErrors(page);
      const res = await page.goto(path, { waitUntil: "networkidle" });
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: "Mission failed" })).toBeVisible();
      await expect(page.getByText("Nothing is broken.")).toBeVisible();
      await expect(page.getByText(content.operator.name, { exact: true }).first()).toBeVisible();
      await expect(page.getByText(/Not affiliated with any game publisher/)).toBeVisible();
      // The route is shown as text, never parsed as HTML.
      await expect(page.locator("dd[title]")).toHaveText(new RegExp(decodeURIComponent(path).slice(0, 12).replace(/[()]/g, "\\$&")));
      expect(await page.locator("main script").count()).toBe(0);
      expect(await page.content()).not.toMatch(/\bTODO\b/);
      expect(errors).toEqual([]);
    });
  }

  test("ALL MISSIONS and MISSIONS ON FILE appear only on campaign misses", async ({ page }) => {
    await page.goto("/nope");
    const menu = page.getByRole("navigation", { name: "Where to next" });
    await expect(menu.getByRole("link")).toHaveCount(2);
    await expect(page.getByText("Missions on file")).toHaveCount(0);
    await page.goto("/campaign/nope");
    await expect(menu.getByRole("link")).toHaveCount(3);
    await expect(page.getByText("Missions on file")).toBeVisible();
    await expect(page.locator("dd", { hasText: String(MISSION_SLUGS.length).padStart(2, "0") })).toBeVisible();
  });

  test("keyboard: ↓ Enter opens the next item, Esc goes to the menu, R to recruiter mode", async ({ page }) => {
    await page.goto("/campaign/nope");
    await expect(page.getByRole("navigation", { name: "Where to next" }).getByRole("link")).toHaveCount(3);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/campaign$/);
    await page.goto("/nope");
    await page.getByRole("heading", { name: "Mission failed" }).waitFor();
    await page.waitForTimeout(300);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/menu$/);
    await page.goto("/nope");
    await page.waitForTimeout(300);
    await page.keyboard.press("r");
    await expect(page).toHaveURL(/\/recruiter$/);
  });

  test("works without JavaScript: real links to the menu and recruiter mode", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    const res = await page.goto("/nope");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Mission failed" })).toBeVisible();
    const menu = page.getByRole("navigation", { name: "Where to next" });
    await expect(menu.getByRole("link", { name: /Return to main menu/ })).toHaveAttribute("href", "/menu");
    await expect(menu.getByRole("link", { name: /Recruiter mode/ })).toHaveAttribute("href", "/recruiter");
    await ctx.close();
  });

  test("is not indexed", async ({ page }) => {
    await page.goto("/nope");
    const robots = await page.locator('meta[name="robots"]').evaluateAll((els) => els.map((e) => e.getAttribute("content") ?? ""));
    expect(robots.length).toBeGreaterThan(0);
    for (const content of robots) expect(content).toMatch(/noindex/);
  });
});

/* ── Gamepad ────────────────────────────────────────────────────────── */

test.describe("gamepad", () => {
  test.beforeEach(async ({ page }) => {
    await returning(page);
    await fakePad(page);
  });

  test("connect shows the chip, a toast and pad hints; D-pad and face buttons drive the menu", async ({ page }) => {
    await page.goto("/menu");
    await screenReady(page, "/menu");
    await expect(page.getByTestId("pad-status")).toHaveCount(0);
    await page.evaluate(() => (window as unknown as FakePadWindow).__connect());
    await expect(page.getByTestId("pad-status")).toBeVisible();
    await expect(page.getByTestId("hud-toast")).toContainText("Controller connected");
    await expect(page.getByTestId("hud-toast-status")).toHaveText("Controller connected.");
    await expect(page.locator("[data-hints]")).toHaveAttribute("data-hints", "pad");
    await expect(page.locator("html")).toHaveAttribute("data-input", "pad");
    expect(await page.locator("footer [data-pad-glyph]").count()).toBeGreaterThan(0);

    await press(page, PAD.down);
    await expect(page.locator(":focus")).toContainText(/Squads/i);
    await press(page, PAD.south);
    await expect(page).toHaveURL(/\/squads$/);
    await screenReady(page, "/squads");
    await press(page, PAD.east);
    await expect(page).toHaveURL(/\/menu$/);
  });

  test("a real key press swaps the hints back to key caps", async ({ page }) => {
    await page.goto("/menu");
    await screenReady(page, "/menu");
    await page.evaluate(() => (window as unknown as FakePadWindow).__connect());
    await expect(page.locator("[data-hints]")).toHaveAttribute("data-hints", "pad");
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("[data-hints]")).toHaveAttribute("data-hints", "keys");
    await expect(page.locator("html[data-input]")).toHaveCount(0);
  });

  test("shoulders cycle through tab stops; Start returns to the menu", async ({ page }) => {
    await page.goto("/comms");
    await screenReady(page, "/comms");
    await page.evaluate(() => (window as unknown as FakePadWindow).__connect());
    const seen = new Set<string>();
    for (let i = 0; i < 10; i++) {
      await press(page, PAD.rb);
      seen.add(await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80) ?? ""));
    }
    expect(seen.size).toBeGreaterThan(6);
    await press(page, PAD.start);
    await expect(page).toHaveURL(/\/menu$/);
  });

  test("disconnect says keyboard and mouse still work", async ({ page }) => {
    await page.goto("/menu");
    await screenReady(page, "/menu");
    await page.evaluate(() => (window as unknown as FakePadWindow).__connect());
    await expect(page.getByTestId("pad-status")).toBeVisible();
    await page.evaluate(() => (window as unknown as FakePadWindow).__disconnect());
    await expect(page.getByTestId("pad-status")).toHaveCount(0);
    await expect(page.getByTestId("hud-toast")).toContainText("Keyboard and mouse still work.");
  });

  test("the pad sequence unlocks the hidden emblem", async ({ page }) => {
    await page.goto("/squads");
    await screenReady(page, "/squads");
    await page.evaluate(() => (window as unknown as FakePadWindow).__connect());
    for (const b of [PAD.up, PAD.up, PAD.down, PAD.down, PAD.left, PAD.right, PAD.left, PAD.right, PAD.east, PAD.south]) await press(page, b);
    await expect(page.getByTestId("hud-toast")).toContainText("Old Code");
    await expect(page).toHaveURL(/\/squads$/); // east was swallowed, not "back"
  });
});

/* ── Hidden emblem ──────────────────────────────────────────────────── */

test.describe("hidden emblem", () => {
  test.beforeEach(async ({ page }) => {
    await returning(page);
  });

  test("locked BARRACKS has no trace of it", async ({ page }) => {
    await page.goto("/barracks");
    await screenReady(page, "/barracks");
    await expect(page.locator("#classified")).toHaveCount(0);
    expect(await page.locator("body").innerText()).not.toMatch(/classified|easter egg|old code/i);
  });

  test("the code unlocks it; BARRACKS shows it apart from commendations; FORGET removes it", async ({ page }) => {
    await page.goto("/loadout");
    await screenReady(page, "/loadout");
    for (const k of CODE_KEYS) await page.keyboard.press(k);
    await page.keyboard.press("b");
    await page.keyboard.press("a");
    await expect(page.getByTestId("hud-toast")).toContainText("Old Code");
    await expect(page.getByTestId("hud-toast-status")).toHaveText("Hidden emblem unlocked: Old Code. It's shown in Barracks.");
    await page.getByRole("link", { name: /View in Barracks/ }).click();
    await expect(page).toHaveURL(/\/barracks#classified$/);
    const section = page.locator("#classified");
    await expect(section).toContainText("not one of");
    await expect(section).toContainText(content.operator.name);
    await expect(page.locator("#commendations #classified")).toHaveCount(0);
    await page.reload();
    await expect(section).toBeVisible();
    await section.getByRole("button", { name: "Forget emblem" }).click();
    await expect(section).toHaveCount(0);
    await expect(page.locator("#dossier-heading")).toBeFocused();
  });

  test("entering it again says it's already on file", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("loadout:emblem-old-code", "2026-12-04T12:00:00.000Z"));
    await page.goto("/squads");
    await screenReady(page, "/squads");
    for (const k of [...CODE_KEYS, "b", "a"]) await page.keyboard.press(k);
    await expect(page.getByTestId("hud-toast")).toContainText("Already in your Barracks file.");
  });

  test("the directions then Escape still go back", async ({ page }) => {
    await page.goto("/barracks");
    await screenReady(page, "/barracks");
    for (const k of CODE_KEYS) await page.keyboard.press(k);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/menu$/);
  });

  test("the code never unlocks on OPTIONS", async ({ page }) => {
    await page.goto("/options");
    await screenReady(page, "/options");
    await page.locator("body").click({ position: { x: 5, y: 300 } });
    for (const k of CODE_KEYS) await page.keyboard.press(k);
    await page.waitForTimeout(200);
    await expect(page.getByTestId("hud-toast")).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("loadout:emblem-old-code"))).toBeNull();
  });

  test("a stray A on LOADOUT still moves left", async ({ page }) => {
    await page.goto("/loadout");
    await screenReady(page, "/loadout");
    await page.getByRole("group", { name: "Skill slots" }).locator('button[tabindex="0"]').focus();
    const first = await page.evaluate(() => document.activeElement?.textContent);
    await page.keyboard.press("d");
    const moved = await page.evaluate(() => document.activeElement?.textContent);
    await page.keyboard.press("a");
    expect(moved).not.toBe(first);
    expect(await page.evaluate(() => document.activeElement?.textContent)).toBe(first);
  });
});

/* ── Recruiter independence, build label ────────────────────────────── */

test("recruiter mode ships no gamepad, emblem or toast code", async ({ request }) => {
  // The page's own scripts (not chunks Next prefetches for the Loadout links it shows).
  const html = await (await request.get("/recruiter")).text();
  const srcs = [...new Set([...html.matchAll(/src="(\/_next\/[^"]+\.js)"/g)].map((m) => m[1] ?? ""))];
  expect(srcs.length).toBeGreaterThan(0);
  const all = (await Promise.all(srcs.map(async (src) => (await request.get(src)).text()))).join("\n");
  // Checked as booleans: a failing toContain would print every chunk.
  expect(all.includes("gamepadconnected"), "gamepad listener").toBe(false);
  expect(all.includes("getGamepads"), "gamepad poller").toBe(false);
  expect(all.includes("Hidden emblem unlocked"), "emblem unlock").toBe(false);
  expect(all.includes("hud-toast"), "HUD toast").toBe(false);
});

test(`HUD shows the v${pkg.version} build label`, async ({ page }) => {
  await returning(page);
  await page.goto("/menu");
  await expect(page.locator("footer")).toContainText(`v${pkg.version}`);
  expect(pkg.version).toBe("1.0.0");
});

/* Art review M6: an expanded phone accordion item must never widen the page. */
for (const path of ["/menu", "/campaign"]) {
  test(`${path}: no sideways scroll at 390px with any item expanded`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await returning(page);
    await page.goto(path);
    await screenReady(page, path);
    const headers = page.locator("main button[aria-expanded]");
    const n = await headers.count();
    expect(n).toBeGreaterThan(1);
    for (let i = 0; i < n; i++) {
      const header = headers.nth(i);
      if ((await header.getAttribute("aria-expanded")) !== "true") await header.tap();
      await expect(header).toHaveAttribute("aria-expanded", "true");
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width, `item ${i + 1}`).toBeLessThanOrEqual(390);
    }
    await ctx.close();
  });
}
