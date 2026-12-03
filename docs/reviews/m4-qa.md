QA — M4 — PASS

Reviewed at HEAD `99918a8` (M4 range `dd565dc..99918a8`). The first pass ran on `27e017f` and found one MAJOR: `/intel` scrolled sideways at 390px. The builder fixed it during the review in `0ff6017` (plus the regression test in `e3da95b`). I re-ran everything on `99918a8`, and the fix is verified below.

Commands on `99918a8`:
- `npm run lint`: clean.
- `npm run typecheck`: clean.
- `npm run build`: 36 static pages.
- `npm run content:check`: valid (16 unfilled fields hidden).
- `npm run qa:smoke`: **107 passed**.

On top of that, I ran my own Playwright probes against `next start`, covering keyboard models, overflow at 390/768/1024/1440, console, CLS, reduced motion, ambient teardown, replay boot and tap-target sizes.

ACCEPTANCE CRITERIA
- ✅ **All remaining screens per DESIGN.md §11.**
  - `/squads`, `/loadout`, `/barracks`, `/comms`, `/intel` and `/options` all return 200 with their own screen codes (SCR-03…08), hints and the disclaimer.
  - Every menu item opens its screen.
  - The emblems are original SVGs (`components/hud/Commendation.tsx`) drawn from the numbers in each subtitle.
- ✅ **Skills show "used in" links, not fake percentages.**
  - Chips show content-derived counts; the inspect panel has a coverage strip plus USED IN/ROLES rows that link to briefings and `/squads#id`.
  - Smoke asserts that `main` contains no `\d+%`.
  - Zero-evidence skills (JavaScript, Java, C, REST APIs, Git) show `No linked mission on file`.
  - The podium perk links Dextera and never Doceo. SQL shows `via PostgreSQL`.
- ✅ **INTEL: embedded resume + download.**
  - At ≥768 an `<object data="/Angad_Singh_Resume.pdf#view=FitH">` is shown, with real fallback content inside, so the frame is never blank.
  - Solid amber `DOWNLOAD PDF` uses `<a download>`.
  - Keys: `D` triggers a download (`Angad_Singh_Resume.pdf`), and `O`/Enter open a new tab.
  - The phone card with `OPEN PDF ↗` is above the fold.
  - The PDF is served as `application/pdf`, with no X-Frame-Options/CSP blocking.
  - "Last updated" (§11) is correctly hidden until `operator.resumeUpdated` is filled.
- ✅ **OPTIONS: sound, ambient, reduced motion, replay boot, recruiter mode.**
  - All 5 rows work with ↑↓ and ←→, and Enter on BOOT goes to `/` with the boot overlay playing.
  - With the OS asking for reduced motion, the MOTION row reads `REDUCED · SYSTEM`.
  - REDUCED sets `html[data-motion="reduce"]` before paint (inline script in try/catch) and persists across reload. Under it the boot overlay isn't shown and the ticker hides everything except its `ul`.
  - Ambient is off by default. With it on, 2 low oscillators were live on `/options`; after client navigation to `/recruiter` there were 0. A direct load of `/recruiter` creates no AudioContext.
- ✅ **Resume reachable in ≤2 clicks from any screen.**
  - At 1440: 1 click via the HUD `RESUME ↗` (≥1024) on every Loadout screen.
  - At 390: 2 clicks via `RECRUITER ↗` → Resume. COMMS and INTEL are 1 click at all widths.
  - Smoke covers `/menu`, `/campaign`, a briefing and all six M4 routes at both viewports.
- ✅ **Every number shown comes from content.json.**
  - Smoke scans `/barracks` `main` text nodes against a set built from content.json.
  - Service-record values are printed verbatim, with no count-up.
  - Intro counts (`4 roles, 2 active`, `36 skills in 5 slots`), chip counts and timeline years are all computed.
  - I found no numeric literals in M4 screen TSX.
  - Exceptions, by design in the brief: the file size (`65 KB`, via fs stat) and the live clock.

**Keyboard models (verified):**
- **SQUADS:**
  - ↓ from load focuses SQD-01, then SQD-02.
  - Enter on AWS SBG goes to `/campaign/openclaw`.
  - `#aws-student-builder-group-mcmaster` focuses that row on load.
  - Tab reaches the footer chips.
  - Esc goes to `/menu` with SQUADS focused.
- **LOADOUT:**
  - The grid is a single Tab stop.
  - ←→ wrap within a slot, ↑↓ keep the column, Home/End work, and W/A/S/D mirror the arrows.
  - Selection mirrors `?skill=` through replaceState, and `?skill=sql` preselects.
  - Enter moves to the first USED IN row.
  - Esc inside the panel returns to the selected chip; Esc in the grid goes to `/menu` with LOADOUT focused.
- **COMMS:**
  - ↑↓ wrap and Home works.
  - Tab from EMAIL goes to COPY.
  - `C` copies the email and the toast reads `COPIED // singa401@mcmaster.ca`.
- **INTEL:** `D` and `O`/Enter as above; keys are ignored inside the `<object>`.
- **OPTIONS:** ↑↓ select a row, ←→ change the value, Enter on RECRUITER goes to `/recruiter`.

**Metadata:**
- Titles match §4 (`Squads — experience · Angad Singh` and so on).
- Canonical, og:url and og:image are absolute `https://angad-portfolio1.vercel.app/...`, with no `localhost` anywhere.
- `/options` has `robots: noindex, follow` and is not in `sitemap.xml`. The other five are in the sitemap.
- `robots.txt` allows `/` and points to the production sitemap.
- `/opengraph-image` returns 200 `image/png`.

