# DESIGN.md — "Loadout" Style Bible

The single source of truth for how this site looks, moves, sounds and reads.
Every agent (builder, art director, QA) follows this file. If code and this file disagree, this file wins — or update this file first, deliberately.

---

## 0. The one-sentence brief

A portfolio you **boot into like a 2010s military shooter** — tactical HUD, menu sounds, mission briefings — that still lets a recruiter get every fact they need in **under 10 seconds**.

**Inspired by the *feel* of Black Ops 2's menus. Never copied from it.** (See §10.)

---

## 1. Identity

| Item | Value |
|---|---|
| Callsign | `ANGXD` |
| Title-screen wordmark | `ANGXD // OPERATIONS` (set in our display font, our own treatment) |
| Real name (always visible somewhere on every screen) | Angad Singh |
| Role line | Full-Stack & Cloud Developer · CS @ McMaster |
| Status chip | `OPEN TO SUMMER 2027 CO-OP` (blinking dot, amber) |

Rule: **the callsign is flavour; the real name and role are information.** Never show the callsign without the real name nearby.

---

## 2. Experience flow (information architecture)

```
[ BOOT ]  ≤1.8s, auto-plays, any key/click skips
   ↓
[ TITLE ]  "PRESS ENTER / CLICK TO DEPLOY"  +  always-visible  [ RECRUITER MODE → ]
   ↓  (this press = user gesture → audio unlocked)
[ MAIN MENU ]
   ├─ CAMPAIGN        → projects as missions          (/campaign, /campaign/[slug])
   ├─ SQUADS          → experience & teams            (/squads)
   ├─ LOADOUT         → skills as a loadout           (/loadout)
   ├─ BARRACKS        → about, stats, emblems, story  (/barracks)
   ├─ COMMS           → contact + guestbook "lobby"   (/comms)
   ├─ INTEL           → resume PDF viewer/download    (/intel)
   └─ OPTIONS         → sound, motion, recruiter mode (/options)

[ RECRUITER MODE ]  /recruiter — plain, fast, single page, same content. No boot. No sound.
```

- Returning visitors (localStorage flag) skip boot and land on the title screen instantly. Wrap storage access in try/catch.
- `prefers-reduced-motion: reduce` → skip boot, disable glitch/scanlines animation, keep static HUD.
- Crawlers / no-JS / link previews must get real content (recruiter mode content server-rendered; proper OG tags on every route).
- Every Loadout screen has a persistent small `RECRUITER MODE` link (top-right) and `ESC / BACK`.

### Persistent HUD (on every Loadout screen after title)
- **Top-left:** `ANGXD` emblem + `ANGAD SINGH — FULL-STACK & CLOUD`
- **Top-right:** `RECRUITER MODE` · sound toggle · `ESC BACK`
- **Bottom-left:** screen code (`SCR-01 // MAIN MENU`) until M5; then connection status `● CONNECTED` + `PLAYERS ONLINE: n` (live from backend; never faked)
- **Bottom-right:** local time `HAMILTON 03:12 EST` · build hash `v0.3.1 · a1b2c3d`
- **Bottom-center:** control hints: `↑↓ NAVIGATE   ENTER SELECT   ESC BACK` (switch to tap hints on touch devices)

---

## 3. Colour

Dark, desaturated, metallic. One warm accent for selection, one cool accent for data. Nothing saturated except intentional signals.

