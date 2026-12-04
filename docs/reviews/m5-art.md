ART DIRECTOR — M5 — PASS (round 3, after the focus-outline fix)

Round 3 check: I re-shot comms-invalid-desktop-1440.png (focused name field) and comms-rejected-desktop-1440.png (focused message field). Each now shows a 1px --alert border plus a 1px amber outline at a 2px offset. A Playwright probe on the .next-live build confirms it: after an empty submit, the focused #lobby-name computes `outline: solid 1px rgb(245,165,36)` with border `rgb(255,77,77)`. LobbyForm.tsx:28 has `aria-invalid:focus:outline-solid`, and LiveStats.tsx:17 uses `lg:mt-2`. The last MAJOR and the optional MINOR are both resolved. No BLOCKER and no MAJOR remain.

Deferred (agreed, not blocking):
- Sticky desktop bottom bar → M6.
- The build SHA is only on Vercel (VERCEL_GIT_COMMIT_SHA). Confirm it appears on the preview deploy.

---- Round 2 record (kept for history) ----

Round 2 — re-review after 8b66d51..ab7b746 (then FAIL: one MAJOR, now resolved)

Re-checked the regenerated qa/screenshots/m5/ set: menu-online-stats, hud-compact-comms-1024, hud-compact-menu-1024, squads-online(-just-you) scrolled to the bottom, squads-connecting, and comms-posted, -rejected, -invalid, -cooldown, -offline, -empty, -loading (desktop and phone). I also read the changed LobbyForm.tsx fieldClass and probed the live build with Playwright: an empty submit, then read the computed style of the focused field.

Three of the four first-round MAJORs are fixed. The fourth fix brought in a new focus regression (below). Everything else is ready.

BLOCKER
- None. The IP check is unchanged and clean.

MAJOR
- [comms invalid / rejected, components/screens/LobbyForm.tsx:27 fieldClass] **A focused invalid field has no visible focus indicator.** The red border now holds (good), but the amber outline that should show focus never renders. Probe on /comms after an empty submit: the active element is `#lobby-name` with computed `outline: none 1px rgb(245,165,36)` and border `rgb(255,77,77)`. Cause: in Tailwind v4, `focus:outline-none` sets `--tw-outline-style: none`, and `outline-1` reads that variable, so the style stays `none`. You can see it in comms-invalid-desktop-1440.png (name field focused: red only) and comms-rejected-desktop-1440.png (message field focused: red only). The only remaining hint is the form Frame's corner marks, and DESIGN §12 says never remove outlines without a replacement. → Add `aria-invalid:focus:outline-solid` (or swap `focus:outline-none` for `focus:outline-hidden`, which leaves the style variable intact). Acceptance: the focused invalid field shows a 1px `--alert` border **and** a 1px amber outline at a 2px offset. Add a smoke assertion that `getComputedStyle(activeElement).outlineStyle !== "none"` after an empty submit.

MINOR
- [/menu 1440] `DEPLOYMENTS // SITE VISITS ···· 1,204 SINCE DEC 2026` fits now (900px, no scroll, footer doesn't move). The row sits only about 12px above the ticker rule, though. If you're in this area anyway, `lg:mt-2` would centre it in the gap better. Optional.
- [Deferred, agreed] Sticky desktop bottom bar → M6. Build SHA only on Vercel (VERCEL_GIT_COMMIT_SHA). Confirm it shows on the preview deploy.

RESOLVED SINCE ROUND 1
- Menu stats fit within 1440×900, and a test now guards it (menu-online-stats-desktop-1440.png is 900px tall).
- Compact HUD at 1024: `ONLINE 03`, the hints and `HAMILTON 02:38 EST · v0.5.0` each sit on one line (hud-compact-comms-1024, hud-compact-menu-1024).
- Own post: the inset `--ok` edge no longer shifts the columns (04 DEC / Riya K / message sit at x=57/177/369, the same as the other rows). The SENT tag clears after 4s.
- The empty feed is labelled `FEED`. The feed and form bottoms now align. Cooldown reads `42 SEC.`. The rejected line wraps with a hanging indent. The offline line reads `EMAIL ME ›`. The phone bar has a divider (`03 │ 02:38 EST`). The loading feed has the hud-grid backdrop.
- Desktop evidence for `CONNECTED · PLAYERS ONLINE: 01 (JUST YOU)` and `CONNECTING·` with the stepping glyph, both now in the set.

WHAT'S WORKING
- Offline is clearly a designed state everywhere (hollow glyph, grey `OFFLINE · LIVE COUNT PAUSED`, the `CH-01 // NO SIGNAL` frame). With the API unset no digits appear, and recruiter mode is unchanged.
- The lobby reads as a radio channel: the CH-01 tags, the time/name/message grid, the 14-segment meter and the solid amber SEND. It handles 140-char unbroken text, RTL names and `<script>` safely.
- The live readouts are honest and quiet. Only the numbers are cyan, `(JUST YOU)` is the one dry joke, and `· 312 VIEWS` grows leftward on the route line without shifting anything.

Verdict: one MAJOR left, a one-class fix. Once it lands, re-shoot comms-invalid and comms-rejected and this is a PASS, with nothing else to re-review.
