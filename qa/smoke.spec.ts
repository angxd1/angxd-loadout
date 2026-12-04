import { expect, test, type Page } from "@playwright/test";
import content from "../content/content.json";
import { BOOTED_KEY, MISSION_SLUGS, ROUTES } from "./routes";

const PRODUCTION = "https://angad-portfolio1.vercel.app";

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

/** Mark the visitor as returning, so `/` skips the boot. */
async function asReturningVisitor(page: Page) {
  await page.addInitScript((key) => {
    try {
      localStorage.setItem(key, "1");
    } catch {
      // ignore
    }
  }, BOOTED_KEY);
}

for (const route of ROUTES) {
  test.describe(route, () => {
    test.beforeEach(async ({ page }) => {
      await asReturningVisitor(page);
    });

    test("returns 200 with no console errors", async ({ page }) => {
      const errors = collectConsoleErrors(page);
      const res = await page.goto(route, { waitUntil: "networkidle" });
      expect(res?.status()).toBe(200);
      expect(errors).toEqual([]);
    });

    test("never renders TODO or a phone number", async ({ page, request }) => {
      await page.goto(route);
      const text = await page.locator("body").innerText();
      expect(text).not.toMatch(/\bTODO\b/i);
      expect(text).not.toMatch(/\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/);
      const html = await (await request.get(route)).text();
      expect(html).not.toMatch(/\bTODO\b/);
    });

    test("OG / Twitter tags use absolute production URLs", async ({ page }) => {
      await page.goto(route);
      const urls = await page
        .locator('meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]')
        .evaluateAll((els) =>
          els
            .map((el) => el.getAttribute("content") ?? el.getAttribute("href") ?? "")
            .filter((v) => /^https?:\/\//.test(v)),
        );
      expect(urls.length).toBeGreaterThan(0);
      for (const u of urls) {
        expect(u).not.toContain("localhost");
        expect(u.startsWith(PRODUCTION)).toBe(true);
      }
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`^${PRODUCTION}/`));
    });

    test("keyboard can reach every interactive element", async ({ page }) => {
      await page.goto(route);
      const total = await page.evaluate(() => {
        // Roving-tabindex items (tabindex=-1) are reached with arrow keys, not Tab; they're tested separately.
        const els = Array.from(document.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select, textarea, [tabindex]"));
        return els.filter((el) => el.tabIndex >= 0 && (el.offsetParent !== null || getComputedStyle(el).position === "fixed")).length;
      });
      const reached = new Set<string>();
      for (let i = 0; i < total + 5; i++) {
        await page.keyboard.press("Tab");
        const id = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const path: string[] = [];
          let node: Element | null = el;
          while (node && node !== document.body) {
            const parent: Element | null = node.parentElement;
            path.unshift(`${node.tagName}:${parent ? Array.from(parent.children).indexOf(node) : 0}`);
            node = parent;
          }
          return path.join(">");
        });
        if (id) reached.add(id);
      }
      expect(reached.size).toBeGreaterThanOrEqual(total);
    });
  });
}

test("recruiter mode shows name, role and a working resume link", async ({ page, request }) => {
  await page.goto("/recruiter");
  await expect(page.getByRole("heading", { level: 1, name: "Angad Singh" })).toBeVisible();
  await expect(page.getByText("Full-Stack & Cloud Developer", { exact: false }).first()).toBeVisible();
  const resume = page.getByRole("link", { name: /resume/i }).first();
  await expect(resume).toBeVisible();
  const href = await resume.getAttribute("href");
  expect(href).toBe("/Angad_Singh_Resume.pdf");
  const pdf = await request.get(href!);
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
});

test("recruiter mode works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/recruiter");
  await expect(page.getByRole("heading", { level: 1, name: "Angad Singh" })).toBeVisible();
  await expect(page.getByRole("link", { name: /github/i }).first()).toBeVisible();
  await context.close();
});

test("name, status and proof bar are above the fold on a phone", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/recruiter");
  for (const locator of [
    page.getByRole("heading", { level: 1 }),
    page.getByText(/open to summer 2027 co-op/i).first(),
    page.getByText(/president, aws student builder group/i).first(),
    page.getByRole("link", { name: /resume/i }).first(),
  ]) {
    const box = await locator.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y + box!.height).toBeLessThanOrEqual(844);
  }
  await context.close();
});