**Content and IP:**
- No `TODO`, `_editorNote` or `_notes` in built HTML.
- No phone-number pattern in the repo outside `node_modules`, `.next` and `.git`. The only hits are the rule text in `.claude/agents/qa-reviewer.md` and an old false-positive note.
- No `Call of Duty`, `Black Ops`, `Activision`, `Treyarch`, `COD`, `Create-a-Class`, `Combat Record`, `Pick 10`, `Wildcard` or `Prestige` in app, components, lib, public or the build. The disclaimer names no publisher.

**Robustness:**
- Every `localStorage` access goes through `lib/storage.ts` or the inline try/catch scripts.
- No `any`.
- Zero console errors or warnings on all six routes at 390, 768, 1024 and 1440.
- CLS is 0.0000 on all six routes.
- No horizontal overflow at any of the four widths (on `99918a8`).

BLOCKER
- None.

MAJOR
- None open.
  - Fixed during review: `components/screens/IntelScreen.tsx` (phone card). At 390px `/intel` had `scrollWidth` 402 because the non-wrapping FILE value pushed the implicit grid column wider. `0ff6017` fixed it; I re-verified `scrollWidth` = 390 and the phone card fits. `e3da95b` now fails any route that scrolls sideways at 390.

MINOR
- **`app/(loadout)/(hud)/barracks/page.tsx:11`: link previews show lowercased labels.**
  - The meta, OG and Twitter descriptions lowercase the service-record labels, so a LinkedIn or Slack preview reads `100+ employees briefed on azure ai · 200+ public-sector rfps analyzed · 10 exec team led`.
  - Fix: keep the content casing (`${r.value} ${r.label}`) and join with ` · `.
- **Tap targets under 24px at 390** (WCAG 2.5.8):
  - `components/screens/CommsScreen.tsx:208-210`: the lobby `Email me ›` link is 16px tall.
  - `components/screens/IntelScreen.tsx:87`: `Recruiter mode ›` is 14px tall.
  - Fix: add `inline-block py-1` (or `min-h-6 inline-flex items-center`) to both links.
- **`components/screens/SkillInspect.tsx:69`: duplicate Tab stops.** Each used coverage cell is a link, so Tab from a chip goes through 4 coverage cells before the USED IN rows, which point to the same briefings.
  - Fix: give the coverage-cell links `tabIndex={-1}`, since the USED IN rows are the keyboard path and Enter already jumps there.
- **`components/screens/LoadoutScreen.tsx:44`: chip names have no noun.** The accessible name reads `Python, used in 4`; screen readers don't get the new `title` tooltip.
  - Fix: `${name}, used in ${missions} projects and ${squads} roles`, with zero parts dropped.
- **List screens don't focus a row on load** (comms, options). Focus starts on `body` while row 01 is drawn selected, so the first ↓ lands on row 02 and the visitor never "arrives" on EMAIL or SOUND by keyboard.
  - Fix (in the shared nav hook): if `document.activeElement === body`, the first arrow should focus the active row without moving. Alternatively, focus the active row on mount for fine pointers.
- **`components/screens/CommsScreen.tsx` (copy button): undersized on phone.** It is 40×48; the brief asks for a 48px square. Fix: `w-12` below `sm`.
- **Phone bottom bar is translucent.** Content shows through it at 390 (`// SERVICE RECORD` on `/barracks`, the lobby line on `/comms`). This bar dates from before M4; it's the art-director's call. Fix: raise the bar's background opacity, or add `pb-[72px]` to `main` on phone so the last line clears it.
- **LOADOUT phone drawer: status is a glyph only.** USED IN rows show only the `◐`/`●` glyph; the status text is hidden visually. Consider `IN PROG`/`DONE` short text, or keep it for the art review.
- **Test coverage gaps:**
  - The ambient smoke test only covers a direct load of `/recruiter`. Add the client-navigation case (`/options` with ambient on → click RECRUITER MODE → live ambient oscillators = 0); my probe passed it.
  - The ≤2-click test treats any visible `/comms` or `/intel` link as a valid hop without checking that page at the same viewport. That's fine today, but tighten it if layouts diverge.
- **Lighthouse not run:** it isn't installed locally (`npx --no-install lighthouse` fails), and installing it would add a download. Run it on the Vercel preview for `/recruiter` and `/` at mobile.

NUMBERS
- Lighthouse /recruiter (mobile): not run (see MINOR). perf / a11y / SEO: n/a.
- Lighthouse / (mobile): not run. perf / a11y: n/a.
- First-load JS (gzip, summed from the route HTML script tags):

  | Route | First-load JS |
  |---|---|
  | /recruiter | 185.1 KB (unchanged from M3) |
  | / | 220.2 KB |
  | /squads | 223.4 KB |
  | /loadout | 224.2 KB |
  | /barracks | 224.6 KB |
  | /comms | 223.8 KB |
  | /intel | 219.4 KB |
  | /options | 224.8 KB |

  Nothing new is heavy or loaded eagerly. Recruiter mode doesn't pull in Loadout providers, audio or motion.
- CLS: 0.0000 on all six M4 routes.
- Commits this milestone: 41 (`dd565dc..99918a8`).
  - All conventional. Each one is a real logical change; none are empty or whitespace-only (I checked each diff with `-w`).
  - Author email is consistent.
  - Nothing generated or secret is tracked (`.next`, `node_modules`, `.env*`, `qa/screenshots`, `test-results` are all ignored).
  - `AGENTS.md` (written by `next dev`) and `docs/reviews/m4-art.md` are untracked. Commit or ignore them deliberately.
