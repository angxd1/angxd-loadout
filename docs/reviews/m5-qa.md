QA — M5 — PASS (round 3, HEAD e46b458: 0 BLOCKER, 0 MAJOR; deploy-time checks pending)

Scope: live backend (infra/), live widgets (lib/live, LinkStatus, LiveStats, Lobby*), QA builds. Nothing is deployed to AWS yet (no AWS CLI on this machine). I judged deploy-readiness from `cdk synth`, the infra unit tests, a direct probe of `handler.ts`, and the mocked live build.

## Re-review history
- Round 1 (HEAD 6af3637): 2 MAJOR. The profanity filter blocked ordinary text ("Nigeria", "mini game"), and the name rule rejected Indic scripts.
- Round 2 (HEAD 9cfb3da): both fixed. A new MAJOR appeared: once `clean()` kept zero-width joiners, a joiner inside a word hid it from both the language filter and the link filter.
- Round 3 (HEAD e46b458): the joiner bypass is fixed in e61c473; verified below. No open BLOCKER or MAJOR.

## Round 3 verification
Probe: each string goes through `clean()`, then `isProfane()` / `hasLink()`.
- **Blocked now:**
  - `f\u200duck`, `sh\u200cit` and `n\u200digger` are cleaned to plain `fuck`, `shit` and `nigger`, then blocked.
  - `bit\u200d.ly/x` and `www\u200d.spam` are flagged as links.
  - Words hidden with variation selectors are blocked: `f\ufe0fuck` and `f\ufe0euck`.
  - Words with an RTL override in front are blocked: `\u202efuck`.
- **Still pass:** `👩‍💻 hi`, `می‌خواهم`, `नम‌स्ते`, `ਅੰਗਦ`, `Hello from Nigeria`, `mini game`.
- **Residual:** other invisible characters still pass as `f uck`. These are U+2060, the soft hyphen, ZWSP and tag characters. `clean()` turns each of them into a plain space, so the stored text visibly reads "f uck", the same as someone typing a space. Accepted as a MINOR filter limitation (see MINOR 11).

Checks at HEAD e46b458:
- `npm run lint`: exit 0
- `npm run typecheck`: exit 0
- `npm run qa:smoke`: 128/128. Both builds are newer than the last code commit.
- `cd infra && npx tsc --noEmit`: exit 0
- `cd infra && npm test`: 36/36
- `cdk synth`: clean apart from the expected warning that no alertEmail was given
- No "TODO" in the built HTML
- `AGENTS.md` is now in `.gitignore:24`

Fixes verified across rounds:
- Lobby filter:
  - No more false positives on ordinary text.
  - Names in Indic scripts, with combining marks, dashes and emoji (including skin tones and flags) are accepted.
  - Zalgo text is rejected.
  - Invisible joiners can no longer hide blocked words or links.
- Link rejections get their own message.
- Pressing Esc in a field lands on a heading that becomes visible when focused.
- During cooldown, SEND stays focusable (`aria-disabled`) and keeps focus.
- Invalid fields keep the red border, with an amber outline when focused.
- The SENT tag clears after 4s.
- README: worst-case cost is $2.50–3 a day, Node 22+, a note that the API throttles are shared, and an alertEmail warning.
- The title page no longer bundles zod.

## ACCEPTANCE CRITERIA
- ✅ **DynamoDB + Lambda + HTTP API in CDK.** The template has:
  - a PAY_PER_REQUEST global table with max 25 RRU/WRU, TTL on `ttl`, retained on teardown;
  - a nodejs24.x arm64 Lambda (128 MB, 5 s, 1-week logs). Node 24 is a justified deviation: Node 20 was deprecated on Lambda on 2026-04-30.
- ✅ **`GET /presence` + `POST /presence/heartbeat`:** 2-minute window, TTL'd presence rows. Tested.
- ✅ **`GET /stats`:** aggregate visits and mission views counted from heartbeats, deduped per visitor for 30 min, known slugs only. Tested.
- ✅ **`GET/POST /lobby`:** name ≤24, message ≤140, rate limits per salted IP hash, profanity and link filters that also catch invisible characters, a honeypot, no login.
- ✅ **CORS locked:** `AllowOrigins` is only `https://angad-portfolio1.vercel.app`, `retry-after` is exposed, and the Lambda also checks Origin on POST.
- ✅ **Billing-safe throttling:**
  - stage: 10 rps, burst 20;
  - `POST /lobby` route: 1 rps, burst 3 (RouteSettings verified);
  - DynamoDB throughput caps.
- ✅ **Graceful degradation:**
  - With the API unset: zero cross-origin requests and no digits.
  - Live build: offline within 6 s, an offline lobby frame with retry, and stats hidden on failure.
  - Recruiter mode and the title screen make zero API requests.
