import { App } from "aws-cdk-lib";
import { readFileSync } from "node:fs";
import { LoadoutStack } from "../lib/loadout-stack.js";

const app = new App();

/** Mission slugs come from the site's own content, so the API only counts real missions. */
const content = JSON.parse(readFileSync(new URL("../../content/content.json", import.meta.url), "utf8")) as {
  missions?: Array<{ slug?: unknown }>;
};
const missionSlugs = (content.missions ?? []).flatMap((m) => (typeof m.slug === "string" ? [m.slug] : []));

const origins = app.node.tryGetContext("allowedOrigins") as string[] | string | undefined;
const allowedOrigins = (Array.isArray(origins) ? origins : String(origins ?? "").split(",")).map((o) => o.trim()).filter(Boolean);

const alertEmail = (app.node.tryGetContext("alertEmail") as string | undefined) ?? process.env.LOADOUT_ALERT_EMAIL;
const budgetLimitUsd = Number(app.node.tryGetContext("budgetLimitUsd") ?? 1);

new LoadoutStack(app, "LoadoutApi", {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },
  description: "Loadout portfolio live backend: presence, stats, lobby guestbook.",
  allowedOrigins,
  missionSlugs,
  alertEmail: alertEmail || undefined,
  budgetLimitUsd,
});