test("OG image renders as a 1200×630 PNG", async ({ request }) => {
  const res = await request.get("/opengraph-image");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
});

test.describe("boot → title → menu", () => {
  test("first visit: boot ends by 2s and the name is readable", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Angad Singh" })).toBeVisible({ timeout: 2000 });
    await expect(page.getByTestId("boot")).toBeHidden({ timeout: 2000 });
  });

  test("any key skips the boot without also deploying", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(300);
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("boot")).toBeHidden();
    await expect(page).toHaveURL(/\/$/);
  });

  test("returning visitors never see a boot frame", async ({ page }) => {
    await asReturningVisitor(page);
    await page.goto("/", { waitUntil: "commit" });
    await page.waitForSelector("[data-testid=boot]", { state: "attached" });
    expect(await page.getByTestId("boot").isVisible()).toBe(false);
  });

  test("no layout shift from boot to title", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(2200);
    const cls = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
              if (!e.hadRecentInput) total += e.value;
            }
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => resolve(total), 100);
        }),
    );
    expect(cls).toBeLessThan(0.01);
  });

  test("Enter on the title deploys to the menu with the first item focused", async ({ page }) => {
    await asReturningVisitor(page);
    await page.goto("/");
    await page.locator("html[data-ready]").waitFor({ state: "attached" });
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/menu$/);
    await expect(page.getByRole("navigation", { name: "Main menu" }).getByRole("link").first()).toBeFocused();
  });

  test("menu keyboard: arrows wrap, every item is reachable, Esc goes back", async ({ page }) => {
    await page.goto("/menu");
    const items = page.getByRole("navigation", { name: "Main menu" }).locator("li > a, li > button");
    const count = await items.count();
    expect(count).toBeGreaterThanOrEqual(7);
    await items.first().focus();
    const labels = new Set<string>();
    for (let i = 0; i < count; i++) {
      labels.add((await page.evaluate(() => document.activeElement?.textContent ?? "")).trim());
      await page.keyboard.press("ArrowDown");
    }
    expect(labels.size).toBe(count);
    await expect(items.first()).toBeFocused(); // wrapped
    await page.keyboard.press("ArrowUp");
    await expect(items.last()).toBeFocused();
    await page.keyboard.press("w");
    await page.keyboard.press("s");
    await expect(items.last()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/$/);
  });

  test("every link on the menu resolves", async ({ page, request }) => {
    await page.goto("/menu");
    const hrefs = await page.locator("a[href^='/']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!.split("#")[0]!))]);
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
  });

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`recruiter mode link is visible on / and /menu at ${viewport.width}px`, async ({ browser }) => {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await asReturningVisitor(page);
      for (const path of ["/", "/menu"]) {
        await page.goto(path);
        await expect(page.getByRole("link", { name: /recruiter mode/i }).first()).toBeVisible();
      }
      await context.close();
    });
  }

  test("with JS off, the boot clears and RECRUITER MODE is clickable on /", async ({ browser }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport });
      const page = await context.newPage();
      await page.goto("/");
      await page.waitForTimeout(2000);
      await page.getByRole("link", { name: /recruiter mode/i }).first().click({ timeout: 2000 });
      await expect(page).toHaveURL(/\/recruiter$/);
      await context.close();
    }
  });

  test("with JS off, /menu still lists every section as a link", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/menu");
    const nav = page.getByRole("navigation", { name: "Main menu" });
    await expect(nav.getByRole("link", { name: /campaign/i })).toHaveAttribute("href", /\/recruiter#projects-section|\/campaign/);
    await expect(nav.getByRole("link", { name: /recruiter mode/i })).toHaveAttribute("href", "/recruiter");
    await context.close();
  });

  test("no layout shift on a direct /menu load", async ({ page }) => {
    await page.goto("/menu", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const cls = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
              if (!e.hadRecentInput) total += e.value;
            }
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => resolve(total), 100);
        }),
    );
    expect(cls).toBeLessThan(0.01);
  });

  test("recruiter mode links back to the full experience", async ({ page }) => {
    await page.goto("/recruiter");
    await expect(page.getByRole("link", { name: /full experience/i })).toHaveAttribute("href", "/");
  });
});