- ✅ **README:** architecture, deploy, cost, moderation, preview shows OFFLINE, local dev.
- ⏳ **Widgets work against the deployed API:** cannot be verified until `cdk deploy`. They are verified against mocks and the in-memory app only.
- ✅ **No secrets in repo:** no `.env`, `cdk.out` or `cdk.context.json` tracked. The only emails in infra/ are placeholders, and history has no real alert email.
- ✅/⏳ **Rate limiting:** verified at unit level (heartbeat 20/min, lobby 2/10 min, 5/day, 100/day global, 120/min all routes, Retry-After header and body). Still to verify live against DynamoDB and API Gateway.

## BLOCKER
- none

## MAJOR
- none (round 2 joiner bypass fixed in e61c473; verified above)

## MINOR
1. **Optional alertEmail** (`infra/lib/loadout-stack.ts:105, :138`): budget and alarms exist only with `-c alertEmail=…`. Accepted, given the reason and the stronger README warning. Remember to pass it on the real deploy.
2. **Shared throttles** (`infra/lib/loadout-stack.ts:89-93`): API Gateway throttles are shared, so one client at 1 rps can lock everyone out of posting, or take the live layer offline at 10 rps. Now documented. The UI degrades by design and cost stays bounded.
3. **Fixed-window boundary burst** (`infra/lambda/api/app.ts`, limit()): up to 4 posts can land within seconds across a window edge. The 5/day cap bounds it.
4. **Permanent, co-located salt:** the table owner can reverse an IPv4 address from its hash. The privacy claim on the form ("Your IP isn't stored") stays literally true, and hashes expire within about a day. Accepted. If the API ever goes dual-stack, hash the IPv6 /64.
5. ~~**Name emoji gaps:** skin tones and flags were rejected.~~ Fixed in e61c473.
6. **Live-region repeats** (`components/screens/Lobby.tsx:94-96`): the new-message status text is not re-announced when it repeats ("1 new message" twice). `incoming.n` is still unused.
7. **Honeypot body** (`infra/lambda/api/app.ts`): the fake 201 body `{ ok: true }` fails the client schema. If autofill ever fills the honeypot, a human sees "LINK DROPPED".
8. **Raw-IP test** (`infra/test/app.test.ts`): the "never stores the raw IP" test checks only keys. The `handler.ts` adapter is untested; I probed it manually (403, 413 on a base64 body, 400). Accepted.
9. **Counting semantics:** "players online" and visits are per salted IP hash, and HUD-only. They undercount, which is the honest direction.
10. **Local dev server** (`infra/scripts/local-api.ts`): binds all interfaces and buffers unbounded bodies. Dev only.
11. **Known filter limits** (`infra/lambda/api/filter.ts`):
    - Invisible characters other than the joiners (U+2060, the soft hyphen, ZWSP, tag characters) become a visible space, so `f uck`-style spacing gets through.
    - Cyrillic or Greek lookalike letters are not mapped to Latin.
    - A word list can't be complete. The README's moderation section (deleting from the console or CLI) is the backstop.

## OTHER CHECKS (unchanged, still passing)
- **Privacy:** the raw IP is never stored, and lobby rows carry no hash. The IP comes from `requestContext.http.sourceIp`. The Lambda logs only route and error.
- **Repo and content rules:**
  - No "TODO" in built HTML.
  - No phone number.
  - No game or publisher names.
  - No `any`.
  - All storage access is wrapped in try/catch.
  - Mock guestbook entries live only in `qa/`.
- **Form a11y:**
  - labels, `aria-invalid`, `aria-describedby`;
  - a polite status line, announced once, with `aria-hidden` cooldown digits;
  - `aria-busy` while posting;
  - Enter submits; Shift+Enter is swallowed;
  - screen keys are ignored inside fields;
  - Esc gives visible focus on the heading, and Esc again goes to `/menu` (tested).
- **Console:** no errors in either Playwright project. The allowlist covers only resource errors from the API origin.

## Post-deploy checks
- **CORS:** preflight from the production origin returns ACAO plus exposed `retry-after`. A preview origin gets no ACAO.
- **Lobby limit:** a 3rd POST to `/lobby` within 10 min gets 429 with `retry-after`, and the UI countdown matches it.
- **Heartbeat limit:** the 21st heartbeat in a minute gets 429, and the HUD stays connected.
- **Data:** TTL is set on PRESENCE, RATE and ONCE rows. LOBBY rows have no hash. The CONFIG/salt row exists.
- **Alerts:** the SNS subscription is confirmed, and the budget is visible.

## NUMBERS
- Lighthouse /recruiter (mobile): not run (Lighthouse not installed locally).
- Lighthouse / (mobile): not run.
- First-load JS (gzip, summed from route HTML script tags):
  - /recruiter: about 185 KB (unchanged)
  - /: about 217 KB (round 1 measured about 253 KB; now below M4's 220 KB)
  - /menu: about 283 KB
  - /comms: about 261 KB
- Lambda bundle: 8.3 KB ESM, minified.
- Tests: smoke 128/128, infra 36/36.
- Commits this milestone: 42 (31 build commits plus 11 review fixes). All are conventional, one logical change each, with no padding and no generated files.
