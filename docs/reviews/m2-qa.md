QA — M2 — PASS (re-review)

Re-reviewed at HEAD `2834602` after fix commits `8aded18`..`2834602`. Rebuilt with `npm run build`. Lint, typecheck and build are clean, and `qa:smoke` passed 29/29 in three consecutive runs. My own Playwright probes were re-run against a fresh production server.

ACCEPTANCE CRITERIA
- ✅ Name + role readable within 2s, including the boot.
- ✅ Every menu item is reachable and selectable by keyboard, and focus is visible. Arrows, W/S, Home/End, wrap, Enter on all 8 rows, and Esc/Backspace all work.
- ✅ No console errors, and no layout shift from boot to title to menu.
  - 0 console errors or warnings across first-visit, returning, phone and reduced-motion runs.
  - A direct load of `/menu` now has no layout-shift entries at all.
  - The only entry from title to menu is the decorative wipe edge. It comes from the user's own input (`hadRecentInput=true`), so it doesn't count toward CLS.
- ✅ Intentional at 390 and 1440 (screenshots).

FIX VERIFICATION
- BLOCKER (JS-off overlay): ✅ fixed. With JS disabled, the finished overlay computes to `visibility: hidden`. `elementFromPoint` returns the RECRUITER MODE and DEPLOY links themselves at both 1440 and 390, and clicking RECRUITER MODE lands on `/recruiter`.
- MAJOR (Enter before hydration): ✅ fixed. Enter pressed at `domcontentloaded` now navigates 6/6 (it was 0/6). After hydration it is still 6/6, focus lands on CAMPAIGN, and audio unlocks on that press.
- MINOR 1 (sound toggle shift): ✅ fixed. A direct load of `/menu` records no layout-shift entries.
- MINOR 2 (RECRUITER MODE row opening a new tab): ✅ fixed. That anchor no longer has a target. The only `target="_blank"` left on `/menu` is INTEL (the PDF), which is intended.
- MINOR 3–6 (sr-only ticker list, pure state updater, `suppressHydrationWarning`, REPLAY BOOT under reduced motion): ✅ fixed in the code. Each was a one-line review item and has its own commit.
- MINOR 7 (smoke coverage): ✅ fixed. Tests now cover JS-off `/` and `/menu`, a hydration-safe Enter, and layout shift on a direct `/menu` load.

BLOCKER
- none

MAJOR
- none

MINOR
- none outstanding from this review.

STILL HOLDING (re-checked)
- No `TODO` and no `localhost` in the built HTML.
- The `/recruiter` client chunks contain no audio, motion, input or `loadout:*` code.
- No `any` in the code.
- Pages render fine when localStorage throws.
- No AudioContext is created before a user gesture.

NUMBERS
- Lighthouse /recruiter (mobile): not run. Lighthouse isn't installed in the repo, so measure it on the Vercel preview.
- Lighthouse / (mobile): not run, same reason.
- First-load JS (gzip): /recruiter 184.6 KB, / 217.4 KB, /menu 245.3 KB.
- Commits this milestone: 66 (`f237768`..`2834602`)

---

## Previous review (superseded)

QA — M2 — CHANGES NEEDED (FAIL)

Reviewed at HEAD `472e373`, rebuilt fresh with `npm run build` after the builder's mid-review commits (011c993..472e373). Every finding below was re-checked against that build.

ACCEPTANCE CRITERIA
- ✅ Name + role readable within 2s of load. Smoke test `first visit: boot ends by 2s and the name is readable` passes. On a first visit the CSS boot fades by 1.8s. Returning and reduced-motion visitors never see a boot frame: the inline gate script runs before the overlay, and the overlay was not visible at `commit` under reduced motion.
- ✅ Every menu item reachable and selectable by keyboard alone; focus visible. The menu uses roving tabindex (`-1×7, 0` on the active row). ↑/↓, W/S, Home/End and wrap all work in both directions. Enter on each of the 8 rows does the right thing: 5 rows go to `/recruiter#…-section`, INTEL opens the PDF in a new tab, OPTIONS moves focus to the "On" button, and RECRUITER MODE goes to `/recruiter`. Esc and Backspace go to `/`. After the 120ms colour transition, every HUD control shows a 2px amber outline (rgb 245,165,36). Menu rows deliberately swap the outline for the amber bar plus brackets (011c993). On a phone, Tab reaches the accordion header, the panel CTA and ‹ Back.
- ❌ No console errors; no layout shift between boot/title/menu. There are no console errors or warnings on `/` (first visit and returning), `/menu` at both viewports, or either route under reduced motion. Nothing breaks when localStorage throws. The layout-shift part is mostly met: boot→title CLS is 0, and the only title→menu entry is the decorative wipe edge (hadRecentInput=true). The criterion fails on `/` with JS disabled, where the boot overlay never actually goes away (BLOCKER 1). There is also a small hydration shift on a direct load of `/menu` (MINOR 1).
- ✅ Intentional at 390 and 1440. Screenshots in `qa/screenshots/m2/` look finished. The phone accordion has a solid amber CTA above the fold, and the desktop 5/7 split keeps a fixed-size preview. The art verdict belongs to the art-director.