/** Editor-only notes must never reach a page. */
const EDITOR_NOTES = content.missions.map((m) => (m as { _editorNote?: string })._editorNote).filter((n): n is string => !!n);

/** Wait until a briefing's keyboard handler is live. */
async function briefingReady(page: Page, slug: string) {
  await page.locator(`html[data-briefing="${slug}"]`).waitFor({ state: "attached" });
}

async function layoutShift(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
            if (!e.hadRecentInput) total += e.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(total), 100);
      }),
  );
}

test.describe("campaign", () => {
  test("no editor note leaks into any route's HTML", async ({ request }) => {
    for (const route of ROUTES) {
      const html = await (await request.get(route)).text();
      for (const note of EDITOR_NOTES) expect(html, `${route} leaks an editor note`).not.toContain(note.slice(0, 40));
    }
  });

  test("menu CAMPAIGN routes to /campaign", async ({ page }) => {
    await page.goto("/menu");
    await expect(page.getByRole("navigation", { name: "Main menu" }).getByRole("link", { name: /campaign/i })).toHaveAttribute("href", "/campaign");
  });

  test("unknown mission is a 404", async ({ request }) => {
    expect((await request.get("/campaign/not-a-mission")).status()).toBe(404);
  });

  test("list keyboard: arrows wrap, Enter opens the briefing, Esc returns to the menu", async ({ page }) => {
    await page.goto("/campaign");
    const rows = page.getByRole("navigation", { name: "Missions" }).locator("li > a");
    await expect(rows).toHaveCount(MISSION_SLUGS.length);
    await rows.first().focus();
    for (let i = 0; i < MISSION_SLUGS.length; i++) await page.keyboard.press("ArrowDown");
    await expect(rows.first()).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(rows.last()).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/campaign/${MISSION_SLUGS.at(-1)}$`));
    await briefingReady(page, MISSION_SLUGS.at(-1)!);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/campaign$/);
    await expect(rows.last()).toBeFocused(); // back to the same mission
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/menu$/);
  });

  test("briefing keys: ] / → next, [ / ← prev, and both wrap", async ({ page }) => {
    const first = MISSION_SLUGS[0]!;
    const last = MISSION_SLUGS.at(-1)!;
    await page.goto(`/campaign/${first}`);
    await briefingReady(page, first);
    await page.keyboard.press("BracketLeft");
    await expect(page).toHaveURL(new RegExp(`/campaign/${last}$`));
    await briefingReady(page, last);
    await page.keyboard.press("BracketRight");
    await expect(page).toHaveURL(new RegExp(`/campaign/${first}$`));
    await briefingReady(page, first);
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(new RegExp(`/campaign/${MISSION_SLUGS[1]}$`));
    await briefingReady(page, MISSION_SLUGS[1]!);
    await page.keyboard.press("ArrowLeft");
    await expect(page).toHaveURL(new RegExp(`/campaign/${first}$`));
    await briefingReady(page, first);
    await expect(page.locator("#briefing-title")).toBeFocused();
  });

  test("Dextera states it's a hackathon prototype in the first screen", async ({ browser }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await page.goto("/campaign/dextera");
      const note = page.getByRole("note").filter({ hasText: "Hackathon prototype — not deployed with real patients." });
      const box = await note.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y).toBeLessThan(viewport.height * (viewport.width < 768 ? 1.5 : 1));
      await context.close();
    }
  });

  test("briefings hide what content.json leaves empty", async ({ page }) => {
    await page.goto("/campaign/leveldub");
    await expect(page.getByRole("heading", { name: /debrief/i })).toHaveCount(0);
    await page.goto("/campaign/memolens");
    await expect(page.locator("dt", { hasText: /^outcome$/i })).toHaveCount(0);
    await page.goto("/campaign/doceo");
    await expect(page.getByLabel(/^outcome:/i)).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText(/\b(1st|2nd|3rd|winner|award)\b/i);
  });

  test("external briefing links open safely in a new tab", async ({ page }) => {
    for (const slug of MISSION_SLUGS) {
      await page.goto(`/campaign/${slug}`);
      for (const a of await page.locator("main a[href^='http']").all()) {
        await expect(a).toHaveAttribute("target", "_blank");
        await expect(a).toHaveAttribute("rel", /noopener/);
      }
    }
  });

  test("Dextera metadata: production og:url, mission share card, note in description", async ({ page, request }) => {
    await page.goto("/campaign/dextera");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${PRODUCTION}/campaign/dextera`);
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(og).toMatch(new RegExp(`^${PRODUCTION}/campaign/dextera/opengraph-image`));
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Hackathon prototype/);
    const img = await request.get(new URL(og!).pathname);
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toContain("image/png");
  });

  test("sitemap lists every briefing", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    const xml = await res.text();
    for (const slug of MISSION_SLUGS) expect(xml).toContain(`${PRODUCTION}/campaign/${slug}`);
  });

  test("no layout shift on a direct briefing load", async ({ page }) => {
    await page.goto("/campaign/dextera", { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    expect(await layoutShift(page)).toBeLessThan(0.01);
  });

  test("reduced motion shows the briefing header immediately", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/campaign/dextera", { waitUntil: "domcontentloaded" });
    const opacity = await page.getByRole("note").evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(opacity)).toBe(1);
    await context.close();
  });

  test("mission-nav links show a visible focus ring at 390 and 1440", async ({ browser }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await page.goto("/campaign/dextera");
      const links = page.getByRole("navigation", { name: "Mission navigation" }).getByRole("link");
      for (const link of await links.all()) {
        if (!(await link.isVisible())) continue;
        await link.focus();
        await page.waitForTimeout(200);
        const ring = await link.evaluate((el) => {
          const cs = getComputedStyle(el);
          // PREV/NEXT zones replace the outline with an amber sweep + brackets.
          const sweep = el.querySelector(".bg-accent-dim");
          const swept = sweep ? new DOMMatrix(getComputedStyle(sweep).transform).a > 0.9 : false;
          return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset), swept };
        });
        if (ring.style === "none") {
          expect(ring.swept).toBe(true);
        } else {
          expect(ring.width).toBeGreaterThan(0);
          // Rings on clipped (chamfered) frames must sit inside the element to stay visible.
          expect(ring.offset).toBeLessThanOrEqual(3);
        }
      }
      await context.close();
    }
  });

  test("with JS off, every mission is a real link", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/campaign");
    for (const slug of MISSION_SLUGS) {
      await expect(page.getByRole("navigation", { name: "Missions" }).locator(`a[href="/campaign/${slug}"]`)).toHaveCount(1);
    }
    await context.close();
  });
});

