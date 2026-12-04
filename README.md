# Loadout — Angad Singh's portfolio

A portfolio you boot into like a 2010s shooter menu, with a plain recruiter mode for the facts.

**[Live site](https://angad-portfolio1.vercel.app)** · **[Recruiter mode](https://angad-portfolio1.vercel.app/recruiter)** · **[Resume (PDF)](https://angad-portfolio1.vercel.app/Angad_Singh_Resume.pdf)**

![The main menu: CAMPAIGN, SQUADS, LOADOUT, BARRACKS, COMMS, INTEL and OPTIONS down the left, a framed preview of the selected item on the right.](docs/screenshots/menu-desktop.jpg)

## What it is

- **The Loadout experience.** My projects are missions with briefings, my experience is squads, my skills are a loadout, and my story is the barracks. It runs on keyboard, mouse, touch or any standard controller. All the sounds are synthesized in the browser.
- **Recruiter mode** ([`/recruiter`](https://angad-portfolio1.vercel.app/recruiter)). The same content on one plain page. It's server-rendered, needs no JavaScript, and never depends on the game layer.
- **A small live backend on AWS.** "Players online" in the HUD, a guestbook lobby and visit counts, through API Gateway, Lambda and DynamoDB with layered abuse protection. When the API is unreachable, every widget switches to a designed offline state. A live number is never faked.

## Screenshots

| | |
|---|---|
| ![Title screen with the ANGXD wordmark and the deploy prompt.](docs/screenshots/title-desktop.jpg) | ![The Dextera mission briefing: hero photo, objective and outcome.](docs/screenshots/briefing-dextera-desktop.jpg) |
| ![LOADOUT: skills grouped into slots, with the projects that used the selected skill.](docs/screenshots/loadout-desktop.jpg) | ![BARRACKS: operator file, service record, commendations and dossier.](docs/screenshots/barracks-desktop.jpg) |
| ![COMMS with the live backend offline: contact channels and the offline lobby frame.](docs/screenshots/comms-offline-desktop.jpg) | ![The 404 page: MISSION FAILED, with a NO ROUTE stamp and a three-item menu.](docs/screenshots/not-found-desktop.jpg) |

| | | |
|---|---|---|
| ![Main menu on a phone.](docs/screenshots/menu-phone.jpg) | ![The Dextera briefing on a phone.](docs/screenshots/briefing-dextera-phone.jpg) | ![Recruiter mode on a phone.](docs/screenshots/recruiter-phone.jpg) |

## Architecture

```mermaid
flowchart LR
  B["Browser"] -->|"pages"| V["Next.js on Vercel<br/>(static + server-rendered)"]
  B -->|"HTTPS, CORS locked to the site"| G["API Gateway HTTP API<br/>throttled"]
  G --> L["Lambda (Node 24)<br/>rate limits, filters"]
  L --> D[("DynamoDB<br/>on demand, TTL")]
  L -.-> A["CloudWatch alarms<br/>+ $1 budget → email"]
```

The site is a Next.js App Router app. Every page is static or server-rendered from one content file. The live layer is a separate CDK app in [`infra/`](infra/README.md), whose README covers the routes, privacy (IPs are hashed with a salt and never stored), the abuse limits, cost, deploy and moderation.

## Stack

- **Next.js** (App Router) + **TypeScript** (strict, no `any`)
- **Tailwind CSS** for the HUD, with original SVG for emblems, glyphs and diagrams
- **Motion** for a few crossfades. Everything else is CSS.
- **zod** validates `content/content.json` at build time
- **Web Audio API** for every UI sound (synthesized, no audio files)
- **Gamepad API** for controller support
- **Playwright** for smoke tests and screenshots
- **AWS CDK**: API Gateway, Lambda, DynamoDB, CloudWatch, Budgets

## How content works

Everything on the site comes from one file, [`content/content.json`](content/content.json), checked against a zod schema at build time (`npm run content:check`). Components never hard-code facts. Fields I haven't filled in yet are hidden by an `isFilled()` check, so the site never shows a placeholder and every layout looks finished with or without the optional fields.

## Engineering notes

- **Accessibility.** Full keyboard navigation with visible focus, controller support that reuses the keyboard model, `prefers-reduced-motion` plus an in-site REDUCED setting, AA contrast and alt text. Recruiter mode works with JavaScript off.
- **Performance.** Mobile Lighthouse, median of 3 runs (`npm run qa:lh`, 4 December 2026): Loadout screens 90–94 performance and 100 accessibility; recruiter mode 93 performance, 100 accessibility, 100 SEO. The film-grain texture is a pre-rendered tile rather than a live SVG filter, and above-the-fold images paint without a fade.
- **Honesty rules.** Live numbers come only from the API and are never faked; offline is a designed state. Content gaps are hidden, never filled with invented facts.
- **No 3D.** I considered a WebGL emblem and skipped it to protect load time. The hidden emblem gets a CSS tilt instead.
- **Original assets only.** The look is inspired by a genre; every emblem, glyph, texture and sound here was made for this project.

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build
npm run qa:build-live   # second build with a fake API URL, for the live-widget tests
npm run qa:smoke     # Playwright smoke tests against both production builds
npm run qa:shots     # screenshots of every route, desktop and phone
```

The live widgets stay offline unless `NEXT_PUBLIC_API_URL` points at a deployed API. To run the backend locally, see [`infra/README.md`](infra/README.md).

## Project layout

```
app/                  routes: title, menu, campaign (+ briefings), squads, loadout,
                      barracks, comms, intel, options, recruiter, 404
components/hud/       HUD kit: frames, brackets, menu items, readouts, stamps, glyphs
components/screens/   one component per screen
components/recruiter/ recruiter mode
lib/                  content loader + schema, audio engine, input (keyboard, pad), live API client
content/              content.json, the only source of site content
infra/                CDK app for the live backend
qa/                   Playwright smoke tests, screenshot and Lighthouse scripts
docs/                 design briefs, reviews and README screenshots
```

## Credits & disclaimer

*Original design inspired by early-2010s shooter menus. Not affiliated with any game publisher.*

<sub>There's one hidden emblem. Old habits: eight directions, then B, A.</sub>
