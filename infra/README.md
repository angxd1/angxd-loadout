# Loadout live backend

The live layer of the portfolio: **players online** in the HUD, **site visit and mission view counts**, and the **lobby guestbook** on COMMS. It runs on AWS with CDK (TypeScript). The site works fully without it: every live widget has a designed offline state, and recruiter mode never calls the API.

## Architecture

```
 Browser (angad-portfolio1.vercel.app)
   │  HTTPS, CORS locked to the production origin
   ▼
 API Gateway HTTP API ── stage throttle 10 req/s (burst 20); POST /lobby 1 req/s (burst 3)
   │
   ▼
 Lambda (Node 24, arm64, 128 MB, 5 s; Node 20 is deprecated on Lambda) ── lambda/api: routes, rate limits, filters
   │
   ▼
 DynamoDB (on demand, capped at 25 read / 25 write units/s, TTL on `ttl`)
   single table: CONFIG · RATE · ONCE · PRESENCE · STATS · LOBBY

 CloudWatch alarms (traffic spike, Lambda errors) ─┐
 AWS Budgets ($1/month, actual + forecast) ─────────┴─► email (SNS)
```

| Route | What it does |
|---|---|
| `POST /presence/heartbeat` | `{ first?, path? }` → marks this visitor online for 2 min and returns `{ online }`. The first heartbeat of a tab session counts a visit; a heartbeat on `/campaign/<slug>` counts a mission view. Both are deduped per visitor for 30 min on the server. |
| `GET /presence` | `{ online }`: visitors with a heartbeat in the last 2 minutes. |
| `GET /stats` | `{ visits, missions: { slug: n }, since }`: aggregate counters only. |
| `GET /lobby` | The 20 newest guestbook messages. |
| `POST /lobby` | `{ name ≤24, message ≤140 }` → 201, or 400 / 429. |

### Privacy
The raw IP address is **never stored**. Each request's IP is hashed with SHA-256 and a random 32-byte salt that lives only in the table (`CONFIG/salt`, created on first use), and only the first 20 hex characters are kept. That hash is the "visitor" for rate limits, dedupe and presence. Presence, rate-limit and dedupe rows expire automatically (DynamoDB TTL).

## Abuse protection

Each layer caps the one below it, so even a sustained attack can only cost a few dollars a day, and you get an email long before it adds up.

| Layer | Limit |
|---|---|
| API Gateway stage | 10 requests/s, burst 20 (excess gets 429 before reaching Lambda) |
| API Gateway `POST /lobby` route | 1 request/s, burst 3 |
| Per visitor, all routes | 120 requests/min |
| Per visitor, heartbeats | 20/min (clients send ~2/min) |
| Per visitor, lobby posts | 2 per 10 min **and** 5 per day |
| All visitors, lobby posts | 100 per day combined (a botnet can't flood it either) |
| DynamoDB | max 25 read + 25 write units/s (throttled, not billed, above that) |
| Request size | bodies over 2 KB are refused |
| Origin | POSTs must come from an allowed `Origin` |
| Lobby content | names: letters in any script (with combining marks), numbers, spaces, `. _ '`, dashes and emoji; no links or URLs; profanity filter (leetspeak, spacing and stretched spellings); control and invisible characters stripped; a hidden honeypot field silently drops bots |
| Alerts | email when >5,000 requests in an hour, when the Lambda errors, and when the month's bill (actual or forecast) passes $1 |

The API Gateway throttles are shared by everyone, by design: they protect the bill, not fairness. A single abusive client can saturate them, and then the live widgets show OFFLINE for everyone until it stops. The site keeps working, and the per-visitor limits stop any one visitor from filling the guestbook or skewing the counts.

Worst case with every cap saturated around the clock is roughly $2.50–3/day (API Gateway ~$0.90, DynamoDB writes ~$1.40, plus Lambda and reads). Typical portfolio traffic (≤10k visits/month) costs **$0–$0.50/month**: Lambda and DynamoDB stay inside the always-free allowances, and API Gateway charges about $1 per million requests.

## Deploy

Prerequisites: an AWS account, the AWS CLI configured (`aws configure` or SSO), and Node 22+.

```bash
cd infra
npm install
npx cdk bootstrap            # once per account/region
npx cdk deploy -c alertEmail=you@example.com
```

- `alertEmail` turns on the budget and alarms. Without it, synth prints a warning and **no** budget or alarms are created, so always pass it for a real deploy. AWS sends a confirmation email for the alarm topic; click it. It's passed at deploy time and never committed.
- Optional context: `-c allowedOrigins=https://a.example,https://b.example` (default: production only), `-c budgetLimitUsd=2`.
- The region comes from your AWS CLI profile (`AWS_REGION` / `CDK_DEFAULT_REGION`).
- Mission slugs come from `../content/content.json` at deploy time. Redeploy after adding a mission so its views count.

Then set the output `ApiUrl` as `NEXT_PUBLIC_API_URL` on Vercel (Production) and redeploy the site.

**Preview deployments show OFFLINE.** Their URLs aren't on the CORS allowlist; that's expected, and the offline state is designed for it.

### Teardown
`npx cdk destroy` removes everything except the DynamoDB table (kept on purpose, so guestbook messages and counters survive). Delete it in the console if you really want it gone.

## Moderation

There's no admin UI. To delete a lobby message, find it in the console (DynamoDB → Tables → the `LoadoutApi-Table…` table → Explore items → `pk = LOBBY`) and delete the item, or use the CLI:

```bash
TABLE=$(aws cloudformation describe-stacks --stack-name LoadoutApi --query "Stacks[0].Outputs[?OutputKey=='TableName'].OutputValue" --output text)
aws dynamodb query --table-name "$TABLE" --key-condition-expression "pk = :p" --expression-attribute-values '{":p":{"S":"LOBBY"}}' --no-scan-index-forward --max-items 20
aws dynamodb delete-item --table-name "$TABLE" --key '{"pk":{"S":"LOBBY"},"sk":{"S":"<sk from the query>"}}'
```

The word list is in `lambda/api/blocklist.ts`, ROT13-encoded so the repo doesn't read like a list of slurs.

## Develop and test

```bash
npm test                     # 33 unit tests: rate limits, filters, dedupe, stack guardrails
npm run local                # the real handlers on http://localhost:8787 with an in-memory store
```

Run the site against the local API with `NEXT_PUBLIC_API_URL=http://localhost:8787 npm run dev` (from the repo root; the local API allows `http://localhost:3000` by default, and `ALLOWED_ORIGINS` can change it).

Limits shared with the site (name/message length, heartbeat cadence) live in `../lib/live/limits.ts`, so client and server validation can't drift.