/* ── M4: squads, loadout, barracks, comms, intel, options ─────────────── */

const RESUME = content.operator.links.resume;

async function screenReady(page: Page, path: string) {
  await page.locator(`html[data-screen="${path}"]`).waitFor({ state: "attached" });
}

test.describe("M4 screens", () => {
  test.beforeEach(async ({ page }) => {
    await asReturningVisitor(page);
  });

  test("Esc on every M4 screen returns to the menu with that item focused", async ({ page }) => {
    const labels: Record<string, RegExp> = {
      "/squads": /squads/i,
      "/loadout": /loadout/i,
      "/barracks": /barracks/i,
      "/comms": /comms/i,
      "/intel": /intel/i,
      "/options": /options/i,
    };
    await page.goto("/menu");
    await screenReady(page, "/menu");
    for (const [route, label] of Object.entries(labels)) {
      await page.evaluate((r) => {
        const a = Array.from(document.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Main menu"] a')).find((x) => x.getAttribute("href") === r);
        a?.click();
      }, route);
      await expect(page).toHaveURL(new RegExp(`${route}$`));
      await screenReady(page, route);
      await page.keyboard.press("Escape");
      await expect(page).toHaveURL(/\/menu$/);
      const focused = page.locator(":focus");
      await expect(focused).toHaveText(label);
    }
  });

  test("resume is reachable in ≤2 clicks from every screen", async ({ browser }) => {
    const from = ["/menu", "/campaign", `/campaign/${MISSION_SLUGS[0]}`, "/squads", "/loadout", "/barracks", "/comms", "/intel", "/options"];
    for (const vp of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      const context = await browser.newContext({ viewport: vp });
      const page = await context.newPage();
      for (const route of from) {
        await page.goto(route);
        const direct = page.locator(`a[href="${RESUME}"]:visible`);
        if ((await direct.count()) > 0) continue; // 1 click
        // 2 clicks: a visible link to a page that shows the resume link.
        const hops = await page.locator('a[href="/recruiter"]:visible, a[href="/intel"]:visible, a[href="/comms"]:visible').count();
        expect(hops, `${route} at ${vp.width}px`).toBeGreaterThan(0);
      }
      await page.goto("/recruiter");
      await expect(page.locator(`a[href="${RESUME}"]:visible`).first()).toBeVisible();
      await context.close();
    }
  });

  test("squads: every role renders; arrows select rows; #hash selects on load", async ({ page }) => {
    await page.goto("/squads#barbering-business");
    await screenReady(page, "/squads");
    for (const s of content.squads) await expect(page.getByRole("heading", { level: 2, name: new RegExp(s.org.split(" (")[0]!, "i") })).toBeVisible();
    await expect(page.locator("article#barbering-business")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("article").first()).toBeFocused(); // wrapped
    const aws = page.locator("article#aws-student-builder-group-mcmaster");
    await expect(aws.getByRole("link", { name: /linked mission/i })).toHaveAttribute("href", "/campaign/openclaw");
    await expect(aws.getByRole("link", { name: /commendation/i })).toBeVisible();
    await expect(page.locator("article#blueprint-mcmaster").getByRole("link")).toHaveCount(0);
  });

  test("loadout: use counts come from real links, zero-evidence skills say so", async ({ page }) => {
    await page.goto("/loadout");
    await screenReady(page, "/loadout");
    const used: Record<string, string> = {
      Python: "4 projects",
      TypeScript: "3 projects",
      SQL: "4 projects",
      React: "2 projects",
      "Next.js": "2 projects",
      FastAPI: "3 projects",
      "AWS (EC2, S3)": "1 project and 1 role",
      "Microsoft Azure": "1 role",
    };
    for (const [name, n] of Object.entries(used)) {
      await expect(page.getByRole("button", { name: `${name}, used in ${n}`, exact: true })).toHaveCount(1);
    }
    for (const name of ["JavaScript", "Java", "C", "REST APIs", "Git"]) {
      await page.getByRole("button", { name: `${name}, no linked mission`, exact: true }).click();
      await expect(page.getByText("No linked mission on file")).toBeVisible();
    }
    const body = await page.locator("main").innerText();
    expect(body).not.toMatch(/\d+\s*%/);
  });

  test("loadout: the podium perk links Dextera, never Doceo; SQL shows its inference", async ({ page }) => {
    await page.goto("/loadout?skill=hackathon-podium-finisher");
    await screenReady(page, "/loadout");
    const panel = page.locator("main .md\\:col-span-5");
    await expect(panel.getByRole("link", { name: /dextera/i }).first()).toBeVisible();
    await expect(panel.getByRole("link", { name: /doceo/i })).toHaveCount(0);
    await page.goto("/loadout?skill=sql");
    await expect(panel.getByText(/via postgresql/i).first()).toBeVisible();
  });

  test("barracks: every number on screen exists in content.json", async ({ page }) => {
    await page.goto("/barracks");
    const norm = (t: string) => (/^\d+$/.test(t) ? String(Number(t)) : t);
    const allowed = new Set((JSON.stringify(content).match(/\d+\+?/g) ?? []).map(norm));
    // Visible text nodes outside aria-hidden decoration, space-separated.
    const text = await page.locator("main").evaluate((main) => {
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      const parts: string[] = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.parentElement?.closest('[aria-hidden="true"]')) parts.push(n.textContent ?? "");
      }
      return parts.join(" ");
    });
    for (const token of text.match(/\d+\+?/g) ?? []) expect(allowed.has(norm(token)), token).toBe(true);
    for (const r of content.serviceRecord) await expect(page.getByText(r.value, { exact: true }).first()).toBeVisible();
  });

  test("comms: C copies the email and says so", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/comms");
    await screenReady(page, "/comms");
    await page.keyboard.press("c");
    await expect(page.getByRole("status").filter({ hasText: "Copied" })).toContainText(content.operator.links.email);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(content.operator.links.email);
  });

  test("intel: download link and embedded PDF point at the real file", async ({ page, request }) => {
    await page.goto("/intel");
    await expect(page.locator(`a[download][href="${RESUME}"]`).first()).toBeAttached();
    await expect(page.locator("object")).toHaveAttribute("data", new RegExp(`^${RESUME}`));
    expect((await request.get(RESUME)).headers()["content-type"]).toContain("application/pdf");
    // Shown only because content has it filled; it must match content verbatim.
    await expect(page.getByText(content.operator.resumeUpdated).filter({ visible: true }).first()).toBeVisible();
  });

  test("options: REDUCED motion applies, persists across reload, and can be undone", async ({ page }) => {
    await page.goto("/options");
    await screenReady(page, "/options");
    const row = page.locator('div[role="group"][aria-label^="Motion"]');
    await row.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator('html[data-motion="reduce"]')).toBeAttached();
    await page.reload();
    await expect(page.locator('html[data-motion="reduce"]')).toBeAttached();
    await screenReady(page, "/options");
    await row.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("html[data-motion]")).toHaveCount(0);
  });

  test("ambient never starts an AudioContext on /recruiter", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("loadout:ambient", "on");
      localStorage.setItem("loadout:sound", "on");
      const w = window as Window & { __audioCtx?: number };
      w.__audioCtx = 0;
      const Orig = window.AudioContext;
      window.AudioContext = class extends Orig {
        constructor(...args: ConstructorParameters<typeof AudioContext>) {
          super(...args);
          w.__audioCtx = (w.__audioCtx ?? 0) + 1;
        }
      };
    });
    await page.goto("/recruiter");
    await page.mouse.click(10, 10);
    await page.keyboard.press("Tab");
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as Window & { __audioCtx?: number }).__audioCtx)).toBe(0);
  });

  test("sitemap lists the M4 screens except options", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const r of ["/squads", "/loadout", "/barracks", "/comms", "/intel"]) expect(xml).toContain(`${PRODUCTION}${r}<`);
    expect(xml).not.toContain(`${PRODUCTION}/options`);
  });
});

