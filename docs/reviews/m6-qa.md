QA — M6 — PASS

Reviewed at 4da58d0 (2c319d7..4da58d0, 37 commits). The production build and every check below ran against that commit. Three more commits landed while I was reviewing: 7e2966f and 7e4c222 (`min-w-0` on the phone menu and campaign columns, plus a width test) and b77b1ac (the 404 marker spacing). I read those diffs. They're small and look correct, but I didn't rebuild to test them.

ACCEPTANCE CRITERIA
MILESTONES.md M6
- ✅ Gamepad API support. All 5 `gamepad` tests in qa/m6.spec.ts pass: connect, chip, toast and hints; the D-pad and face buttons drive the menu; the shoulders cycle focus; Start goes to /menu; disconnect shows its toast; the pad code unlocks the emblem. I added my own probes (Playwright, prod build):
  - Pressing → then ← on /loadout moves the slot and moves it back.
  - A stray east on /loadout goes back to /menu.
  - With `navigator.getGamepads` deleted, throwing a SecurityError, or returning `undefined`, I loaded /menu, /comms, /nope and / and fired a fake `gamepadconnected` on each. I got 0 console errors and 0 page errors.
  - The poller is only loaded with `import()` (GamepadBridge.tsx:134, FailMenu.tsx:88).
