import { expect, test, type ConsoleMessage, type Page } from "@playwright/test";
import { isExpectedApiError, mockApi, SAMPLE_MESSAGES } from "./live-mock";
import { BOOTED_KEY, QA_API_URL } from "./routes";

/**
 * Live widgets against a mocked API (the .next-live build has QA_API_URL
 * inlined). Every number asserted here comes from the mock.
 */

function consoleErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg: ConsoleMessage) => {
    if (msg.type() !== "error") return;
    const fromApi = msg.location().url.startsWith(QA_API_URL);
    if (fromApi && isExpectedApiError(msg.text())) return;
    errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript((key) => {
    try {
      localStorage.setItem(key, "1");
      localStorage.removeItem("loadout:lobby-name");
    } catch {
      // ignore
    }
  }, BOOTED_KEY);
});

const status = (page: Page) => page.locator("footer [data-link]");

test.describe("HUD connection status", () => {
  test("connected: players online from the API, no screen code", async ({ page }) => {
    const errors = consoleErrors(page);
    await mockApi(page, { online: 3 });
    await page.goto("/squads");
    await expect(status(page)).toHaveAttribute("data-link", "connected");
    await expect(status(page)).toContainText("Players online: 03");
    await expect(status(page)).not.toContainText("just you");
    await expect(page.locator("footer")).not.toContainText("SCR-03");
    await expect(page.getByText("Live: 3 people on this site now, including you.")).toBeAttached();
    expect(errors).toEqual([]);
  });

  test("one online reads (just you)", async ({ page }) => {
    await mockApi(page, { online: 1 });
    await page.goto("/squads");
    await expect(status(page)).toContainText("Players online: 01");
    await expect(status(page)).toContainText("(just you)");
  });

  test("API down: designed offline state, no number, within 6s", async ({ page }) => {
    const errors = consoleErrors(page);
    await mockApi(page, { down: true });
    await page.goto("/squads");
    await expect(status(page)).toHaveAttribute("data-link", "offline", { timeout: 7000 });
    await expect(status(page)).toHaveText(/Offline\s·\sLive count paused/);
    await expect(status(page)).not.toHaveText(/\d/);
    expect(errors).toEqual([]);
  });

  test("first heartbeat counts the visit and carries the path", async ({ page }) => {
    const bodies: Array<{ first?: boolean; path?: string }> = [];
    await mockApi(page);
    page.on("request", (req) => {
      if (req.url().endsWith("/presence/heartbeat") && req.method() === "POST") bodies.push(JSON.parse(req.postData() ?? "{}"));
    });
    await page.goto("/campaign/dextera");
    await expect(status(page)).toHaveAttribute("data-link", "connected");
    expect(bodies[0]).toEqual({ first: true, path: "/campaign/dextera" });
    await page.reload();
    await expect(status(page)).toHaveAttribute("data-link", "connected");
    expect(bodies.at(-1)?.first).toBe(false);
  });
});

test.describe("stats", () => {
  test("menu shows deployments from /stats", async ({ page }) => {
    await mockApi(page);
    await page.goto("/menu");
    await expect(page.getByText("Deployments")).toBeVisible();
    await expect(page.getByText("1,204")).toBeVisible();
    await expect(page.getByText("Since Dec 2026", { exact: true })).toBeVisible();
  });

  test("menu still fits 1440×900 once stats load", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await mockApi(page);
    await page.goto("/menu");
    await expect(page.getByText("1,204")).toBeVisible();
    const { scroll, inner } = await page.evaluate(() => ({ scroll: document.documentElement.scrollHeight, inner: window.innerHeight }));
    expect(scroll).toBeLessThanOrEqual(inner);
  });

  test("menu hides deployments when /stats fails", async ({ page }) => {
    await mockApi(page, { stats: "down" });
    await page.goto("/menu");
    await expect(status(page)).toHaveAttribute("data-link", "connected");
    await page.waitForTimeout(500);
    await expect(page.getByText("Deployments")).toHaveCount(0);
  });

  test("campaign dossier shows mission views", async ({ page }) => {
    await mockApi(page);
    await page.goto("/campaign");
    await expect(page.locator("span", { hasText: /^Route \/\/ \/campaign\/dextera/ }).first()).toContainText("312 views");
  });
});

