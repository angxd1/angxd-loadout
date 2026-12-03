ART DIRECTOR — M4 — PASS

Verdict: PASS (re-review). 0 BLOCKER, 0 MAJOR. All four MAJORs from the first pass are fixed and verified on fresh screenshots in qa/screenshots/m4/. The remaining MINORs below are deferred and listed for the milestone report.

Re-checked: every phone `-full` PNG (all 390px wide now), intel-phone-390, comms-phone-390, squads-phone-390, squads-desktop-1440(-full), loadout-java-desktop-1440, options-motion-reduced-desktop-1440, barracks-desktop-1440-full. Fix commits: 0500e08, 0ff6017, e3da95b, 5ef7401, cc9d990, ca0b376, 71dea70, 99918a8, c29db33, 647b14f.

BLOCKER
- none. The IP check from the first pass still holds:
  - no banned labels or franchise names
  - original diamond, plate and hex commendations, with no AWS logo, arrow or orange
  - the callsign is shown as `CALLSIGN // ANGXD`
  - our own five options rows
  - the disclaimer is on all six routes

MAJOR — all resolved
- [INTEL phone] FIXED (0ff6017, e3da95b).
  - `intel-phone-390-full.png` is 390px wide.
  - The card stacks: glyph, then the FILE/SIZE readout at full width with the right padding intact, then `OPEN PDF ↗` and `↓ DOWNLOAD PDF` inside the card.
  - The new smoke test guards every route at 390.
- [LOADOUT / OPTIONS desktop] FIXED (0500e08). The corner marks now sit on the painted panel:
  - Java inspect: the panel and the `└` both end at y≈632.
  - Options detail: they end at y≈532.
  - The panel now fills its min-height, so there's no floating bracket.
- [COMMS phone] FIXED (5ef7401).
  - Each channel value sits on its own line under the label: `linkedin.com/in/angad-singh23` in full.
  - `Angad_Singh_Resume.pdf · 65 KB` shows the size in cyan.
  - The ↗ stays on the label line, and COPY keeps its 48px square.
- [SQUADS timeline] FIXED (cc9d990).
  - `CLOUDSYNAPPS` reads in full at 1440.
  - At 390, `BLUEPRINT`, `AWS SBG`, `CLOUDSYNAPPS` and `BARBERING` all read in full.
  - The bar area still has enough width for four years plus NOW.

MINOR — fixed since the first pass
- Barracks operator card: natural height, sticky on desktop. No empty slab.
- Squads: the Barbering footer chip sits about 16px under the bullet.
- Options: the test-cue `▸` is grey at rest.
- Loadout: chips have a projects/roles tooltip, coverage cells are out of the tab order, and the active timeline ▸ is larger.

MINOR — deferred (non-blocking; carry into M5/M6 polish)
- [SQUADS phone bar] The centre shows `SQUADS`. The brief §2.1 asks for `SQUADS` + cyan `04`.
- [SQUADS timeline 1440] The ACTIVE ▸ still reads small at desktop. A 6×8 SVG triangle would land better than a glyph.
- [BARRACKS header] The intro wraps as `… · CS @` / `McMaster.`. Use `whitespace-nowrap` on `CS @ McMaster` or a 600px max on this intro.
- [BARRACKS portrait] The studio background reads washed against the HUD. Raise the overlay on `operator.photo` only to about 35% `--bg-1`.
- [BARRACKS commendation focus] The amber change on `.com-mark` is faint on the dial's 1.5px baseline. Use a 2px stroke while hovered or focused.
- [LOADOUT inspect rows · SkillInspect.tsx:41] The leader sits below the text baseline. Align it to the status baseline.
- [LOADOUT phone drawer] The USED IN status is glyph-only for sighted users (sr text exists). Add a short status word or put it on a second line.
- [LOADOUT] The slot count isn't right-aligned on the slot-name line. Optional.
- [MENU preview · OPTIONS] The copy mentions "ambient", but the preview has no AMBIENT control.
- [COMMS transmission] `full-stack, cloud, AI/ML, data` has no label. Prefix it with `FOCUS`.

Known deviations — rulings (unchanged)
- Full-slug squad hash ids (`#aws-student-builder-group-mcmaster`): accepted. Inbound links match.
- Chip use-count = projects + roles: accepted. The inspect line and the new tooltip spell out the split.
- Timeline NOW at the right edge: accepted. The axis ends at the server-computed now.

Checklist (§8)
- [x] Six screens, SCR-03…SCR-08, screen-specific hints, v0.4.0, `RESUME ↗` in the HUD at ≥1024. The resume is ≤2 clicks everywhere and 1 click from COMMS/INTEL.
- [x] SQUADS: 4 readable rows, ok top edge on ACTIVE rows, timeline with ticks, NOW, ▸ and a cyan selected lane, full lane labels. AWS SBG → OpenClaw + commendation, Barbering → FOUNDER. Designed at 390.
- [x] LOADOUT: original slot names, real-casing chips, coverage strip, `VIA POSTGRESQL`, deliberate zero state, no ratings, keyboard grid, phone drawer below the chips. Corners sit on the panel.
- [x] BARRACKS: name next to callsign, verbatim cyan ledger, three data-driven commendations, intact bio, ATT-01, cert IN PROGRESS.
- [x] COMMS: full real values at every width, COPY and `C` with toast, transmission panel, one grey lobby line.
- [x] INTEL: framed embed with a never-blank fallback, solid amber DOWNLOAD, phone card above the fold with no overflow, no UPDATED row.
- [x] OPTIONS: 5 rows, segmented controls, ambient off by default, REDUCED persists, test cues.
- [x] Tokens, fonts and focus follow §3/§4. [x] Copy: no TODO and no hand-typed numbers. [x] IP clean, disclaimer present.

WHAT'S WORKING
- The SQUADS service rows plus the FIG.01 timeline. Every role reads at a glance, and the timeline ties the rows together without needing any interaction.
- The LOADOUT coverage strip with the `VIA` tags. It shows where each skill was used, not a rating of it, and the zero state looks deliberate.
- The BARRACKS commendations, drawn from content numbers, plus the verbatim cyan service ledger.