- ✅ Ambient bed is off by default. `ambientOn()` is only true when the stored value is `"on"` (lib/settings.ts:73). Nothing changed here in M6, as the brief says.
- ✅ 404 "MISSION FAILED — RETURN TO LOBBY". `curl` against `next start`:
  - **404:** /nope, /menu/x, /campaign/bad, /campaign/nope/extra, /recruiter/x, /campaign/DEXTERA, /%3Cscript%3Ealert(1)%3C/script%3E, /%E2%98%83, /campaign/%2e%2e%2frecruiter, /..%2f, /a%00b
  - **200:** every real route
  - **308:** /campaign/dextera/ (trailing slash)
  - **Content:** the title is "Mission failed (404) · Angad Singh". The encoded `<script>` path renders only as text (no `<script>alert` in the HTML).
  - **JS off:** a full design with real `<a href>` links to /menu and /recruiter, at 1440 and 390. The only elements left at opacity 0 after 2s are the inactive item's caret and brackets, which is the intended state.
  - **Keys:** ↓ Enter, R and Backspace all work. /campaign/* misses show ALL MISSIONS and MISSIONS ON FILE 06.
- ✅ Easter egg (hidden emblem). Spec tests plus my probes:
  - **Escape after the 8 directions** still goes back on /squads, /loadout, /intel, /comms and /campaign. Backspace after the directions goes back too.
  - **`b`, then a 2.3s pause, then Esc** goes back (the armed window expires).
  - **Slow entry:** a gap over 1.2s doesn't unlock.
  - **Places it stays off:**
    - The full code on the title, on /options (including `b a`) and on /nope doesn't unlock anything.
    - On /options it doesn't navigate away.
  - **Lobby fields (live build):**
    - The code typed in a field gives value `"hello ba"` and no toast.
    - Backspace edits the field and doesn't navigate away, in both the name and message fields.
  - **Toast and storage:**
    - The unlock toast never moves focus.
    - With storage blocked, the unlock still shows the toast, and /barracks#classified renders from the in-memory fallback after a client navigation.
- ✅ Performance pass: Loadout ≥85 perf and ≥95 a11y on mobile. My `npm run qa:lh` (3-run medians, Lighthouse 12, mobile simulated) gives every Loadout route 90–95 perf and 100 a11y. See NUMBERS.
- ✅ Optional R3F skipped. No `three` or R3F dependency. The decision is written down in the README ("No 3D").
- ✅ Final README for recruiters. Checks:
  - The links are absolute production URLs.
  - All 10 screenshots exist: 1.3 MB total, the largest 155 KB.
  - Mermaid architecture diagram, stack, a "how content works" section, engineering notes, the run steps and the project layout.
  - The disclaimer matches DESIGN §10 word for word.
  - No game, publisher, "Konami" or controller-brand names.
  - Every factual claim I checked matches the code:
    - Lambda `NODEJS_24_X`
    - stage and route throttles, CORS `allowOrigins`
    - DynamoDB TTL, alarms plus `CfnBudget`
    - salted SHA-256 visitor hash
    - Motion is only used in 3 preview components
    - `components/recruiter/` exists
    - recruiter mode works with JS off
  - The Lighthouse figures (90–94 / 100; recruiter 93 / 100 / 100, dated 4 Dec 2026) are within 1 point of my run.
  - One gap is listed under MINOR.

docs/briefs/m6.md (§3.4, §6, §7) and CLAUDE.md hard rules
- ✅ Recruiter independence (§6). /recruiter loads 9 scripts. I searched them for getGamepads, gamepadconnected, emblem-old-code, Old Code, HudToast, showToast, setInputMode, data-input, feedCode, AudioContext, MotionValue, MotionConfig, LazyMotion and framer, and found 0 hits.
  - Its first-load JS is 185 KB gzip, the same as M5.
  - With JS off, /recruiter shows the name, 2 resume links, 3 mailto links and 8 GitHub links, and no TODO.
  - The only 404 code it carries is the `next/dynamic` loader stub (chunk 3qe2w5ol6fd9i.js). The stub points at the islands chunk, which isn't fetched.
- ✅ Pad never throws. `pads()` and the bridge's `getGamepads()` call are wrapped in try/catch, and handlers run inside `safe()`. My missing, throwing and `undefined` probes above came back clean.
- ✅ localStorage. All new access goes through `safeGet`/`safeSet`/`safeRemove` (lib/egg.ts, FailMenu.tsx:58). The two inline boot scripts are wrapped in try. With `localStorage` and `sessionStorage` throwing on access, 8 routes loaded (7 × 200, /nope 404) with 0 errors.
- ✅ No rendered "TODO" in the HTML of all 18 prerendered pages, every live route, all 6 mission slugs or /nope.
- ✅ No phone number. `git grep` for 647 and `\d{3}-\d{3}-\d{4}` only hits the agent spec and old review notes. The built HTML and /public have no phone number either; the only build hits are hashes.
- ✅ No `any` in any .ts or .tsx file. lint and typecheck are clean.
- ✅ IP. Nothing in app/, components/, lib/, qa/ or the README names Call of Duty, Black Ops, Activision, Treyarch, COD, Konami, a console brand, LB/RB/LT/RT, Prestige or Calling card.
  - The only new image assets are public/noise.png (made by scripts/make-noise.mjs in this repo) and screenshots of the site itself. There are no audio files.
  - The pad glyphs are unlettered SVGs with `aria-hidden`.
- ✅ Metadata. The OG and Twitter tags on the 404 are absolute https://angad-portfolio1.vercel.app URLs with no localhost. The OG image routes build.
- ✅ Build label v1.0.0. package.json says 1.0.0, and the smoke test `HUD shows the v1.0.0 build label` passes.
- ✅ Lighthouse a11y ≥95 and CLS 0.000 on every measured route.
- ❌ Brief §3.4 / §7 extra target "recruiter ≥95 perf". The median is 94, with all 3 runs at 94 (LCP 3.1s, FCP 0.9s). The LCP element is the `#operator-name` h1, which gets repainted when Barlow swaps in. MILESTONES.md has no recruiter perf target, so I'm treating this as a waiver to record, not a blocker. See MINOR 1.

Commands
- `npm run lint` ✅, `npm run typecheck` ✅, `npm run build` ✅ (36 static pages)
- `npm run content:check` ✅ (15 unfilled fields hidden)
- `npm run qa:smoke`: 150 passed, both projects
- `cd infra && npm test`: 36/36 passed
- `npm run qa:lh`: ran, see NUMBERS
- qa/screenshots/m6/ already had all 118 shots, so I didn't re-run `qa:shots`. I opened menu-pad-connected-toast, barracks-classified-phone and not-found-campaign-slug-phone, and took my own JS-off shots of /recruiter (390) and /nope (1440). They all look finished.

Recruiter path
- From /, recruiter mode is 1 click (title, HUD and 404 all link to /recruiter). Name and role are visible on first paint on every screen, the 404 included. On /recruiter, the resume, email and GitHub links are above the fold at 390px. Recruiter mode is reachable from the 404 by the header link, menu item 03 (02 off /campaign/*) and the R key.

BLOCKER
- None.

MAJOR
- None.

MINOR
1. [/recruiter] Perf is 94 against the brief's ≥95. The LCP is the h1 repainting after the Barlow swap.
   - During the review, the working tree briefly had an uncommitted `display: "optional"` on Barlow in lib/fonts.ts. It's gone now.
   - If that comes back, get art-director sign-off first. On a slow first visit it shows the fallback face for the whole page view, which changes the brand typeface on the recruiter's first impression.
   - Otherwise, record the 94 as an accepted deviation in the milestone report.
2. [untracked `.next-exp/`] There's a build output folder at the repo root, and .gitignore doesn't cover it. A careless `git add .` would commit a whole Next build. Fix: delete it, or add `.next-exp/` to .gitignore, before the push.
3. [app/not-found.tsx:7] The 404 HTML now has conflicting robots tags: `<meta name="robots" content="index, follow">` from the root layout plus Next's `noindex`. Commit dde4055 removed the override that used to replace the root tag. Crawlers honour the stricter tag, so this is cosmetic. Fix: restore `robots: { index: false, follow: true }`. A duplicate `noindex` is harmless; a contradiction isn't clean.
4. [components/screens/FailMenu.tsx:57-65] Next turns a client navigation to a missing route into a hard load. My probe showed the RSC request return 404, then a full document request. So the "focus item 1 on client navigation" branch and the `fail` cue (brief §3.2.4, §3.2.6) never run in production. No harm done. Fix: either accept it and trim or comment the dead branch, or note it in the brief.
5. [lib/input/GamepadBridge.tsx:88-89] The pad feeds the egg detector before checking `typing`. The keyboard path feeds `"other"` in text fields (HiddenEmblem.tsx:44-46).
   - Probe: focus `#lobby-message` and press pad ↑↑↓↓←→←→ east south. The first ↑ moves focus out of the field, and the code unlocks.
   - If the detector is armed while a field has focus, east is swallowed instead of blurring the field.
   - Brief §3.3.1 says "ignore while a text field is focused". Fix: `if (typing) feedCode("other"); else if (feedCode(code)) return;`
6. [components/screens/FailMenu.tsx:201-218] With JS off, the 404 footer still shows key hints (↑↓ NAVIGATE, ENTER, ESC MAIN MENU, R RECRUITER MODE) that only work with JS. Fix: render `FailHints` after hydration. It sits in the bottom strip, so nothing shifts.
7. [components/screens/ClassifiedSection.tsx:30-35] The `role="status"` element for "Hidden emblem removed." is mounted already holding its text. Many screen readers don't announce a live region that's inserted with content. Focus does move to the DOSSIER heading, which helps. Fix: keep an empty `role="status"` mounted for the whole time the section is mounted.
8. [components/hud/HudToast.tsx:139-147] When a keyboard user dismisses the unlock toast with ✕, focus falls to `<body>`. Fix: send focus back to the element that had it before the toast, or to `#main`.
9. [README.md:65-71] "Run it locally" lists `npm run build` and then `npm run qa:smoke`. But qa/playwright.config.ts also starts a server from `.next-live`, which needs `npm run qa:build-live` first; without it, qa:smoke fails. Fix: add that line.
10. [qa/m6.spec.ts:275] The test "B goes back when the code isn't armed, and nothing unlocks on OPTIONS" never presses B or A, so its title claims more than it checks. My probe covered the full code including `b a` on /options. Fix: rename the test, or add the presses.
11. [qa/lighthouse.ts:7-9] "/ (skip boot)" uses `--force-prefers-reduced-motion` as a stand-in for a returning visit. That also turns off the other animations, so the 95 is a little optimistic for a returning visitor who hasn't asked for reduced motion. The file says so, which is fine; the README just shouldn't call it "returning".
12. [git] Process notes, not hygiene problems:
    - Three perf/fix commits (9ca9941, c003a76, dc70fc7) landed before the brief commit 09ca25f.
    - JetBrains Mono preload was switched off (00aac6b), then back on (5e7f797). That's an honest revert with the measured reason (CLS 0.048) in the code comment.

Hygiene: no empty, whitespace-only or padding commits. One commit per change, all with conventional messages. The author email (angad2146@gmail.com) is the same throughout. Nothing secret or generated is tracked: .env.local only holds VERCEL_OIDC_TOKEN and is ignored; /qa/lighthouse/ was added to .gitignore. The only committed screenshots are docs/screenshots/*.jpg, as the brief allows.

NUMBERS
- Lighthouse, mobile, simulated, median of 3 (`npm run qa:lh`, 4 Dec 2026, build at 4da58d0):

  | Route | Perf | A11y | SEO | LCP | TBT | CLS |
  |---|---|---|---|---|---|---|
  | / (first visit) | 93 | 100 | 100 | 3.0 s | 95 ms | 0.000 |
  | / (skip boot, forced reduced motion) | 95 | 100 | 100 | 3.0 s | 48 ms | 0.000 |
  | /menu | 90 | 100 | 100 | 3.7 s | 37 ms | 0.000 |
  | /campaign | 90 | 100 | 100 | 3.6 s | 25 ms | 0.000 |
  | /campaign/dextera | 91 | 100 | 100 | 3.6 s | 28 ms | 0.000 |
  | /barracks | 91 | 100 | 100 | 3.5 s | 24 ms | 0.000 |
  | /comms | 93 | 100 | 100 | 3.3 s | 22 ms | 0.000 |
  | /recruiter | 94 | 100 | 100 | 3.1 s | 24 ms | 0.000 |

- Lighthouse /recruiter (mobile): 94 / 100 / 100
- Lighthouse / (mobile): 93 / 100 first visit; 95 / 100 skipping the boot
- First-load JS, gzip, summed from each route's script tags:
  - /recruiter: 185 KB (M5: 185)
  - /: 200 KB (M5: 217)
  - /menu: 287 KB (M5: 283)
  - /comms: 244 KB (M5: 261)
  - /nope: 175 KB
- Commits this milestone: 37 (2c319d7..4da58d0), plus 3 that landed during the review (7e2966f, 7e4c222, b77b1ac)
