import { defineConfig, devices } from "@playwright/test";
import { LIVE_DIST_DIR, QA_BASE_URL, QA_LIVE_BASE_URL, QA_LIVE_PORT, QA_PORT } from "./routes";

/**
 * Two local production builds:
 * - "site": `npm run build` (.next), no API URL — the default, API-unset mode.
 * - "live": `npm run qa:build-live` (.next-live), fake API URL, every call mocked.
 */
export default defineConfig({
  testDir: ".",
  fullyParallel: true,
  reporter: [["list"]],
  outputDir: "../test-results",
  projects: [
    { name: "site", testMatch: /(smoke|m6)\.spec\.ts/, use: { baseURL: QA_BASE_URL, ...devices["Desktop Chrome"] } },
    { name: "live", testMatch: /live\.spec\.ts/, use: { baseURL: QA_LIVE_BASE_URL, ...devices["Desktop Chrome"] } },
  ],
  webServer: [
    {
      command: `npx next start -p ${QA_PORT} -H 127.0.0.1`,
      cwd: "..",
      url: `${QA_BASE_URL}/recruiter`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: `npx next start -p ${QA_LIVE_PORT} -H 127.0.0.1`,
      cwd: "..",
      env: { NEXT_DIST_DIR: LIVE_DIST_DIR },
      url: `${QA_LIVE_BASE_URL}/recruiter`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
