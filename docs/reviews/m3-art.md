ART DIRECTOR — M3 — PASS

Re-review at HEAD (screenshots at v0.3.0, including briefing-data-health-console-desktop-1024.png). Both items from the first pass are now fixed: the MAJOR and the version label.

BLOCKER
- None. IP is still clean. No globe or map, no location/date title card, no redaction bars, no portraits. The stamp is our own double-rule design, the fonts are the three project fonts, and the disclaimer is on every campaign route. No TODO text renders.

MAJOR
- None. FIXED: the stamp no longer covers the DHC title. With `lg:pr-[248px]` on the eyebrow and h1, "DATA HEALTH / CONSOLE" sits on 2 lines at 1440 and 3 lines at 1024, clear of the stamp. The lede and NOTE still use the full column width.

MINOR (deferred; none block the milestone)
- [Briefing.tsx, placement stamp `lg:-mr-6`] At 1440 the `2ND / 60` impression now touches the hero photo's top-left L-bracket (stamp right edge ≈ x841, bracket ≈ x838). → Use `lg:-mr-3` so about 8px of `--bg-1` shows between the stamp and the photo frame.
- [qa/shots.ts, briefing-dextera-desktop-1440-full.png] The full-page capture still shows the hero photo at about 30% opacity and the stamps unrotated. The viewport and reduced-motion shots are correct, so this is the capture tool restarting the animations when it resizes, not something users see. → Take full-page shots with `reducedMotion: "reduce"`, or wait for `animationend` after the resize.
- [Schematic wrap mode, campaign preview] The wrap arrow now sits under the last node of row 1, which is better. But row 2 still reads left-to-right from POSTGRESQL, so a reader can still follow it in the wrong order. → In wrap mode, right-align row 2 (`justify-end`) so the turn lands on its first node. Optional.
- Not done, accepted: the nav-hover screenshot, and the optional `items-end` in diagram-hero headers. There is still about 150px of empty space under the lede on MemoLens, Doceo, LevelDub, DHC and OpenClaw.

VERIFIED FIXES
- IN/OUT are uppercase. The two-layer node borders draw clean chamfered corners. Node tracking is 0.06em.
- The phone sitrep is top-aligned; the OpenClaw 3-line EVENT no longer pushes STATUS down.
- Phone mission rows are 22px with the leader hidden. "DATA HEALTH CONSOLE" fits on one line at 390.
- The schematic dossier band is 240px, so the empty space above the CTA is about 130px and the frame reads as intended.
- The HUD shows v0.3.0.

WHAT'S WORKING
- Every briefing's first screen gives a recruiter what the project is, its status, the result, the stack size and the links. Dextera's prototype NOTE is calm and stays in the header.
- /campaign uses the M2 selection style with real names and ●/◐ status tags. The phone accordion is designed, with the amber `OPEN BRIEFING ›` above the fold.
- The vertical ArchitectureDiagram, the double-rule stamps, the decoder headings, the mission nav and the per-mission OG cards are strong, original signatures.
