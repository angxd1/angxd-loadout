import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp, type Req } from "../lambda/api/app.js";
import { MemoryStore } from "./memory-store.js";

const ORIGIN = "https://angad-portfolio1.vercel.app";

function setup(start = 1_800_000_000) {
  const store = new MemoryStore();
  let t = start;
  const app = createApp(store, { allowedOrigins: [ORIGIN], missions: ["dextera", "memolens"], now: () => t });
  const call = (r: Partial<Req> & { method: string; path: string }) => app({ ip: "203.0.113.7", origin: ORIGIN, ...r });
  const post = (path: string, body: unknown, ip = "203.0.113.7") => call({ method: "POST", path, body: JSON.stringify(body), ip });
  return { store, app, call, post, advance: (s: number) => (t += s) };
}

describe("presence", () => {
  it("counts distinct visitors active in the last 2 minutes", async () => {
    const { call, post, advance } = setup();
    await post("/presence/heartbeat", {}, "198.51.100.1");
    await post("/presence/heartbeat", {}, "198.51.100.2");
    assert.deepEqual((await call({ method: "GET", path: "/presence" })).body, { online: 2 });
    advance(121);
    await post("/presence/heartbeat", {}, "198.51.100.2");
    assert.deepEqual((await call({ method: "GET", path: "/presence" })).body, { online: 1 });
  });

  it("never stores the raw IP", async () => {
    const { store, post } = setup();
    await post("/presence/heartbeat", { visit: true });
    const keys = [...store.presence.keys(), ...store.counters.keys(), ...store.onceKeys.keys()].join(" ");
    assert.ok(!keys.includes("203.0.113.7"));
  });

  it("rate-limits heartbeats to 20 per minute per visitor", async () => {
    const { post } = setup(1_800_000_040 - (1_800_000_040 % 60));
    for (let i = 0; i < 20; i++) assert.equal((await post("/presence/heartbeat", {})).status, 200);
    const res = await post("/presence/heartbeat", {});
    assert.equal(res.status, 429);
    assert.ok(Number(res.headers?.["retry-after"]) > 0);
  });
});

describe("stats", () => {
  const visits = async (call: ReturnType<typeof setup>["call"]) => ((await call({ method: "GET", path: "/stats" })).body as { visits: number }).visits;

  it("counts a visit on a session's first heartbeat, once per visitor per 30 minutes", async () => {
    const { call, post, advance } = setup();
    await post("/presence/heartbeat", { first: true });
    await post("/presence/heartbeat", {});
    advance(60);
    await post("/presence/heartbeat", { first: true }); // a second tab, or a lying client
    assert.equal(await visits(call), 1);
    advance(31 * 60);
    await post("/presence/heartbeat", { first: true });
    assert.equal(await visits(call), 2);
  });

  it("reports when counting started", async () => {
    const { call, post } = setup(1_800_000_000);
    assert.equal(((await call({ method: "GET", path: "/stats" })).body as { since?: string }).since, undefined);
    await post("/presence/heartbeat", { first: true });
    assert.equal(((await call({ method: "GET", path: "/stats" })).body as { since?: string }).since, new Date(1_800_000_000_000).toISOString());
  });

  it("counts mission views from heartbeat paths: known missions only, once per visitor", async () => {
    const { call, post } = setup();
    await post("/presence/heartbeat", { path: "/campaign/dextera" });
    await post("/presence/heartbeat", { path: "/campaign/dextera" });
    await post("/presence/heartbeat", { path: "/campaign/made-up" });
    await post("/presence/heartbeat", { path: "/campaign" });
    await post("/presence/heartbeat", { path: "/campaign/memolens" }, "198.51.100.4");
    assert.deepEqual((await call({ method: "GET", path: "/stats" })).body, { visits: 0, missions: { dextera: 1, memolens: 1 } });
  });

  it("has no separate view endpoint", async () => {
    const { post } = setup();
    assert.equal((await post("/stats/view", { slug: "dextera" })).status, 404);
  });
});

