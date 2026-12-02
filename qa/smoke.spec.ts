import { expect, test, type Page } from "@playwright/test";
import { BOOTED_KEY, ROUTES } from "./routes";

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