BLOCKER
- [app/globals.css:243-249 `.boot-overlay` / `@keyframes boot-exit`] With JS disabled, or if the JS bundle fails to load or hydrate, `/` turns into a dead page for mouse and touch users on a first visit. The overlay ends its animation at `opacity: 1.2e-15; visibility: visible`: the linear interpolation never quite reaches p=1, so the discrete `visibility: hidden` step never applies. A full-screen `fixed inset-0 z-[60]` layer therefore sits invisibly over the title. `document.elementFromPoint` on both RECRUITER MODE and PRESS ENTER / CLICK TO DEPLOY returns `.boot-overlay` at 1440 and 390, and Playwright's click on `a[href="/recruiter"]` times out. Keyboard Tab+Enter still works. `/` is the URL on the resume, and CLAUDE.md rule 6 says recruiter mode must keep working when the Loadout layer is broken. → Take the end state out of float interpolation. Add a second zero-duration animation, e.g. `animation: boot-exit 150ms linear 1650ms both, boot-gone 0s 1800ms forwards;` with `@keyframes boot-gone { to { visibility: hidden; pointer-events: none; } }`. Also add `pointer-events: none` to the 100% keyframe of `boot-exit`. Then add a smoke test: `javaScriptEnabled: false`, go to `/`, wait 2.2s, assert that `elementFromPoint` at the centre of the RECRUITER MODE link is that link, and that clicking it lands on `/recruiter`.

MAJOR
- [components/screens/TitleDeploy.tsx:40-51, qa/smoke.spec.ts:179] The smoke suite is not green: `Enter on the title deploys to the menu with the first item focused` fails about 1 run in 5 (once in the full run, then once in each of 3×5 repeats, then once in 2 more full runs at HEAD). The cause is a real race. The Enter handler is attached in a `useEffect`, so a keypress before hydration is dropped. With Enter pressed at `domcontentloaded` the page navigated 0/6 times; after `networkidle` it navigated 6/6. A returning visitor who presses Enter as soon as the title paints gets no response. → App fix: in `BOOT_GATE_SCRIPT` (BootOverlay.tsx:28), set a flag when Enter or Space is pressed before hydration, e.g. `addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')window.__deployQueued=1},{once:true})`. `DeployZone` checks and clears that flag on mount and calls `deploy()`. Test fix: wait for hydration before pressing, e.g. `DeployZone` sets `document.documentElement.dataset.ready = "1"` in its effect and the test does `await expect(page.locator('html[data-ready]')).toHaveCount(1)`. Do both, so the test checks the real behaviour and isn't flaky.

MINOR
1. [components/hud/SoundToggle.tsx:21 + lib/audio/AudioProvider.tsx:53] On a direct load of `/menu`, the HUD's right-hand cluster grows from 272px to 350px after hydration. `supported` is `false` on the server, so the sound toggle only appears client-side, and RECRUITER MODE jumps 78px left. CLS is only 0.0006, but the most important recruiter control visibly moves. → Always render the button and decide `supported` only inside the click handler. Alternatively, render a same-size `invisible` placeholder until `supported` resolves.
2. [components/screens/MainMenu.tsx:117] The RECRUITER MODE row passes `external`, so its `<a>` gets `target="_blank"` and a ↗ glyph, but a JS click navigates in the same tab. Middle-click, no-JS and keyboard-with-modifiers users get a new tab, so the behaviour is inconsistent. → Drop `entry.id === "recruiter"` from `external`, or keep the glyph and remove `target`.
3. [app/globals.css:296] Under `prefers-reduced-motion`, `.ticker { display: none !important }` also hides the ticker's `sr-only` `<ul>` (Ticker.tsx:58), so screen-reader users who prefer reduced motion lose the status lines. → Under reduced motion, stop the crawl (`.ticker-track { animation: none }`) instead of hiding the whole component, or move the sr-only list outside `.ticker`.
4. [lib/input/useMenuNav.ts:33] `onMove` (which plays the tick sound) runs inside the `setActive` updater. Updaters must be pure, and StrictMode/dev double-invokes them, which would double-tick. → Compute `next`, compare it with `active`, then call `setActive(next)` and `onMove(next)` separately.
5. [app/layout.tsx:16] The inline gate script changes `<html data-boot>` before hydration. The production build logged no warning, but React dev may report an attribute mismatch on `<html>`. I did not verify this in `next dev`. → Add `suppressHydrationWarning` to `<html>`.
6. [components/screens/BootOverlay.tsx:42-60] OPTIONS › REPLAY BOOT under reduced motion skips the gate check (`replayRequested` wins), so the capture-phase key and pointer listeners are attached for 1.8s while the overlay is `display: none`. The first Enter or click after a replay is silently swallowed. → Under `reduced`, do not attach the skip listeners (or call `finish()` immediately).
7. [qa/smoke.spec.ts] Smoke coverage gaps compared with brief §10: there is no `/` and no `/menu` JS-disabled test (that gap let BLOCKER 1 through), and no CLS check on a direct `/menu` load. → Add both.

