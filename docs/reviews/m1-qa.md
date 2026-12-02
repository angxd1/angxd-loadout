QA — M1 — PASS

This is a re-review after fixes. The one MAJOR from the previous report is fixed, the MINOR about og:image type is fixed, and the new layout commits caused no regressions. Two items remain pending by design and are not review findings: Lighthouse scores and deploy + GAPS.md. Close them after the Vercel deploy.

ACCEPTANCE CRITERIA
- ✅ Name, role, status and proof bar are visible above the fold at 390 and 1440. Evidence: the regenerated qa/screenshots/m1/recruiter-phone-390-fold.png shows name, "Backend & Cloud Developer · CS @ McMaster" (segments stay whole), the "OPEN TO SUMMER 2027 CO-OP" chip on one line, the 3-item proof bar and all contact actions inside 844px. The qa:smoke fold test passes.
- ✅ Resume, GitHub, LinkedIn and email are each 1 click away. Evidence: all four appear in the hero and again in Contact, plus copy-email. The smoke "working resume link" test passes.
- ✅ No rendered "TODO", no empty image boxes, no empty sections; the page looks finished. Evidence: visible text extracted from .next/server/app/recruiter.html (scripts and styles stripped) has 0 "TODO". content:check reports "valid (32 unfilled fields will be hidden)". In the full-page screenshots at both widths, every card has a schematic, the small-card schematics share a baseline, and there are no empty frames.
- ⚠️ Lighthouse mobile ≥95 for performance, accessibility and SEO: not run, because Lighthouse is not installed and was not downloaded, per instructions. The proxies from the previous review are unchanged: static page, about 185 KB gzipped framework JS, AA contrast, alt text, skip link, and the full meta set. Record PageSpeed or Lighthouse scores from the Vercel deploy before closing M1.
- ✅ OG tags use https://angad-portfolio1.vercel.app with no localhost. Evidence: og:url, og:image (now with og:image:type image/png, width/height 1200×630 and alt), twitter:image and canonical are all absolute on the production origin. 0 "localhost" in the built HTML. The smoke OG-URL and OG-image 1200×630 tests pass.
- ⏳ Live on production: pending by design, after this review.
- ⏳ GAPS.md exists and was shown to Angad: pending by design, after this review.
- ✅ Commit history has many small conventional commits. Evidence: 57 commits a7b1454..HEAD inclusive. a7b1454 is the root commit, so `a7b1454^..HEAD` fails and the count is `git rev-list --count HEAD` = 57. All are `type(scope): subject`. The 7 post-review fix commits are small, between 2 and 29 lines each.

MAJOR FIX VERIFICATION
- The Dextera note now renders "NOTE // Hackathon prototype — not deployed with real patients." Evidence from the built HTML:
  - "clinical" appears 0 times in the visible text.
  - "imply clinical" appears 0 times anywhere in recruiter.html, including the RSC payload.
  - "_editorNote" appears 0 times in .next/server/app and .next/static, so the guidance is not serialized to the client.
- The guidance now lives at content/content.json:63 as `"_editorNote": "Do not imply clinical use anywhere on the site."`, made optional in lib/content/schema.ts:71. No component reads it. The smoke tests still pass 9/9.

BLOCKER
- None.

MAJOR
- None.

MINOR
- [app/recruiter/page.tsx] og:image is still `/opengraph-image` with no cache-busting hash, while twitter:image has one. og:image:type is now present. Social caches may keep a stale card after the image changes. Optional: take the URL from the generated route.
- [components/hud/NoBreak.tsx keepSegments] Each " · " segment is `whitespace-nowrap`. This is fine with current content at 390px, but a long future segment could overflow on narrow phones. Keep segments short, or add `min-w-0`/`break-words` on the container if the copy grows.
- [components/recruiter/ContactActions.tsx:16] This item is carried over from the last review. The Resume link uses `rel="noopener"` while external links use `noopener noreferrer`. The PDF is same-origin, so this is a consistency point only.
- [package.json] This item is carried over from the last review. @fontsource/* are devDependencies that lib/og.tsx uses at build time. This is fine on Vercel.

CHECKS (detail)
- Scripts: lint ✅, typecheck ✅, build ✅ (fresh rebuild; static routes /recruiter, /opengraph-image, /twitter-image, /icon.svg, /apple-icon, /_not-found), content:check ✅, qa:smoke ✅ 9/9 (200 + no console errors, no TODO/phone, absolute OG URLs, keyboard reach, works without JS, above the fold on phone, `/` 307 redirect, OG image 1200×630). qa:shots was regenerated after the build, and all 4 images were reviewed.
- Regression review of the 7 commits after the last review:
  - Schematic rows (2b139a9): arrows connect cleanly at both widths, with no dangling arrows at line breaks.
  - Small-card height of 200px (8ee0f67): titles line up across the Doceo, Data Health and OpenClaw cards.
  - CO-OP nowrap (65467e4): fixed in both the chip and the Contact heading.
  - Role-line segments and FOCUS row removed (82313aa): the desktop Readout shows LOCATION, SCHOOL and GRAD with no duplicate.
  - og:image kept and typed (a6e5026, a0a5a78): verified in the built HTML.
  - Medal shape (c89203e): the AWS SBG emblem renders as an original chamfered bar.
- Recruiter path: unchanged. `/` redirects to /recruiter in 0 clicks. Name, role, resume, GitHub, LinkedIn and email are all in the first viewport, and the page works without JS.
- Content rules: components still have no hard-coded facts. A phone-pattern grep across the repo, public/ and .next/ (excluding node_modules and cache) has these hits:
  - .claude/agents/qa-reviewer.md and this report, which only quote the pattern.
  - Build artefacts with false positives: 2147483647 (INT32_MAX) in a JS chunk and in CSS, a module id 82647 in the client manifest, and content hashes in nft.json.
  - None of these is a phone number. The resume PDF is unchanged since the last review, which extracted its text with PDFKit and found no phone number.
- IP: a grep for Call of Duty / Black Ops / Activision / Treyarch / `\bCOD\b` across app, components, lib, content, public and .next/server finds 0 hits. The footer reads "Not affiliated with any game publisher" and names no publisher. The resume PDF is still the only tracked binary in public/, and there is no audio.
- A11y and robustness: nothing changed since the last review. The new wrapper spans are inline and have no interactive or focus impact, smoke keyboard reach passes, and there are no console errors.
- Git hygiene: `git ls-files` tracks nothing from .next, node_modules, .env*, screenshots or test-results. Nothing is staged. docs/reviews/ is untracked, which is expected.

NUMBERS
- Lighthouse /recruiter (mobile): not run. It is not installed, and downloading it was out of scope. Measure on the Vercel deploy.
- Lighthouse / (mobile): not run, for the same reason. `/` is a 307 redirect to /recruiter.
- First-load JS: /recruiter is about 185 KB gzip (8 chunks, about 598 KB raw), the Next 16 + React 19 runtime. The fixes added only server-rendered markup. `/` has no JS of its own (redirect).
- Commits this milestone: 57 (a7b1454..HEAD inclusive; a7b1454 is the root commit).
