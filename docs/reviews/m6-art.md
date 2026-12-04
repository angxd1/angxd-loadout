ART DIRECTOR — M6 — PASS (re-review; MAJOR 2 resolved by owner decision)

The original review (verdict at the time: CHANGES NEEDED) is kept below. The re-review is at the end.

Reviewed: every PNG in qa/screenshots/m6/ for the M6 states (menu-pad-connected-toast, menu-pad-hints, title-pad-prompt, options-pad-reference, comms-pad-focus, not-found, not-found-campaign-slug, not-found-nojs, egg-toast, barracks-classified, barracks-locked, menu-reduced-motion, recruiter, at 1440 and 390), the docs/screenshots/*.jpg README set, and the code: PadGlyph, InputCap, PadStatus, HudToast, OldCodeEmblem, HiddenEmblem, HudChrome, emblemPaths.ts, MissionFailed, FailIslands, ClassifiedSection, TitleDeploy, OptionsScreen, app/not-found.tsx, the M6 blocks in globals.css, the unlock/fail cues in lib/audio/engine.ts, and README.md. I also reproduced the phone overflow below against the current production build (`next start`, Playwright 390×844, isMobile).

IP check (DESIGN §10, brief §5): clean. No game, publisher or console names anywhere in app/, components/, lib/ or README.md (grep for Black Ops, Call of Duty, Activision, Treyarch, Konami, cheat code, Xbox, PlayStation, Nintendo, LB/RB, Prestige, Calling card returns nothing). Details below under WHAT'S WORKING.

BLOCKER
- None.

MAJOR
- [/menu, phone 390, MainMenu left column] **Horizontal overflow when SQUADS, LOADOUT, BARRACKS or INTEL is expanded.** menu-pad-hints-phone-390.png shows it: the intro reads "…or open Rec", the row labels read "EXPERIENC" and "Blueprint McMas", and the phone bar is missing. It isn't pad-specific; I get the same with the keyboard. Measured `documentElement.scrollWidth` with each item expanded: CAMPAIGN 390, SQUADS 436, LOADOUT 481, BARRACKS 409, COMMS 390, INTEL 399. Mobile Chromium widens the layout viewport to match, so the fixed phone bar ends up below the fold (bar top 895–990 in an 844 viewport). Cause: the grid column `div.md:col-span-5` has the default `min-width:auto`, so its track grows to the min-content of the expanded preview: the nowrap role titles in the squads rows (`Backend Software Developer` = 206px plus org text) and the loadout `dd.truncate` (`AWS (EC2, S3) · Microsoft Azure · PostgreSQL` = 359px). The inner `truncate` / `min-w-0` never get a chance to apply. → Fix: add `min-w-0` to the menu's left grid column (or set the phone grid to `grid-cols-[minmax(0,1fr)]`), then confirm `scrollWidth === 390` for all 7 expanded items. Add a qa:smoke assertion that loops ArrowDown through the phone menu and checks `scrollWidth <= innerWidth`. This may predate M6, but the M6 shot exposes it, and "390 looks designed, not squished" is a review criterion.
- [/recruiter, Lighthouse] **The recruiter performance median is 93, below the ≥95 bar** in DESIGN §11/§13 and on the brief §7 checklist ("/recruiter at ≥95 perf/a11y/SEO"). A11y 100 and SEO 100 are fine. QA owns the measurement, but this checklist item doesn't pass as recorded. → Find the recruiter LCP/TBT driver in qa/lighthouse/ (likely the first project card image or the hero webfont) and fix it. Options: give only the first above-fold image `priority` and lazy-load the rest, check that `sizes` matches the rendered width, and make sure no Loadout chunks load on /recruiter. Re-run `qa:lh` and update the README's Performance line with the new median. If it truly can't reach 95, Angad has to sign off on lowering the bar in DESIGN.md §13. Don't quietly ship 93 under a spec that says 95.

MINOR
- [404 phone, FailMenu] At 28px, `RETURN TO MAIN MENU` wraps to two lines at 390 (not-found-phone-390.png), so item 01 is taller than 02/03 and the rail rhythm breaks. → Below 768, drop the label to 24px (DESIGN §4 allows 22–26px on phone menus), or keep 28px and add `whitespace-nowrap` with the plain `MENU` tag hidden on phone.
- [404, SignalLost SVG] The ✕ at x 333–347 sits about 8px from the ┼ tick at (358,100), so at 1440 they read as one glyph cluster ("✕+"). → Move the ✕ and caption left to x≈320 (end the dashes at 304), or skip the tick at row 2 / column 4.
- [404, Stamp] It uses `size="lg"`; the brief says `md`. At 1440 lg balances the 96px h1 well, so I accept lg. Note the change in the brief deviation list.
- [PadStatus] The status "dot" is a 6px square (`h-1.5 w-1.5 bg-ok`, no rounding), while the brief and the toast use a round `●`. → Add `rounded-full` so it matches the ● in the toast title and the CONNECTED status elsewhere.
- [Title, DeployPrompt pad branch] The link's accessible name becomes "Press to deploy", because the glyph is aria-hidden. → Add `<span className="sr-only">select</span>` after the glyph so it reads "Press select to deploy".
- [Phone bar in pad mode, comms-pad-focus-phone-390.png] It reads `‹ BACK   [south] SELECT · [east] BACK`, so "BACK" appears twice. → In pad mode, hide the left `‹ BACK` label text (keep the ‹ button, since it's a real control) or shorten the centre to `[south] SELECT`. Low priority.
- [Coverage] Pad-hint shots exist for menu, title, options and comms only. The checklist also lists campaign, a briefing, loadout and intel, plus the 768–1023 glyph-only chip. Comms is offline, so "shoulders cycle into the lobby fields" can't be confirmed from a shot. → Add the 4 routes and one 900px shot to qa:shots:m6. Not blocking, because the hints come from the shared `InputCaps` path.
- [README] The hero alt text lists "CAMPAIGN, SQUADS, LOADOUT, BARRACKS, COMMS and INTEL" and leaves out OPTIONS. → Add it, or say "the seven menu sections".
- [Glitch on the 404 h1] Amber + cyan split instead of red: accepted (see decisions). Amber shows for one 110ms frame and is never at rest, so it doesn't break the "amber = act" rule.

DECISIONS REVIEWED (builder deviations)
- Noise as a pre-rendered 128px PNG on all viewports: **accepted.** DESIGN §6 names "tiny tiled PNG" as an option. The tile is 9 KB, and opacity 0.03 + overlay is unchanged. Grain still reads in every desktop shot.
- JetBrains Mono preloaded: **accepted.** CLS beats a few KB. The labels are the HUD's voice.
- Deploy prompt blinks to 70%, not 30%: **accepted.** The 1Hz beat is still visible in title-pad-prompt (TO DEPLOY dimmed mid-blink), and AA wins.
- 404 glitch amber/cyan, not red: **accepted.** It keeps NO ROUTE as the only red, which was the brief's intent.
- README screenshots as JPEG: **accepted.** 99–155 KB each, about 1.4 MB total, well under the 300 KB / 3 MB caps, and no visible banding on the dark gradients at 1:1.
- Phone preview rows don't animate on first render: **accepted.** It doesn't show in menu-phone or menu-reduced-motion, and swaps still animate.
- No "built with Claude Code" credit: **accepted.** Angad decides. The README is complete without it.

WHAT'S WORKING
- **The pad layer feels like hardware, not a skin.** The positional diamond/plus glyphs sit in the same 20px caps as the key caps, and the bottom bar doesn't reflow between menu-desktop and menu-pad-hints. The `▣ PAD 1 ●` chip sits before ESC BACK like a readout next to SND. The connect toast (bracketed, bottom-right above the footer, `INPUT // CONTROLLER`) is exactly the brief. IP-wise it's clean: no letters, no colours, no ✕○□△ shapes, no LB/RB text, and the chip mark is an abstract chamfered box with a plus and four dots, not a silhouette.
- **The MISSION FAILED 404 is the best new screen.** Name and role are in the bar, the 96px h1 has a -4° NO ROUTE stamp as the only red, there's one plain line ("Nothing is broken." is the whole joke), and the menu adapts (3 items on /campaign/*, 2 elsewhere, with MISSIONS ON FILE 06 matching the menu's "6 builds"). The SIGNAL LOST schematic uses our own HUD geometry: no map, compass, skull or red tint. With JS off (not-found-nojs), it only drops the ROUTE row and still looks finished.
- **OLD CODE is honest and original.** It's the ANGXD chamfered frame with the sequence drawn as cyan chevrons and two blank keys: no number, laurel, star or skull, so it doesn't read as a prestige insignia. The CLASSIFIED · EASTER EGG section sits after DOSSIER behind its own rule, apart from COMMENDATIONS. It carries the line "not one of Angad Singh's achievements", the FOUND date is the visitor's own unlock date, and a locked BARRACKS shows no trace (barracks-locked). The unlock and fail cues are ≤3 synthesized tones. The README hint describes the sequence without naming it.


---

## RE-REVIEW (HEAD 3b28048, fresh production build, screenshots regenerated)

ART DIRECTOR — M6 — PASS (MAJOR 2 resolved by owner decision)

Checked: I re-measured against `next start` on the current .next build (BUILD_ID 15:21, after fix 7e2966f at 15:15). I re-read menu-pad-hints-phone-390, comms-pad-focus-phone-390, not-found-desktop-1440 and menu-pad-connected-toast-desktop-1440, and the fix commits f05e51b, 4d3070f, ed14340, b77b1ac, 4f05a92 and 7e2966f.

BLOCKER
- None.

MAJOR
- [RESOLVED] Phone menu overflow. I ran the same Playwright probe at 390×844 (isMobile, hasTouch): ArrowDown through every item on /menu and on /campaign. `scrollWidth` stays 390 and the phone bar top stays at 795 on every step (before the fix, SQUADS was 436, LOADOUT 481, BARRACKS 409 and INTEL 399). In menu-pad-hints-phone-390 the expanded SQUADS rows now truncate on purpose ("Bluepri…", "AWS Student Builder Group (…") inside the frame, and the intro and phone bar are intact. The new tap-based smoke test in qa/m6.spec.ts covers it.
- [RESOLVED BY OWNER, 4 Dec 2026: target lowered to ≥93 in DESIGN.md and MILESTONES.md] Recruiter mode's mobile Lighthouse performance is 93–94 against the ≥95 bar in DESIGN §13. Per the coordinator, this is now Angad's call: accept it and amend DESIGN §13, or take the trade-offs. I'm not re-deciding it. Art-side note for that decision: the evidence (LCP = FCP ≈ 146 ms unthrottled; the simulated 3.1 s comes from preloaded fonts and the framework JS) points to a measurement-model cost, not a visible one. Dropping Barlow or Inter to chase the number would cost the identity, and I'd advise against it. Whatever he decides, the README Performance line has to state the measured figure, and it currently does.

MINOR — resolved
- PAD 1 status dot is now round (menu-pad-connected-toast-desktop-1440 matches the toast's ●).
- The pad deploy prompt has a full accessible name ("Press select to deploy").
- In pad mode the phone bar reads `‹ BACK   [south] SELECT`, with one BACK (comms-pad-focus-phone-390).
- The SIGNAL LOST ✕ now sits clear of the ┼ tick, and the caption moved with it (not-found-desktop-1440).
- The README hero alt text now includes OPTIONS.

MINOR — still open (fine to defer; list them in the milestone report)
- On the 404 at 390, `RETURN TO MAIN MENU` still wraps to two lines at 28px. Use 24px below 768.
- Pad-hint shots for campaign, a briefing, loadout, intel and the 768–1023 glyph-only chip are still missing. Low risk, because every one of them uses the shared `InputCaps` path.
- The 404 stamp is size lg, not the brief's md. Accepted as is.

WHAT'S WORKING
- The truncation fix reads as designed, not clipped: ellipses sit inside the schematic frame, and the date column and status dots still line up.
- The pad layer, the MISSION FAILED 404 and OLD CODE / CLASSIFIED are unchanged from the first pass and still meet the brief. The IP check is still clean.
