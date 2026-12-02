import { defineConfig, devices } from "@playwright/test";
import { QA_BASE_URL, QA_PORT } from "./routes";

/** Smoke tests run against a local production build (`next build` first). */
export default defineConfig({
  testDir: ".",
  testMatch: /.*\.spec\.ts/,
  fullyParallel: true,
  reporter: [["list"]],
  outputDir: "../test-results",
  use: { baseURL: QA_BASE_URL, ...devices["Desktop Chrome"] },
  webServer: {
    command: `npx next start -p ${QA_PORT} -H 127.0.0.1`,
    cwd: "..",
    url: `${QA_BASE_URL}/recruiter`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
