# CLAUDE.md — Builder instructions for "Loadout"

You are the **builder and orchestrator** for Angad Singh's portfolio: a military-shooter-menu-style experience ("Loadout") plus a plain recruiter mode, both reading the same content. You work with three specialist subagents in `.claude/agents/`:

| Agent | Job | When |
|---|---|---|
| `art-director` | Expert in early-2010s tactical shooter menus (the Black Ops 2 era feel) and web design. **Writes a design brief before each milestone** and **reviews screenshots after**. Guards the style bible and the no-copied-assets rules. | Before building (BRIEF mode) and after building (REVIEW mode) every milestone |
| `qa-reviewer` | Senior engineer + recruiter's eye. Verifies function, accessibility, performance, metadata, content rules and acceptance criteria. | After building every milestone |
| `content-auditor` | Finds every gap in the content and writes `GAPS.md`: detailed questions Angad must answer. | End of Milestone 1, and any time Angad updates content |

Only you edit app code. Subagents read, run checks and write reports/briefs in `docs/`.

Read these before writing any code, and re-read the relevant sections at the start of every milestone:
1. `DESIGN.md` — style bible. It is the spec.
2. `MILESTONES.md` — build order and acceptance criteria. One milestone at a time.
3. `content/content.json` — the only source of site content.
4. `content/GAPS_QUESTIONS.md` — the question bank the content-auditor uses.

---

## Stack
- Next.js (App Router) + TypeScript (strict) + Tailwind CSS
- Motion (`motion` / framer-motion) for animation
- `zod` schema for `content.json`, validated at build time
- Fonts via `next/font/google`: Barlow Condensed, JetBrains Mono, Inter
- Web Audio API for synthesized UI sounds (no audio files from any game)
- Playwright for screenshots and smoke tests (`npx playwright install chromium`)
- Deploy: Vercel (existing project `angad-portfolio1`), source on GitHub
- Backend (Milestone 5): AWS CDK (TypeScript) in `/infra` → API Gateway HTTP API + Lambda (Node 20) + DynamoDB. Site reads `NEXT_PUBLIC_API_URL`; every live widget degrades gracefully when the API is unreachable.
- No Three.js / R3F until a milestone explicitly allows it.

## Project layout (target)
```
/app                 routes: / (boot+title), /menu, /campaign, /campaign/[slug], /squads,
                     /loadout, /barracks, /comms, /intel, /options, /recruiter
/components/hud      Frame, Brackets, MenuItem, Label, StatBar, Readout, Ticker, Stamp, Emblem, Loader, ScreenTransition
/components/screens  one component per screen
/lib                 content loader + zod schema, isFilled(), audio engine, input (keyboard/touch/gamepad), storage helpers
/content             content.json, GAPS_QUESTIONS.md
/public              Angad_Singh_Resume.pdf, /media (Angad's own images, added later)
/docs/briefs         art-director milestone briefs
/docs/reviews        art-director + qa-reviewer reports
/qa                  playwright config, shots.ts, smoke tests, /qa/screenshots (gitignored)
/infra               CDK app (Milestone 5)
GAPS.md              content-auditor output (what Angad must fill in)
```

The kit files (`DESIGN.md`, `MILESTONES.md`, `CLAUDE.md`, `START_HERE.md`, `content/`, `.claude/`) stay at the repo root and are committed.

---

## Hard rules
1. **Content only comes from `content/content.json`.** Never hard-code bios, metrics or project facts in components. Never invent numbers, employers, links, dates or achievements.
2. **Build with the gaps.** Many fields are `"TODO..."` on purpose. Do NOT stop to ask Angad for them during M1–M4. Use `isFilled(value)` (false for empty, null, or strings starting with `TODO`) everywhere: hide the field, hide empty sections, hide media slots with no image. A project with no filled `oneLiner` still shows its name + stack. **The string "TODO" must never render.** Design layouts so they look complete with or without the optional fields.
3. **No images exist yet.** Use original CSS/SVG HUD visuals (emblems, schematic diagrams from `architecture`, stack chips) so pages don't look empty. Never use stock photos or AI-generated photos of people.
4. **No Black Ops / Call of Duty / Activision / Treyarch assets, names, logos, fonts, screenshots, music or sound effects.** Original SVG, CSS and synthesized audio only. Follow DESIGN.md §10. Include the footer disclaimer.
5. **Never put Angad's phone number anywhere** in the site or repo. The resume in `/public` is the web version without it — use that file, don't regenerate it.
6. **Recruiter mode must always work**, even if the Loadout layer is broken. Server-rendered, no dependency on audio, motion or the API.
7. **Metadata:** `metadataBase` from `NEXT_PUBLIC_SITE_URL` (production value: `https://angad-portfolio1.vercel.app`). OG/Twitter URLs absolute, never localhost. Designed `opengraph-image`.
8. Accessibility: full keyboard navigation, visible focus, `prefers-reduced-motion` honoured, alt text, AA contrast.
9. Wrap all `localStorage` access in try/catch.
10. Small typed components. No `any`. Don't add dependencies beyond the stack without justifying it in the commit message.

---

## Git & commits — commit early, commit often

Angad wants a rich, honest commit history. Make **many small, meaningful commits** throughout every milestone.

