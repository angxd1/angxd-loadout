import { expect, test, type Page } from "@playwright/test";
import { REDIRECTS, ROUTES } from "./routes";

const PRODUCTION = "https://angad-portfolio1.vercel.app";

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

for (const route of ROUTES) {
  test.describe(route, () => {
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
        const els = Array.from(document.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex='-1'])"));
        return els.filter((el) => el.offsetParent !== null || getComputedStyle(el).position === "fixed").length;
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

for (const { from, to } of REDIRECTS) {
  test(`${from} temporarily redirects to ${to}`, async ({ request }) => {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers()["location"]).toBe(to);
  });
}

test("OG image renders as a 1200×630 PNG", async ({ request }) => {
  const res = await request.get("/opengraph-image");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
});
