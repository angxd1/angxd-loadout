# START_HERE.md — Loadout kit

Everything Claude Code needs is in this folder. You do 4 setup steps, paste one prompt, and it builds.

## What's in the kit
```
START_HERE.md                 ← you are here
CLAUDE.md                     builder + orchestrator instructions (Claude Code reads this automatically)
DESIGN.md                     style bible — the spec for look, feel, motion, sound, copy, IP rules
MILESTONES.md                 build order M1–M6 with acceptance criteria and stop points
Angad_Singh_Resume.pdf        web copy of your resume (no phone number)
content/content.json          all site content (gaps marked TODO — built around, filled after M1)
content/GAPS_QUESTIONS.md     question bank for the gaps report
.claude/agents/art-director.md     writes a design brief before each milestone, reviews after
.claude/agents/qa-reviewer.md      tests function, a11y, performance, content + git rules
.claude/agents/content-auditor.md  writes GAPS.md — exactly what you still need to fill in
```
`.claude` is a hidden folder — make sure it's there after unzipping (`ls -a`).

## Setup (once, ~5 minutes)
1. Unzip the kit where you keep code (e.g. `~/code/`). It creates an `angxd-loadout/` folder — that folder becomes the repo.
2. Make sure you have Node 20+ and git: `node -v`, `git -v`.
3. Log in to GitHub and Vercel CLIs (Claude Code will use them, asking before every push/deploy):
   ```
   npm i -g vercel
   gh auth login
   vercel login
   ```
   (Install `gh` from cli.github.com if you don't have it.)
4. `cd ~/code/angxd-loadout && claude` → type `/agents` and confirm you see `art-director`, `qa-reviewer` and `content-auditor`.

## Paste this as your first message

```
Read CLAUDE.md, DESIGN.md, MILESTONES.md, content/content.json and content/GAPS_QUESTIONS.md in full before doing anything.

You are the builder and orchestrator. Build Milestone 1 now, following CLAUDE.md exactly:
- Set up git first (check my commit email matches my GitHub account angxd1 — ask me if unsure), then commit the kit.
- Start with the art-director BRIEF for M1, then build task by task with many small conventional commits.
- Build around the content gaps: hide every TODO field, never render "TODO", never stop to ask me for missing content.
- Use Angad_Singh_Resume.pdf (the web copy with no phone number) in /public.
- When it builds, run qa:shots and qa:smoke, then have art-director (REVIEW) and qa-reviewer review it. Fix every BLOCKER and MAJOR until both PASS.
- Then set up GitHub + Vercel as described in CLAUDE.md, replacing my existing angad-portfolio1 Vercel project. Ask me before each repo creation, push and deploy, and show me the preview URL before going to production.
- Finally run content-auditor, commit GAPS.md, and paste the full GAPS.md to me in chat.

Then stop and wait for my answers. Don't start Milestone 2 until I say "start Milestone 2".
```

## After Milestone 1
1. Read `GAPS.md` and reply with your answers in one message (rough notes are fine). Send photos by dropping them in a `media-inbox/` folder in the repo and saying so.
2. Claude Code updates the content, re-audits, and asks to push — the live site updates automatically.
3. Start applying with the live link.
4. When ready: **"start Milestone 2"**. After each milestone it stops and reports; say **"next"** to continue.

Tips
- Start a fresh Claude Code session (or `/clear`) between milestones so it re-reads the docs with a clean context. Your progress lives in git and `docs/`, so nothing is lost.
- If something on the site is factually wrong, fix it in `content/content.json` (or tell Claude Code) — never in components.
- If Claude Code hits your plan's usage limit mid-milestone, just resume later with: "Continue the current milestone from where you left off — check git log and docs/briefs to see where we are."
