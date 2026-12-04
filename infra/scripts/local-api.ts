/**
 * Run the real API logic locally with an in-memory store, for development and
 * end-to-end checks without AWS:  npm run local  (then NEXT_PUBLIC_API_URL=http://localhost:8787)
 * Same routes, limits and filters as the Lambda; data is lost on exit.
 */
import { createServer } from "node:http";
import { createApp } from "../lambda/api/app.js";
import { MemoryStore } from "../test/memory-store.js";
import { readFileSync } from "node:fs";

const port = Number(process.env.PORT ?? 8787);
const origins = (process.env.ALLOWED_ORIGINS ?? "http://localhost:3000,http://127.0.0.1:3000").split(",");
const content = JSON.parse(readFileSync(new URL("../../content/content.json", import.meta.url), "utf8")) as { missions?: Array<{ slug?: string }> };
const app = createApp(new MemoryStore(), {
  allowedOrigins: origins,
  missions: (content.missions ?? []).flatMap((m) => (m.slug ? [m.slug] : [])),
});

createServer((req, res) => {
  const origin = req.headers.origin;
  const cors: Record<string, string> = origin && origins.includes(origin)
    ? { "access-control-allow-origin": origin, "access-control-allow-headers": "content-type", "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-expose-headers": "retry-after", vary: "origin" }
    : {};
  if (req.method === "OPTIONS") {
    res.writeHead(204, cors).end();
    return;
  }
  let body = "";
  req.on("data", (c: Buffer) => (body += c.toString("utf8")));
  req.on("end", async () => {
    const out = await app({ method: req.method ?? "GET", path: (req.url ?? "/").split("?")[0] ?? "/", ip: req.socket.remoteAddress ?? "0.0.0.0", origin, body });
    res.writeHead(out.status, { "content-type": "application/json", ...cors, ...out.headers }).end(JSON.stringify(out.body));
  });
}).listen(port, () => console.log(`local API on http://localhost:${port} (origins: ${origins.join(", ")})`));