describe("lobby", () => {
  it("posts and lists newest first", async () => {
    const { call, post, advance } = setup();
    assert.equal((await post("/lobby", { name: "Ada", message: "Great site" })).status, 201);
    advance(700);
    assert.equal((await post("/lobby", { name: "Grace", message: "Nice work" })).status, 201);
    const body = (await call({ method: "GET", path: "/lobby" })).body as { messages: Array<{ name: string }> };
    assert.deepEqual(body.messages.map((m) => m.name), ["Grace", "Ada"]);
  });

  it("validates name and message length", async () => {
    const { post } = setup();
    assert.deepEqual((await post("/lobby", { name: "", message: "hi" })).body, { error: "invalid", field: "name" });
    assert.deepEqual((await post("/lobby", { name: "x".repeat(25), message: "hi" })).body, { error: "invalid", field: "name" });
    assert.equal((await post("/lobby", { name: "x".repeat(24), message: "y".repeat(140) })).status, 201);
    assert.deepEqual((await post("/lobby", { name: "Ada", message: "y".repeat(141) })).body, { error: "invalid", field: "message" });
    assert.deepEqual((await post("/lobby", { name: "<script>", message: "hi" })).body, { error: "invalid", field: "name" });
  });

  it("accepts names in any script, dashes and emoji; refuses markup and stacked marks", async () => {
    const { post, advance } = setup();
    const names = ["ਅੰਗਦ ਸਿੰਘ", "देवनागरी", "தமிழ்", "Jean–Luc", "O’Brien", "Ada 👩‍💻", "👍🏽 Sam", "🇨🇦 Sam"];
    for (const [i, name] of names.entries()) {
      assert.equal((await post("/lobby", { name, message: "hi" }, `198.51.100.${i + 10}`)).status, 201, name);
      advance(1);
    }
    assert.deepEqual((await post("/lobby", { name: "a/b", message: "hi" })).body, { error: "invalid", field: "name" });
    assert.deepEqual((await post("/lobby", { name: "z\u0301\u0302\u0303\u0304\u0305", message: "hi" })).body, { error: "invalid", field: "name" });
  });

  it("rejects profanity and links hidden with invisible joiners", async () => {
    const { post, advance } = setup();
    for (const [message, reason] of [["f\u200duck", "language"], ["sh\u200cit", "language"], ["n\u200digger", "language"], ["bit\u200d.ly/x", "links"], ["www\u200d.spam", "links"]] as const) {
      assert.deepEqual((await post("/lobby", { name: "Ada", message })).body, { error: "rejected", reason }, JSON.stringify(message));
      advance(1);
    }
    assert.equal((await post("/lobby", { name: "f\u200duck", message: "hi" })).status, 400);
  });

  it("rejects profanity and links", async () => {
    const { post, store } = setup();
    assert.deepEqual((await post("/lobby", { name: "Ada", message: "this is sh1t" })).body, { error: "rejected", reason: "language" });
    assert.deepEqual((await post("/lobby", { name: "Ada", message: "f u c k" })).body, { error: "rejected", reason: "language" });
    assert.deepEqual((await post("/lobby", { name: "Ada", message: "visit cheap-pills.com" })).body, { error: "rejected", reason: "links" });
    assert.equal(store.lobby.length, 0);
  });

  it("rate-limits posts: 2 per 10 minutes per visitor", async () => {
    const { post } = setup(1_800_000_000 - (1_800_000_000 % 600));
    assert.equal((await post("/lobby", { name: "Ada", message: "one" })).status, 201);
    assert.equal((await post("/lobby", { name: "Ada", message: "two" })).status, 201);
    const res = await post("/lobby", { name: "Ada", message: "three" });
    assert.equal(res.status, 429);
    assert.equal((res.body as { error: string }).error, "rate_limited");
    // A different visitor is unaffected.
    assert.equal((await post("/lobby", { name: "Bo", message: "hello" }, "198.51.100.9")).status, 201);
  });

  it("rate-limits posts: 5 per day per visitor", async () => {
    const { post, advance } = setup(1_800_000_000 - (1_800_000_000 % 86_400));
    for (let i = 0; i < 5; i++) {
      assert.equal((await post("/lobby", { name: "Ada", message: `msg ${i}` })).status, 201);
      advance(601);
    }
    assert.equal((await post("/lobby", { name: "Ada", message: "six" })).status, 429);
  });

  it("caps all visitors combined at 100 posts per day", async () => {
    const { post } = setup(1_800_000_000 - (1_800_000_000 % 86_400));
    for (let i = 0; i < 100; i++) assert.equal((await post("/lobby", { name: "Bot", message: `m${i}` }, `10.0.${i >> 8}.${i & 255}`)).status, 201);
    assert.equal((await post("/lobby", { name: "Late", message: "hi" }, "10.9.9.9")).status, 429);
  });

  it("invalid posts don't burn the rate limit", async () => {
    const { post } = setup(1_800_000_000 - (1_800_000_000 % 600));
    for (let i = 0; i < 5; i++) await post("/lobby", { name: "Ada", message: "" });
    assert.equal((await post("/lobby", { name: "Ada", message: "ok" })).status, 201);
  });

  it("honeypot: bots get a fake success and nothing is stored", async () => {
    const { post, store } = setup();
    const res = await post("/lobby", { name: "Bot", message: "hi", website: "http://spam" });
    assert.equal(res.status, 201);
    assert.equal(store.lobby.length, 0);
  });
});

describe("guards", () => {
  it("refuses POSTs without an allowed Origin", async () => {
    const { call } = setup();
    const body = JSON.stringify({ name: "Ada", message: "hi" });
    assert.equal((await call({ method: "POST", path: "/lobby", body, origin: undefined })).status, 403);
    assert.equal((await call({ method: "POST", path: "/lobby", body, origin: "https://evil.example" })).status, 403);
  });

  it("refuses oversized and malformed bodies", async () => {
    const { call } = setup();
    assert.equal((await call({ method: "POST", path: "/lobby", body: "x".repeat(3000) })).status, 413);
    assert.equal((await call({ method: "POST", path: "/lobby", body: "not json" })).status, 400);
    assert.equal((await call({ method: "POST", path: "/lobby", body: "[1,2]" })).status, 400);
  });

  it("caps any one visitor at 120 requests a minute across all routes", async () => {
    const { call } = setup(1_800_000_000 - (1_800_000_000 % 60));
    for (let i = 0; i < 120; i++) assert.equal((await call({ method: "GET", path: "/presence" })).status, 200);
    assert.equal((await call({ method: "GET", path: "/lobby" })).status, 429);
  });

  it("returns 404 for unknown routes and 503 when storage is down", async () => {
    const { call, store } = setup();
    assert.equal((await call({ method: "GET", path: "/admin" })).status, 404);
    store.fail = true;
    const orig = console.error;
    console.error = () => {};
    try {
      assert.equal((await call({ method: "GET", path: "/presence" })).status, 503);
    } finally {
      console.error = orig;
    }
  });
});
