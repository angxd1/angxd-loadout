QA — M3 — PASS

This is a re-review at HEAD `ff91709`. The first pass was at `727239b` and returned CHANGES NEEDED with 2 MAJOR issues.

Gates, rebuilt at `adf4b1d` (`ff91709` only changes one style class in Briefing.tsx):
- `lint` ✅
- `typecheck` ✅
- `content:check` ✅ (15 unfilled fields hidden)
- `build` ✅ (30 static pages, including `/robots.txt`)
- `qa:smoke` ✅ 71/71

No `TODO`, `_editorNote` or `_notes` text appears in any HTML, RSC, segment or static chunk.

ACCEPTANCE CRITERIA
- ✅ The Dextera briefing is the strongest page: hero photo, double stamp, 5-cell sitrep, 3 links, 6-node diagram, 9-chip stack, roster, ATT-02 and debrief.
- ✅ The hackathon-prototype note is in the header in the first viewport at 1440 and 390. It also appears in the meta/OG description and on the share card, and it shows at once under reduced motion. Nothing implies clinical use.
- ✅ Every briefing is readable in ≤30s. The first screen gives what it is, the status, the result, the stack size and the links.
- ✅ Empty fields are hidden cleanly: LevelDub has no Debrief, MemoLens has no Outcome cell, and Doceo has no stamp or award wording. There are no orphan frames.

BLOCKER
- None.

MAJOR
- None. Both earlier MAJORs are fixed and I checked each one myself:
  1. Mission-nav focus (559d049). The phone NEXT block now shows a dark inset ring inside the amber. The phone and desktop ALL MISSIONS links show a full amber inset rectangle. PREV/NEXT zones keep the sweep + brackets. A new smoke test covers each visible nav link at 390 and 1440.
  2. Reduced motion (656ced8). The `globals.css` reduced-motion rule now zeroes `animation-delay` and `transition-delay`. A capture at `domcontentloaded` shows the stamps, one-liner, NOTE, sitrep and links already in place. A smoke test covers this.

MINOR (deferred)
1. [app/(loadout)/(hud)/campaign/[slug]/opengraph-image.tsx] `og:image:alt` is still the generic "A project by Angad Singh". → Put the mission name in the alt, via `generateImageMetadata`.
2. [qa/shots.ts] The `briefing-dextera-desktop-nav-hover` shot from brief §8 still isn't produced.
3. [qa/smoke.spec.ts] The editor-note leak test matches only the first 40 characters of mission-level notes. My manual full-text greps found no leaks.
4. [lib/input/useMenuNav.ts] On a direct load of /campaign, the first ↓ goes from 01 to 02. → Optionally make the first press only focus the active row (01).
5. Link buttons focus with a white outline plus an amber border. Everything else uses an amber outline. → Harmonise.

Also fixed since the first pass:
- The briefing renders each section once: no duplicate ids on any of the 6 briefings, and no console errors or warnings at 1440 or 390. The preload warning is gone.
- Unknown-slug OG and Twitter images return 404.
- `robots.txt` → 200 and points at the absolute production sitemap.
- Arrow keys work on /campaign from a direct load.
- The `shots.ts` hang is fixed.

Still holding from the first pass:
- Keyboard model on the list and on briefings.
- External links use `target=_blank` with noopener.
- Absolute production canonical, OG and Twitter URLs per mission.
- Sitemap.
- CLS ≈0.
- JS-off links and content.
- No motion or audio in the recruiter first-load bundle, and its project links say "View code".
- No `any`.
- localStorage access is still wrapped in try/catch.
- No game names or IP.
- No phone number.

NUMBERS
- Lighthouse /recruiter and / (mobile): not run, because Lighthouse isn't installed. Measure on the Vercel preview.
- First-load JS (gzip), first pass: /recruiter 185.1 KB, / 218.4 KB, /campaign 247.9 KB, /campaign/dextera 224.3 KB. The fixes don't materially change these.
- CLS on direct loads: ≤0.0004.
- Commits this milestone: 55 (`ed23261..ff91709`). All are conventional; none are empty or whitespace-only. Nothing generated is tracked.
