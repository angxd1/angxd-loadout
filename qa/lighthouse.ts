/**
 * qa:lh — mobile Lighthouse (simulated throttling) against `next start`,
 * 3 runs per route, median reported. Needs `npm run build` first.
 * JSON goes to qa/lighthouse/ (gitignored). Lighthouse runs via npx as a
 * measurement tool; it is not a site dependency.
 *
 * "/ (skip boot)" runs with Chrome's forced reduced motion, which takes the
 * same no-boot path a returning visitor gets (Lighthouse resets storage, so
 * the `booted` flag can't be preset).
 */
import { execFile, spawn } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { chromium } from "@playwright/test";

const run = promisify(execFile);
const PORT = 3300;
const BASE = `http://127.0.0.1:${PORT}`;
const RUNS = 3;
const OUT = join(process.cwd(), "qa", "lighthouse");

const ROUTES: { name: string; path: string; flags?: string }[] = [
  { name: "/ (first visit)", path: "/" },
  { name: "/ (skip boot)", path: "/", flags: "--force-prefers-reduced-motion" },
  { name: "/menu", path: "/menu" },
  { name: "/campaign", path: "/campaign" },
  { name: "/campaign/dextera", path: "/campaign/dextera" },
  { name: "/barracks", path: "/barracks" },
  { name: "/comms", path: "/comms" },
  { name: "/recruiter", path: "/recruiter" },
];

type Report = { categories: Record<string, { score: number | null }>; audits: Record<string, { numericValue?: number }> };

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;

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

async function main() {
  await mkdir(OUT, { recursive: true });
  const server = spawn("npx", ["next", "start", "-p", String(PORT), "-H", "127.0.0.1"], { stdio: "ignore" });
  try {
    await waitForServer(`${BASE}/recruiter`);
    const chrome = chromium.executablePath();
    const rows: string[] = [];
    for (const route of ROUTES) {
      const perf: number[] = [];
      const a11y: number[] = [];
      const seo: number[] = [];
      const lcp: number[] = [];
      const tbt: number[] = [];
      const cls: number[] = [];
      for (let i = 0; i < RUNS; i++) {
        const file = join(OUT, `${route.name.replace(/[^a-z0-9]+/gi, "_")}-${i}.json`);
        await run(
          "npx",
          [
            "--yes",
            "lighthouse@12",
            `${BASE}${route.path}`,
            "--only-categories=performance,accessibility,seo",
            "--form-factor=mobile",
            "--output=json",
            `--output-path=${file}`,
            `--chrome-flags=--headless=new ${route.flags ?? ""}`.trim(),
            "--quiet",
          ],
          { env: { ...process.env, CHROME_PATH: chrome }, maxBuffer: 1 << 26 },
        );
        const report = JSON.parse(await readFile(file, "utf8")) as Report;
        perf.push(Math.round((report.categories.performance?.score ?? 0) * 100));
        a11y.push(Math.round((report.categories.accessibility?.score ?? 0) * 100));
        seo.push(Math.round((report.categories.seo?.score ?? 0) * 100));
        lcp.push(report.audits["largest-contentful-paint"]?.numericValue ?? 0);
        tbt.push(report.audits["total-blocking-time"]?.numericValue ?? 0);
        cls.push(report.audits["cumulative-layout-shift"]?.numericValue ?? 0);
      }
      const row = `| ${route.name} | ${median(perf)} | ${median(a11y)} | ${median(seo)} | ${(median(lcp) / 1000).toFixed(1)} s | ${Math.round(median(tbt))} ms | ${median(cls).toFixed(3)} |`;
      rows.push(row);
      console.log(row);
    }
    console.log(`\n| Route | Perf | A11y | SEO | LCP | TBT | CLS |\n|---|---|---|---|---|---|---|\n${rows.join("\n")}`);
  } finally {
    server.kill();
  }
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