Checks that passed (evidence)
- Lint ✓, typecheck ✓, build ✓ (all 8 routes static), `content:check` ✓ (15 unfilled fields hidden).
- `qa:smoke`: 25 or 26 of 26 pass. The only failure is the flaky test in MAJOR.
- TODO: 0 hits in `.next/server/app/*.html` and `*.rsc`. The screenshots contain no TODO either.
- Phone number: no hits in the repo outside `node_modules`, `.next` and `.git`. The only hits are the pattern text in `.claude/agents/qa-reviewer.md` and the M1 false-positive note. In the resume PDF, `647` occurs once, inside an object-offset table (`12 647 15 812…`); it is not text.
- IP: `Call of Duty`, `Black Ops`, `Activision`, `Treyarch` and `COD` have 0 hits in app/, components/, lib/, public/, content.json and the built HTML. The disclaimer names no publisher. There are no audio files: every cue is synthesized in `lib/audio/engine.ts`. `public/` contains only the resume PDF and Angad's own 4 photos.
- Audio: an `AudioContext` constructor spy counted 0 contexts before a gesture on every route and mode, and 1 after the title press. The engine has no files. Its master gain is 0.12 and its `unlock()` call is wrapped in try/catch.
- localStorage: `lib/storage.ts` wraps every access in try/catch, and the inline gate script has its own try/catch. With `window.localStorage` set to throw, `/` and `/menu` render the h1 with no console errors.
- Numbers on the menu all trace to content or the file system. `6 builds` comes from missions.length=6. `4 / 6` is the COMPLETE count, 4. `2ND / 60` comes from `placementStamp(outcome)`. `ROLES 04 / ACTIVE 02` matches squads: 4 entries, 2 ACTIVE. `65 KB` is `statSync` of the 66,233-byte PDF. Ticker and boot-log lines are all built from content via `filled()`. I found no hard-coded facts in components.
- Metadata: `/`, `/menu` and `/recruiter` all have an absolute canonical, `og:url`, `og:image` and `twitter:image` on `https://angad-portfolio1.vercel.app`, with no localhost. `/opengraph-image` and `/twitter-image` return 200 PNGs (89 KB).
- Recruiter isolation: the 8 client chunks for `/recruiter` contain no `AudioContext`, `MotionConfig`/motion, `useMenuNav`, `loadout:*` keys or `screen-wipe`. Its first-load JS is unchanged from M1. `/recruiter` with JS disabled shows the name and resume (smoke). It is still `○` static/SSR.
- No `any` anywhere in `app/`, `components/`, `lib/`, `qa/` or `scripts/`.
- Recruiter path from `/`: name and role are visible at about 0s for returning visitors and ≤1.8s on a first visit. RECRUITER MODE is top-right on `/` and in the HUD on `/menu`, plus a menu row. The resume takes 1 click from `/menu` (INTEL) and 2 from `/` (via `/recruiter`). Email is 1 click via the COMMS preview.
- Git: 56 commits from `f237768` (the M2 brief) to `472e373`: 34 feat, 11 fix, 6 style, 2 refactor, 2 docs, 1 test. They are conventional and one change each, with no empty or padding commits. Nothing generated or secret is tracked (`.next`, `node_modules`, `.env*`, `qa/screenshots` and `test-results` are all gitignored). `.env.local` exists locally, holds only a Vercel OIDC token, and is not tracked.

NUMBERS
- Lighthouse /recruiter (mobile): not run. Lighthouse isn't installed in the repo, and fetching it from npm was out of scope for this review. Measure it on the Vercel preview.
- Lighthouse / (mobile): not run, for the same reason.
- First-load JS (gzip, the script chunks referenced from the prerendered HTML): /recruiter 184.6 KB (8 chunks, unchanged from M1), / 217.2 KB (10 chunks), /menu 245.2 KB (12 chunks). The Loadout routes add a 5.7 KB audio/storage/transition chunk plus motion's `LazyMotion` + `domAnimation` (about 88 KB raw). That is acceptable for M2, but it is the first thing to trim in the M6 performance pass.
- Commits this milestone: 56
