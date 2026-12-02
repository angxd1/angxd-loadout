ART DIRECTOR — M2 — PASS (re-review)

Re-reviewed the fresh `qa/screenshots/m2/` from a production build at HEAD, plus three captures I took from the same build: phone scrolled to the bottom, a row hovered after keyboard use, and a frame mid-wipe at about 120ms.

## BLOCKER
- None.

## MAJOR
- None open. All three from the first pass are fixed:
  1. **Focus (globals.css `@layer base`):** arrow-key, hover-after-keyboard and direct-load focus now all show the same thing: the amber-dim bar, 3px edge, chevron and four brackets. There's no doubled rectangle (`menu-squads-desktop-1440.png`, hover capture).
  2. **Dot leader (MenuItem `items-baseline` + `h-px self-baseline`):** `CAMPAIGN ········ PROJECTS` now runs along the shared baseline at 1440 and 390, so it reads as a decoder line.
  3. **Phone disclaimer:** it clears the fixed bottom bar at scroll end, with about 24px of air.

## MINOR (deferred, acceptable)
- **[app/globals.css `.screen-wipe-edge`]** The cyan edge still scales with the `scaleX` panel, so it renders as a hairline for most of the wipe. Swap to a `clip-path: inset()` animation when convenient.
- **[lib/menu.server.ts OPTIONS]** The `SOUND → ON/OFF` readout row is still absent. The live toggle already shows the state, so this is optional.
- **[MenuItem]** Because of baseline alignment, the 11px index and plain tag now sit on the label baseline rather than centred in the row. This reads fine and is consistent, so no change is needed. Just keep it this way in M3 lists.

## Verified MINOR fixes
- The RECRUITER MODE row now lines up with the list (x≈33) and has no orphan tick.
- The bottom HUD stays above the wipe.
- The stamp backing travels with the stamp.
- The BARRACKS portrait is dimmed with an overlay and scanlines.
- The build label reads `v0.2.0`.
- Ticker separators are now 32px apart.
- The co-op chip sits under the menu intro at every size. The phone fold still shows the expanded CAMPAIGN item plus the SQUADS and LOADOUT rows.

## WHAT'S WORKING
- The data-driven preview panel: a bespoke visual per item, a fixed frame, and every number traced back to content.
- The decoder pattern (label · leader · plain tag, plus the `ROUTE //` line). Keep it for M3.
- Boot, title and the phone accordion are restrained, original and recruiter-legible within 2s.