| Token | Hex | Use |
|---|---|---|
| `--bg-0` | `#07090B` | page background |
| `--bg-1` | `#0E1216` | panels |
| `--bg-2` | `#161C22` | raised panels, hover fill |
| `--line` | `#2A333C` | 1px rules, frames |
| `--line-strong` | `#44505C` | active frames, tick marks |
| `--text-0` | `#E8EDF2` | primary text |
| `--text-1` | `#A7B2BD` | secondary text |
| `--text-2` | `#7A8691` | labels, meta (was #6B7782; raised to pass AA 4.5:1 on all three backgrounds) |
| `--accent` | `#F5A524` | **selection / focus / primary CTA** (amber) |
| `--accent-dim` | `#F5A52433` | selection bar fill |
| `--data` | `#5CE1E6` | numbers, live data, stats (cyan) |
| `--ok` | `#4ADE80` | status: complete / connected |
| `--alert` | `#FF4D4D` | status: classified / error, used sparingly |

Rules
- Text contrast must pass WCAG AA against its background.
- Amber means "you are here / you can act." Don't use it decoratively.
- Background gets a faint vignette + 2–3% noise + optional scanlines (see §6). Never a flat gradient.

---

## 4. Typography (all free, Google Fonts / OFL)

| Role | Font | Notes |
|---|---|---|
| Display / menu items | **Barlow Condensed** 600–700 | ALL CAPS, letter-spacing 0.06–0.12em |
| HUD labels, data, code | **JetBrains Mono** 400–500 | ALL CAPS for labels, 11–13px, letter-spacing 0.08em |
| Body copy (briefings, recruiter mode) | **Inter** 400–500 | sentence case, 15–17px, line-height 1.6 |

- Menu items: 28–40px desktop, 22–26px mobile.
- Numbers in stats use JetBrains Mono, tabular figures, `--data` colour.
- Never use a font that imitates a specific game's logo or title lettering.

---

## 5. HUD component kit (build these as reusable components)

1. **`<Frame>`** — panel with 1px `--line` border, **clipped corners** (`clip-path` 10–14px chamfer on top-left + bottom-right), optional corner brackets in `--line-strong`.
2. **`<Brackets>`** — four L-shaped corner marks that animate in (scale 0.9→1, 180ms) around the focused item.
3. **`<MenuItem>`** — left chevron `›` appears on focus, amber selection bar slides in from left (120ms), text shifts +8px, tick sound. Shows a one-line description in the side panel.
4. **`<Label>`** — mono micro-label like `// OBJECTIVE`, `[ STATUS ]`, `SEC-04`.
5. **`<StatBar>`** — segmented bar (10–20 segments) that fills left→right on enter, value in mono cyan.
6. **`<Readout>`** — key/value rows in mono: `LOCATION ...... HAMILTON, ON`.
7. **`<Ticker>`** — slow horizontal crawl of status lines along the bottom (pausable, hidden in reduced motion).
8. **`<Stamp>`** — rotated rubber-stamp status: `MISSION COMPLETE`, `ACTIVE`, `2ND / 60`.
9. **`<Emblem>`** — our own original SVG insignia (chevrons + initials), used as avatar/logo. No game emblems.
10. **`<Loader>`** — segmented progress + rotating status lines (see §7).
11. **`<ScreenTransition>`** — horizontal wipe with 1–2 frames of RGB-split glitch (≤150ms).

Layout grid: 12 columns, 24px gutters, generous negative space. Main menu = **left column list (40%) + right "preview" panel (60%)** that updates on hover/focus with an image, a one-liner and 2–3 readouts.

---

## 6. Texture & effects

- Scanlines: repeating-linear-gradient, 2px period, opacity 0.03–0.05. Static, not animated.
- Noise: tiny tiled PNG or SVG `feTurbulence`, opacity 0.03.
- Vignette: radial gradient to black at edges, 35–45%.
- Glitch: only on screen transitions and boot. Never on readable body text at rest.
- Optional parallax: preview panel image shifts ≤8px with mouse. Off on touch and reduced motion.
- **No 3D in M1–M4.** Three.js/R3F may be added later (e.g. an operator/emblem model) only if it loads lazily and doesn't hurt LCP.

---

## 7. Motion & timing

| Moment | Timing | Detail |
|---|---|---|
| Boot sequence | **≤1800ms total** | black → emblem flicker in (200ms) → 4–6 mono status lines type in fast (`ESTABLISHING SECURE LINK...`, `LOADING OPERATOR PROFILE: ANGAD SINGH`, `SYNCING MISSION DATA [5]`, `CONNECTED`) → segmented bar fills → cut to title |
| Skip | instant | any key, click, or tap skips; returning visitors skip automatically |
| Title idle | loop | wordmark subtle light sweep every 6s; "PRESS ENTER" blinks at 1Hz |
| Menu focus | 120ms | ease-out; brackets 180ms |
| Screen change | 250–350ms | wipe + glitch ≤150ms |
| Stat bars | 400–700ms | staggered 40ms per bar |
| Briefing text | ≤600ms | lines fade/slide up, staggered; never typewriter for long text |

Use Motion (framer-motion) for component animation. Respect `prefers-reduced-motion` everywhere.

---

## 8. Sound

- **All sounds are synthesized with the Web Audio API or sourced from CC0 libraries. Zero audio from any game.**
- Audio only starts after the title-screen press (user gesture). Default ON after that; toggle persists.
- Cues (keep each <150ms, quiet, -18 to -24 dBFS feel):
  - `tick` — menu focus (short filtered click)
  - `confirm` — select (two-tone blip, rising)
  - `back` — ESC (two-tone, falling)
  - `boot` — low sub thump + static burst on connect
  - `stamp` — dull thud when a mission-complete stamp lands
- Optional ambient bed (low drone, CC0 or synthesized), OFF by default, toggle in OPTIONS.

---

## 9. Copy voice

Terse, military-briefing flavour **wrapped around plain facts.** A recruiter skimming should never have to decode anything.

Pattern: **flavour label → plain English.**
- ✅ `OBJECTIVE` — "Help stroke patients do hand rehab at home with live feedback for clinicians."
- ✅ `OUTCOME` — "2nd of 60 teams at ConHacks 2026."
- ❌ "Operation Phantom Grip neutralized the hostile rehabilitation sector." (cringe, says nothing)

Rules
- Every screen states who Angad is and what the screen contains in one readable line.
- Numbers > adjectives. Use real figures from `content.json` only. **Never invent metrics.** If a field is `TODO`, hide it.
- Humour allowed in micro-copy (loading lines, 404, easter eggs), never in facts.

---

## 10. Black Ops 2 — what we take and what we never take

**Take (the feel):** dark tactical menus, left-aligned stacked menu items, side preview panel, corner brackets and HUD framing, mono data readouts, segmented bars, mission briefing structure, loadout metaphor (menu label is LOADOUT, never the franchise feature name), prestige/emblem metaphor, lobby/"players online" metaphor, snappy menu sounds, brief glitchy transitions.

**Never take:** any Activision / Treyarch / Call of Duty / Black Ops name, logo or wordmark; screenshots, textures, icons, emblems, maps, weapon names or renders from the game; its fonts or look-alike title lettering; its music or sound effects; its exact menu labels as a set or exact layouts traced from screenshots. No text implying affiliation. Footer disclaimer: *"Original design inspired by early-2010s shooter menus. Not affiliated with any game publisher."*

Everything visual is **our own original asset**: SVG emblems, CSS HUD, synthesized audio, Angad's own photos.

---

## 11. Screen specs

### CAMPAIGN (projects)
- List of missions left; preview right (cover image, codename, one-liner, status stamp, stack chips).
- Mission order follows content.json (flagship first).
- **Mission briefing page** (`/campaign/[slug]`) template:
  - Header: `MISSION 01 — DEXTERA` + real project name + status stamp
  - `// OBJECTIVE` — the problem, 1–2 sentences
  - `// INTEL` — stack chips
  - `// SQUAD` — team size / teammates (names only if in content.json)
  - `// EXECUTION` — 3–5 bullets of what Angad built (from content.json)
  - `// ARCHITECTURE` — simple diagram (SVG/HTML boxes + arrows, styled as HUD schematic)
  - `// OUTCOME` — result / metric
  - `// DEBRIEF` — one thing learned
  - Media: photos/video/screenshots
  - Links: `VIEW CODE`, `LIVE DEMO`, `DEVPOST`
  - `NEXT MISSION ›`

### SQUADS (experience)
- Each role = a "squad card": org, role, dates, location, 2–3 bullets, `ACTIVE` or `COMPLETE` tag.

### LOADOUT (skills)
- Layout like a loadout screen with **our own slot names**: `PRIMARY` (main languages), `SECONDARY` (frameworks), `CLOUD SUPPORT` (AWS/Azure/Docker), `TACTICAL` (data/AI tools), `PERKS` (soft skills: leading workshops, presenting to 100+, running a business).
- Selecting a skill shows where it was used (links back to missions/squads). No fake percentage ratings for languages — show "used in N missions" instead.

### BARRACKS (about)
- Operator card: photo, name, school, location, status.
- `SERVICE RECORD` stats (cyan): hackathon podiums, projects shipped, people taught at workshops, years running barbering business — **only from content.json**.
- Emblems/medals (original SVG) for real achievements: `CONHACKS 2026 — 2ND / 60`, `AWS SBG PRESIDENT`, `30+ RECURRING CLIENTS`.
- Short human bio including the barber-to-builder story.

### COMMS (contact)
- Email (copy button), LinkedIn, GitHub, resume.
- Guestbook styled as **lobby chat** (M5 backend; before that, hidden or "COMMS OFFLINE — EMAIL ME").

### INTEL (resume)
- Embedded PDF + download button + "last updated" date.

### OPTIONS
- Sound on/off, ambient on/off, reduced motion, "Replay boot", "Recruiter mode".

### RECRUITER MODE (`/recruiter`)
- Same tokens (dark, amber accent, Inter + mono labels) but **zero gimmicks**: no boot, no sound, no glitch.
- Order: name + role + status → one-line proof bar (`2nd/60 @ ConHacks · Prev SWE Intern @ CloudSynApps · President, AWS SBG`) → links (Resume, GitHub, LinkedIn, Email) → Projects (cards with image, one-liner, stack, links) → Experience → Skills → About → Contact.
- A small "▶ Launch full experience" button links back to `/`.
- Must score Lighthouse ≥93 performance and ≥95 accessibility on mobile (performance target lowered from 95 by the owner on 4 Dec 2026; the simulated LCP is set by preloaded fonts and framework JS, not by anything visible).

---

## 12. Responsive & input

- Breakpoints: 390 (phone), 768 (tablet), 1440 (desktop). Must look intentional at all three.
- Phone: menu becomes full-width list; preview panel collapses into the item on tap; HUD corners simplified.
- Inputs: mouse, keyboard (↑↓/W S, Enter/Space, Esc/Backspace), touch, and gamepad (Gamepad API, M6).
- Visible focus state = amber bracket/selection bar. Never remove outlines without replacement.

---

## 13. Quality bars (QA checks these)

- First readable info (name + role) on screen ≤2s on a fast connection, including the boot.
- Recruiter can reach resume in ≤2 clicks from any screen.
- No layout shift on boot → title → menu.
- Lighthouse (mobile): recruiter mode ≥93 perf, ≥95 a11y/SEO; Loadout ≥85 perf, ≥95 a11y.
- OG/Twitter tags with absolute production URLs and a designed 1200×630 preview image. **Never localhost.**
- Zero console errors. Zero placeholder/TODO text rendered to users.