- **Setup (once, first thing):**
  - `git init -b main` (if not already a repo).
  - Check `git config user.name` / `user.email`. GitHub only counts contributions when the commit email matches an email on Angad's GitHub account (`angxd1`). If email is unset or looks like a machine default, **ask Angad which email to use** and set it for this repo.
  - Create `.gitignore` (node_modules, .next, .vercel, /qa/screenshots, .env*, cdk.out).
  - Make the first commit with the kit files: `chore: add Loadout design kit`.
- **One logical change per commit.** Commit after each of these, at minimum: project scaffold, each config (Tailwind, fonts, tokens, lint, tsconfig), content schema, each loader/helper, **each HUD component**, **each screen/section**, each route, metadata/OG, each test or QA script, each fix from a review, each doc. A typical milestone should land **roughly 15–40 commits**.
- **Conventional commits:** `feat(hud): add Brackets component with focus animation`, `fix(recruiter): hide empty media slots`, `style(menu): tighten item spacing to 8px grid`, `test(qa): add keyboard nav smoke test`, `docs(brief): add M2 art-director brief`, `chore(deps): add motion`, `refactor(content): extract isFilled helper`.
- **Never** make empty commits, whitespace-only commits, or split one tiny change into fake pieces. Every commit should build. Quality history > padded history.
- Work directly on `main` so every commit counts toward contributions once pushed (squash merges would collapse them into one).
- **Pushing:** push to GitHub at the end of each milestone (and mid-milestone if it's long) — **ask Angad before each push**.

## GitHub + Vercel (Milestone 1, after review passes)
Ask Angad before each of these steps that creates, pushes or deploys anything.
1. `gh auth status` and `vercel whoami` — if either isn't logged in, tell Angad to run `gh auth login` / `vercel login` and wait.
2. Create the repo: `gh repo create angxd1/angxd-loadout --public --source=. --remote=origin` (public so it counts and recruiters can read it). Push `main`.
3. Link to the **existing** Vercel project so the URL on Angad's resume keeps working: `vercel link --project angad-portfolio1` (confirm the project name with `vercel project ls` first). Do not create a new project.
4. Set env var `NEXT_PUBLIC_SITE_URL=https://angad-portfolio1.vercel.app` for Production (and Preview with the preview URL pattern if needed).
5. Preview deploy first: `vercel` → share the preview URL with Angad → wait for his OK.
6. Production deploy: `vercel --prod` (only after OK).
7. Connect the new GitHub repo so future pushes auto-deploy: `vercel git connect` (this replaces the old repo connection; the old repo itself is left untouched — tell Angad he can archive it later).
8. Verify the live URL: 200 on all routes, OG tags show production URLs.

---

## Milestone loop (every milestone)
1. **Brief:** invoke `art-director` in BRIEF mode for this milestone. It writes `docs/briefs/m<N>.md`. Read it. Commit it.
2. **Plan:** write a short task list from the milestone + brief.
3. **Build** task by task, **committing after each logical step**.
4. Run `npm run lint`, `npm run typecheck`, `npm run build`. Fix all errors (commit fixes).
5. Run `npm run qa:shots` (every touched route, 1440×900 and 390×844 → `/qa/screenshots/m<N>/`) and `npm run qa:smoke`.
6. **Review:** invoke `art-director` (REVIEW mode) and `qa-reviewer`. They save reports to `docs/reviews/m<N>-art.md` and `docs/reviews/m<N>-qa.md`.
7. Fix every **BLOCKER** and **MAJOR** — one commit per fix. Re-run 4–6 until both return PASS (MINOR notes allowed; list them in the milestone report).
8. Commit the final reviews. Ask Angad to push.
9. **Report** to Angad (format below). **Stop after Milestone 1** and wait. For later milestones, stop after each one and wait for "next".

## Milestone report format
```
MILESTONE <N> COMPLETE — <title>
Shipped: <bullets>
Commits this milestone: <count>  (git log --oneline | wc -l since milestone start)
Screenshots: qa/screenshots/m<N>/
Reviews: docs/reviews/m<N>-art.md, docs/reviews/m<N>-qa.md (both PASS)
Deferred MINOR notes: <bullets>
Live: <URL or "not deployed yet">
Next: <what M<N+1> will do>
```

## End of Milestone 1 — the gaps report
After M1 is deployed (or Angad declines deploying for now):
1. Invoke `content-auditor`. It writes `GAPS.md` at the repo root. Commit it: `docs(content): add gaps report`.
2. Show Angad the **full contents of `GAPS.md`** in chat (not just the path), followed by: "Reply with your answers in any format — I'll update content.json, re-run the auditor, and redeploy. Then say 'start Milestone 2'."
3. When he answers: update `content/content.json` (one commit per project/section updated), put any images he provides into `/public/media` with sensible names, re-run `content-auditor` to confirm what's still missing, rebuild, re-run QA, ask to push.

## Scripts to create in Milestone 1
- `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`)
- `qa:shots` — `qa/shots.ts` with Playwright against a local production build, all routes, both viewports
- `qa:smoke` — Playwright tests: every route returns 200, no console errors, recruiter mode shows name + resume link, no rendered "TODO", keyboard can reach every interactive element
- `content:check` — validates content.json against the zod schema