test.describe("lobby", () => {
  test("ready: newest first, text only, long text stays inside", async ({ page }) => {
    const errors = consoleErrors(page);
    await mockApi(page);
    await page.goto("/comms");
    const feed = page.getByRole("list", { name: "Lobby messages, newest first" });
    await expect(feed.locator(":scope > li")).toHaveCount(SAMPLE_MESSAGES.length);
    await expect(feed).toContainText("<script>alert(1)</script> should print as text");
    expect(await feed.locator("script").count()).toBe(0);
    const overflow = await feed.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.getByText(/Lobby \/\/ Online/)).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("typing the hidden-emblem keys in the lobby triggers nothing (M6)", async ({ page }) => {
    await mockApi(page, { lobby: [] });
    await page.goto("/comms");
    await expect(page.getByText("Channel clear")).toBeVisible();
    const field = page.locator("#lobby-message");
    await field.click();
    for (const k of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]) await page.keyboard.press(k);
    await expect(field).toHaveValue("ba");
    await page.waitForTimeout(200);
    await expect(page.getByTestId("hud-toast")).toHaveCount(0);
  });

  test("posting a message inserts it at the top with a thanks line", async ({ page }) => {
    await mockApi(page, { lobby: [] });
    await page.goto("/comms");
    await expect(page.getByText("Channel clear")).toBeVisible();
    await page.locator("#lobby-name").fill("Ada");
    await page.locator("#lobby-message").fill("Hello from QA");
    await page.locator("#lobby-message").press("Enter");
    await expect(page.getByRole("status").filter({ hasText: "Sent — thanks" })).toContainText("Ada");
    const first = page.getByRole("list", { name: "Lobby messages, newest first" }).locator(":scope > li").first();
    await expect(first).toContainText("Hello from QA");
    await expect(first).toContainText("Sent");
    await expect(page.locator("#lobby-message")).toHaveValue("");
    await expect(page.locator("#lobby-name")).toHaveValue("Ada");
  });

  test("empty fields: no request, inline errors", async ({ page }) => {
    const calls = await mockApi(page, { lobby: [] });
    await page.goto("/comms");
    await expect(page.getByText("Channel clear")).toBeVisible();
    await page.getByRole("button", { name: /Send to lobby/ }).click();
    await expect(page.getByText("Name required")).toBeVisible();
    await expect(page.getByText("Message required")).toBeVisible();
    await expect(page.locator("#lobby-name")).toBeFocused();
    // Focused + invalid: red border stays, focus shows as a visible amber outline.
    const style = await page.locator("#lobby-name").evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(style).not.toBe("none");
    expect(calls.filter((c) => c === "POST /lobby")).toEqual([]);
  });

  test("429: cooldown countdown, text kept", async ({ page }) => {
    await mockApi(page, { post: "cooldown" });
    await page.goto("/comms");
    await page.locator("#lobby-name").fill("Ada");
    await page.locator("#lobby-message").fill("again");
    await page.locator("#lobby-message").press("Enter");
    await expect(page.getByText("Cooldown — try again in 42 sec.")).toBeVisible();
    // aria-disabled (not disabled) so focus stays on the button during the cooldown.
    await expect(page.getByRole("button", { name: /Cooldown/ })).toHaveAttribute("aria-disabled", "true");
    await expect(page.getByRole("button", { name: /Cooldown/ })).toContainText(/0:4\d/);
    await expect(page.locator("#lobby-message")).toHaveValue("again");
  });

  test("400 rejected: language filter message, field marked, text kept", async ({ page }) => {
    await mockApi(page, { post: "rejected" });
    await page.goto("/comms");
    await page.locator("#lobby-name").fill("Ada");
    await page.locator("#lobby-message").fill("rude words");
    await page.locator("#lobby-message").press("Enter");
    await expect(page.getByText(/blocked by the language filter/)).toBeVisible();
    await expect(page.locator("#lobby-message")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#lobby-message")).toHaveValue("rude words");
    await expect(page.locator("#lobby-message")).toBeFocused();
  });

  test("a link is refused with its own message", async ({ page }) => {
    await mockApi(page, { post: "rejected-links" });
    await page.goto("/comms");
    await page.locator("#lobby-name").fill("Ada");
    await page.locator("#lobby-message").fill("see spam.com");
    await page.locator("#lobby-message").press("Enter");
    await expect(page.getByText(/links aren’t allowed in the lobby/)).toBeVisible();
  });

  test("Esc in a field blurs; a second Esc goes back to the menu", async ({ page }) => {
    await mockApi(page);
    await page.goto("/comms");
    await page.locator("#lobby-message").focus();
    await page.keyboard.press("c");
    await expect(page.locator("#lobby-message")).toHaveValue("c");
    await page.keyboard.press("Escape");
    await expect(page.locator("#lobby-message")).not.toBeFocused();
    await expect(page.locator("#lobby-form-title")).toBeFocused();
    await expect(page.locator("#lobby-form-title")).toBeVisible();
    await expect(page).toHaveURL(/\/comms$/);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/menu$/);
  });

  test("lobby down: one offline frame with email and retry", async ({ page }) => {
    const errors = consoleErrors(page);
    await mockApi(page, { lobby: "down" });
    await page.goto("/comms");
    await expect(page.getByText("CH-01 // No signal")).toBeVisible({ timeout: 8000 });
    await expect(page.getByText(/Comms offline/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Retry link" })).toBeVisible();
    await expect(page.locator("#lobby-name")).toHaveCount(0);
    await expect(page.getByText(/Lobby \/\/ Offline/)).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe("no API calls where there shouldn't be", () => {
  for (const path of ["/recruiter", "/"]) {
    test(`${path} makes zero API requests`, async ({ page }) => {
      const hits: string[] = [];
      page.on("request", (req) => {
        if (req.url().startsWith(QA_API_URL)) hits.push(req.url());
      });
      await mockApi(page);
      await page.goto(path, { waitUntil: "networkidle" });
      await page.waitForTimeout(1500);
      expect(hits).toEqual([]);
    });
  }
});
