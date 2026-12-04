# MILESTONES.md — Build order

Work top to bottom. One milestone at a time. Each starts with an art-director brief and ends with art-director + QA review (see CLAUDE.md "Milestone loop"). Commit after every logical step.

**Autonomy:** build Milestone 1, deploy it (with Angad's approval at each push/deploy), produce the gaps report, then **stop**. Every later milestone also ends with a stop and waits for Angad to say "next".

---

## M1 — Foundation + Recruiter Mode + Deploy + Gaps report
**Goal:** a live, clean, fast portfolio at angad-portfolio1.vercel.app that a recruiter can use today — built with the content gaps hidden.

Build
- Git setup + first commit of the kit (CLAUDE.md "Git & commits").
- Next.js + TS + Tailwind scaffold, fonts, colour tokens from DESIGN.md §3 as CSS variables + Tailwind theme.
- `content.json` zod schema + loader + `isFilled()` helper + `content:check` script.
- Original `<Emblem>` SVG (used for favicon + OG image).
- `/recruiter` per DESIGN.md §11 "RECRUITER MODE", fully gap-tolerant (hidden empty fields/sections, no empty image boxes; projects without images use a small HUD-schematic of their `architecture` or stack chips instead).
- Temporary `/` that redirects to `/recruiter` (M2 replaces it).
- Resume: `Angad_Singh_Resume.pdf` (web version, no phone) moved to `/public`, linked from recruiter mode.
- Metadata, `metadataBase`, OG image (dark, amber accent, name + role + proof bar), favicon.
- QA tooling: `qa:shots`, `qa:smoke`.
- GitHub repo + Vercel deploy to the existing `angad-portfolio1` project (CLAUDE.md "GitHub + Vercel").
- `content-auditor` → `GAPS.md`, shown in full to Angad.

Accept when
- Name, role, status and proof bar visible above the fold at 390 and 1440.
- Resume, GitHub, LinkedIn and email reachable in 1 click.
- No rendered "TODO", no empty image boxes, no empty sections. Page looks finished.
- Lighthouse mobile ≥93 performance, ≥95 accessibility/SEO (performance target lowered from 95 by the owner, 4 Dec 2026).
- OG tags use `https://angad-portfolio1.vercel.app` (no localhost).
- Live on production (or Angad explicitly deferred deploy).
- `GAPS.md` exists and was shown to Angad.
- Commit history: many small conventional commits (expect ~15–40).

**→ STOP. Wait for Angad's answers to GAPS.md, apply them, then wait for "start Milestone 2".**

---

## M2 — Boot, Title, Main Menu + HUD kit
Build
- HUD components from DESIGN.md §5 (all of them, one commit each), textures from §6.
- Boot sequence (§7): ≤1.8s, skippable, auto-skipped for returning visitors and reduced motion.
- Title screen with wordmark, "PRESS ENTER / CLICK TO DEPLOY", visible RECRUITER MODE link.
- Audio engine (§8): tick/confirm/back/boot cues synthesized with Web Audio, unlocked on title press, toggle persisted.
- Main menu: left list + right preview panel; keyboard (↑↓, W/S, Enter, Esc), mouse, touch.
- Persistent HUD (§2).
- `/` now = boot → title → menu.

Accept when
- Name + role readable within 2s of load.
- Every menu item reachable and selectable by keyboard alone; focus visible.
- No console errors; no layout shift between boot/title/menu.
- Intentional at 390 and 1440. Art director: "feels like a tactical shooter menu, original, not a copy."

**→ STOP. Report. Wait for "next".**

---

## M3 — CAMPAIGN (missions)
Build
- `/campaign` list + preview; `/campaign/[slug]` briefing template per DESIGN.md §11.
- HUD-schematic architecture diagram component driven by `architecture` array.
- Status stamps, NEXT MISSION navigation, screen transitions.

Accept when
- Dextera briefing is the strongest page on the site.
- Hackathon-prototype note shown for Dextera (no implied clinical use).
- Every briefing readable by a recruiter in ≤30s; empty fields hidden cleanly.

**→ STOP. Report. Wait for "next".**

---

## M4 — SQUADS, CREATE-A-CLASS, BARRACKS, COMMS, INTEL, OPTIONS
Build
- All remaining screens per DESIGN.md §11. Emblems as original SVGs.
- Skills show "used in" links instead of fake percentages.
- INTEL: embedded resume + download.
- OPTIONS: sound, ambient, reduced motion, replay boot, recruiter mode.

Accept when
- Resume reachable in ≤2 clicks from any screen.
- Every number shown comes from content.json.

**→ STOP. Report. Re-run content-auditor and show Angad any remaining gaps. Wait for "next".**

---

## M5 — Live backend on AWS (the resume-worthy part)
Before starting: confirm with Angad that the AWS CLI is configured (`aws sts get-caller-identity`) and which account/region to use. Ask before every `cdk deploy`.

Build (CDK in `/infra`)
- DynamoDB table(s) + Lambda (Node 20) + API Gateway HTTP API.
- `GET /presence` + `POST /presence/heartbeat` → "PLAYERS ONLINE" (visitors active in last 2 min, TTL items).
- `GET /stats` → total deployments (visits), missions viewed (aggregate, no personal data).
- `GET/POST /lobby` → guestbook "lobby chat": name ≤24 chars, message ≤140 chars, rate-limited per salted IP hash, profanity filter, no login.
- CORS locked to production domain(s). Billing-safe defaults (on-demand DynamoDB, throttling on API Gateway).
- Frontend widgets degrade gracefully ("COMMS OFFLINE").
- README section: architecture diagram, how to deploy, rough monthly cost (~$0 on free tier).

Accept when
- Widgets work against deployed API and fail gracefully when it's down.
- No secrets in the repo. Rate limiting verified.

**→ STOP. Report. Wait for "next".**

---

## M6 — Polish & extras
- Gamepad API support.
- Ambient audio bed (synthesized or CC0), off by default.
- 404 page as "MISSION FAILED — RETURN TO LOBBY".
- Easter egg (e.g. Konami code unlocks a hidden emblem).
- Performance pass: Loadout ≥85 mobile perf, ≥95 a11y.
- Optional: lazy-loaded 3D emblem/operator model (R3F) only if it doesn't hurt LCP.
- Final README: what this is, architecture, stack, screenshots — written for recruiters who open the repo.

**→ STOP. Final report.**

---

## Backlog
- Mini-game with leaderboard backed by DynamoDB.
- Replay-style showcase of a project demo video.
- Seasonal "prestige" updates when new projects ship.
