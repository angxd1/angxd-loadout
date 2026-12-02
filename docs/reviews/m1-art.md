ART DIRECTOR — M1 — PASS

Re-review after fixes (commits 8ee0f67..c89203e). Reviewed: qa/screenshots/m1/recruiter-desktop-1440-{fold,full}.png and recruiter-phone-390-{fold,full}.png (full pages cropped into sections and read at 1:1), plus `git diff HEAD~10 -- components lib content app` (Schematic.tsx, NoBreak.tsx, StatusChip.tsx, ContactSection.tsx, Hero.tsx, ProjectCard.tsx, Medal.tsx, content.json, schema.ts, recruiter/page.tsx).

All 3 MAJORs are fixed and nothing has regressed. The IP check is still clean, and the new AWS SBG medal moves away from prestige-shield territory. The MINORs below are polish that can ship in M2.

BLOCKER
- None.

MAJOR
- None.

Previous MAJORs, verified
- [Dextera note] FIXED. At both 1440 and 390 it now reads "NOTE // Hackathon prototype — not deployed with real patients." The guidance moved to `_editorNote`, which the schema declares and nothing renders.
- [Schematic wrap] FIXED. Rows are explicit (2 per row in the small cards, 1 per row on the vertical flagship). "→" only appears between two nodes on the same row, and a single cyan "↓" joins the rows. No row starts or ends with an arrow at 1440 or 390. Order checks out: Doceo is Next.js → FastAPI ↓ Gemini → SSE ↓ Animated whiteboard; DHC is CSV upload → Diagnostics ↓ Scoring → SQLite ↓ Streamlit; OpenClaw is Discord → Agent on EC2 ↓ OpenAI API. With `h-[200px]` on the small-card bands, "MISSION 02/03/05" and the titles now sit on one baseline at 1440.
- [CO-OP wrap] FIXED. At 390 the Contact H3 now breaks as "OPEN TO SUMMER 2027" / "CO-OP". The status chip stays on one line at both breakpoints. `keepHyphenated` is generic, so later status strings are covered too.

Previous MINORs, verified
- [Hero role line, 390] FIXED. It breaks at the "·": "Backend & Cloud Developer ·" / "CS @ McMaster".
- [Hero readout FOCUS row] FIXED. The row is gone, so the readout is 3 clean rows with no orphan line.
- [Projects small-card baselines] FIXED (see above).
- [AWS SBG medal] FIXED. `M12 18 H44 L50 28 L44 38 H12 L6 28 Z` reads as a chamfered bar with an amber chevron. It's distinct from the diamond and hex medals and reads at 1440 and 390.

MINOR
- [Hero readout, 1440] SCHOOL still shows "MCMASTER UNIVERSITY", but brief §3.1 asks for "McMaster · CS Co-op". → Have `shortSchool()` return the brief's short form. It's the last readout row that doesn't match the brief.
- [Schematic.tsx, turn connector] The "↓" is centred under the whole row rather than under the row's last node. The row-major reading order stays clear by convention, but a true "turn" would read faster. → Optional: put the connector under the last node of the row (align the row's end column, or use a right-aligned "↵" in `--data`). Don't change it if it costs layout stability.
- [Schematic, DHC card at 1440] "CSV UPLOAD" and "DIAGNOSTICS ENGINE" wrap to 2 lines inside their nodes, while the other rows are single-line, so row 1 is taller than the rest. → Add `whitespace-nowrap` on nodes ≤ 14 chars, or let the 11px label tighten to tracking 0.02em in the wrap orientation. Cosmetic.
- [Schematic, 3-node cards] OpenClaw renders as 2+1, not the brief's "≤3 → 1 row". Accepted: 3 nodes would overflow a ~280px card. I'll update brief §3.2 in M2 to say "2 per row in cards".
- [Projects, 1440 flagship] The vertical schematic is still centred in the tall column, leaving about 200px of empty grid above the first node. → Optional: use `justify-start pt-16`.
- [About, 1440] The operator card still runs about 170px taller than the service record + emblems column, which leaves a dead area bottom-right. → Let the emblems frame `flex-1` so both columns end together.
- [About / Service record] "1 / HACKATHON PODIUMS" pairs a plural label with a value of 1. → Change the content.json label to "Hackathon podium" (Angad's OK).
- [Skills / Perks] "PERKS" is still the only group without a "// Plain label". → Set the perks group `label` to "Strengths" in content.json.
- [Contact, 390] Left-aligned instead of the brief's centred layout. Accepted; I'll update the brief in M2.

Brief §6 checklist
- [x] Name, role, status chip and all 3 proof items above the fold at 1440 and 390; RESUME above the fold at 390.
- [x] Resume / GitHub / LinkedIn / Email are 1 click each; copy toast as specified.
- [x] No visible TODO/N/A/empty boxes; the Dextera note is now visitor-facing copy only.
- [x] Every card has a visual with the correct node order, and the wrap layout is clean.
- [x] Dextera: prototype note, CODE + DEVPOST only, rotated `2ND / 60` stamp in `--ok`.
- [x] About: emblem well, 5 cyan mono stats, 3 distinct original medals, numbers match content.json.
- [x] Colours are tokens only; amber stays restricted to the approved uses.
- [x] Fonts and sizes per spec; 12px chamfers with true diagonal borders; 8px brackets; section rhythm ≈96/64.
- [x] Focus states on-brand (2px amber outline, brackets turn amber).
- [x] Emblem and favicon are original and read at 16px.
- [x] OG image as approved; og:image now declared on /recruiter.
- [x] Footer disclaimer verbatim at both breakpoints.
- [x] Not a generic dark SaaS template.

WHAT'S WORKING
- The schematics are now a real signature element. The boxed mono nodes on the cyan grid, with the first and last nodes in `--data` borders, read like a briefing diagram. Locked heights give the three-card row a clean, deliberate rhythm.
- Recruiter clarity is still excellent. Within 2s at both breakpoints you get the name, the role line (now breaking cleanly), the amber CO-OP chip, the cyan proof bar and a solid amber RESUME. The 390 contact panel with the 2×2 button grid looks designed, not squished.
- The fixes went in as reusable rules, not patches: `keepHyphenated` / `keepSegments` in NoBreak.tsx and `_editorNote` in the schema. Keep that approach for M2.