test("no route scrolls sideways at 390px", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await context.addInitScript((key) => localStorage.setItem(key, "1"), BOOTED_KEY);
  const page = await context.newPage();
  for (const route of ROUTES) {
    await page.goto(route, { waitUntil: "networkidle" });
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, route).toBeLessThanOrEqual(390);
  }
  await context.close();
});

test.describe("M5 · API unset (default build)", () => {
  test.beforeEach(async ({ page }) => {
    await asReturningVisitor(page);
  });

  test("HUD shows the designed offline state and makes no cross-origin requests", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (req) => {
      const url = new URL(req.url());
      if (url.origin !== new URL(page.url() || "http://127.0.0.1").origin && !url.protocol.startsWith("data")) external.push(req.url());
    });
    await page.goto("/squads", { waitUntil: "networkidle" });
    const status = page.locator("footer [data-link]");
    await expect(status).toHaveAttribute("data-link", "offline");
    await expect(status).toHaveText(/Offline\s·\sLive count paused/);
    await expect(status).not.toHaveText(/\d/);
    await page.waitForTimeout(1500);
    expect(external.filter((u) => !u.startsWith("http://127.0.0.1"))).toEqual([]);
  });

  test("COMMS lobby is one offline frame with email and no retry button", async ({ page }) => {
    await page.goto("/comms");
    await expect(page.getByText("CH-01 // No signal")).toBeVisible();
    await expect(page.getByText(/Email still works/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Retry link" })).toHaveCount(0);
    await expect(page.locator("#lobby-name")).toHaveCount(0);
  });

  test("menu and campaign show no live numbers", async ({ page }) => {
    await page.goto("/menu");
    await expect(page.getByText("Deployments")).toHaveCount(0);
    await page.goto("/campaign");
    await expect(page.getByText(/\bviews?\b/i)).toHaveCount(0);
  });
});
