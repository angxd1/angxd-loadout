# GAPS — what's missing from your portfolio
Last audited: 2026-12-02 (re-audit after your answers)  ·  14 gaps (8 P1, 4 P2, 2 P3) + 6 deferred items

Thanks for the answers. Your bio, portrait, stage photo and the Dextera story, video and photos are all live. What's left is mostly **"is this right?"** Where the builder had to infer wording, it's quoted below so you can say "yes" or fix it. `npm run content:check` passes, and 15 unfilled fields are hidden on the site (no "TODO" text shows anywhere).

## P1 — Confirm this week (one-word answers are fine)

### Operator
1. **Headline:** The hero still says **"Backend & Cloud Developer · CS @ McMaster"** (role: "Backend & Cloud Developer"), but your bio and status now say full-stack. Should it become **"Full-Stack & Cloud Developer"**, stay as it is, or something else?
   - Why: The headline is the first thing a recruiter reads, and it should match the roles you're applying for.
   - Example: "Change to Full-Stack & Cloud Developer."
2. **Stage photo caption:** Where was the stage photo (`stage.jpg`, you in a black suit at a microphone) taken, and what were you doing? It has no caption right now.
   - Why: "Presenting at X" turns a nice photo into proof that you can present.
   - Example: "Presenting Dextera at the ConHacks 2026 closing ceremony."

### Mission 01 — Dextera
3. **Role:** Is this accurate? *"Worked across the full stack with a focus on frontend UI/UX — the patient portal, rehab games and clinician dashboard — and helped build the ESP32 sensor glove itself."* Did you work on **all three** (patient portal, games and clinician dashboard)?
   - Why: An interviewer will ask you to go deep on anything listed here.
   - Example: "Yes" or "Drop the patient portal, I mostly did the games and the dashboard."

### Mission 02 — MemoLens
4. **Role (taken from your commits):** Is this accurate? *"Built much of the backend and real-time layer: the WebSocket live-event feed, caregiver auth and invites, object tracking and the reminder engine, Celery workers, the Docker Compose stack, and the seed, deploy-check and end-to-end smoke-test tooling."*
   - Why: This is your strongest backend claim on the site, so it has to be exactly right.
   - Example: "Yes" or "Athrav did the Celery workers; the rest is mine."
5. **Debrief (drafted for you, please edit or approve):** *"MemoLens taught me that real-time is a promise, not a feature. A caregiver watching a live feed notices a two-second lag instantly, so every hop (camera, detection, database, socket) has to earn its place. It also taught me to write the smoke test before the demo, not after the demo breaks."*
   - Why: It's in your voice on the site, so it should sound like you and be true.
   - Example: "Approve" or a rewrite.

### Mission 03 — Doceo
6. **Role, team size and event:** Is this role accurate? *"Built Exam Cram mode end to end (a FastAPI service and Next.js page that turn uploaded course material into focused study plans and practice prompts) and the voice feature that lets learners talk to the tutor mid-lesson."* Also: how big was the team (the repo shows 3 contributors), and **which hackathon** was it? The site currently just says "Hackathon build".
   - Why: A named event and team size make it read as a real build, not a side note.
   - Example: "Role yes. 3-person team. <Hackathon name> <year>."

### Mission 04 — LevelDub
7. **Role, and the missing commits:** Is this accurate? *"Shaped the UI/UX across all three pages (home, loading and player) and owned the loading experience: a cinematic flight whose jet tracks the dub job's real progress."* The repo has **no commits from angxd1**, so a recruiter who checks won't see your work. Did you commit under a different account or email, or pair on Athrav's machine? Is there a Figma file, branch or PR you could link?
   - Why: A claim that the repo can't back up is a risk in an interview. Even one line of context ("designed in Figma, Athrav committed") fixes that.
   - Example: "Committed from my school laptop under a different email; Figma: <link>."

### Squads — AWS Student Builder Group
8. **Same chapter?** Is this accurate? *"Rose from First-Year Representative and Cloud Engineer (AWS Cloud Club, Nov 2025) to chapter President in six months (May 2026)."* Is AWS Student Builder Group the same chapter as AWS Cloud Club, renamed? If so, should the OpenClaw mission's event label (currently "AWS Cloud Club workshop") stay as is, since that was the name at the time, or change to AWS SBG?
   - Why: "Rose to President" only works if it's the same organization, and the two names on the site should line up.
   - Example: "Same chapter, renamed in 2026. Keep 'AWS Cloud Club' on OpenClaw."

## P2 — Strongly recommended

### Mission 05 — Data Health Console
9. **Make the Streamlit app public?** The repo README links a Streamlit app, but it redirects to a login page. If you set it to public in Streamlit Community Cloud, the site gets a live demo link.
   - Why: It's the only project a recruiter can try in 30 seconds without signing up or watching a video.
   - Example: "Made it public: https://<app>.streamlit.app" or "Keep it private."
10. **Screenshot:** Run it locally, upload any CSV and take a screenshot of the score and warnings view. It doesn't need to be deployed for this.
    - Why: Right now the card has no visual, and the score screen explains the project at a glance.
    - Example: `score.png`, a full-window screenshot.

### Mission 04 — LevelDub
11. **Debrief:** One honest lesson or story from building LevelDub. This is the only finished mission with no debrief.
    - Why: Debriefs are what interviewers open with, and this one would show design and UX judgement.
    - Example: "Users stared at a spinner for 90 seconds, so I made the wait the show: the jet's position is real progress. Lesson: a long wait is fine if it's honest."

### Links — GitHub profile
12. **Pin your team repos:** Dextera, MemoLens, Doceo and LevelDub all live on Athrav's GitHub. Pin the ones you've committed to (GitHub lets you pin repos you've contributed to) on github.com/angxd1, next to Data-Analyzer.
    - Why: Recruiters click your GitHub from the resume. Right now they'll see very little of your best work there.
    - Example: "Done, pinned Dextera, MemoLens, Doceo and Data-Analyzer."

## P3 — Nice to have
13. **Repo name:** The Data Health Console repo is called `Data-Analyzer`. Rename it to `data-health-console`, or keep it? GitHub redirects the old URL either way.
    - Why: The site and the repo use different names, which looks like two different projects.
    - Example: "Renamed" or "Keep."
14. **Team sizes for MemoLens and LevelDub:** How many people were on each? The site doesn't say.
    - Why: It frames your role. "4 of us; I owned the real-time layer" reads clearly.
    - Example: "MemoLens 4, LevelDub 3."

## Deferred — your plan, no action needed now
- **MemoLens:** demo link and a caregiver live-feed screenshot after you deploy it. Add a usage or latency number then if you have one.
- **Doceo:** demo link and a whiteboard screenshot after you finish and deploy it (about 80% done).
- **LevelDub:** demo link and a loading-flight screenshot after you deploy it.
- **Blueprint McMaster:** project details later, once you can share them.
- **AWS Cloud Practitioner:** update to passed (with date) after your January 2027 exam.
- **OpenClaw:** no photo, and the card is designed to work without one.

## Photos & media to send
- [ ] `score.png` — Data Health Console score + warnings screen — Mission 05 card and detail page (P2)
- [ ] `memolens/screenshot.png` — live caregiver feed — Mission 02 (deferred, after deploy)
- [ ] `doceo/whiteboard.png` — a lesson mid-playback on the whiteboard — Mission 03 (deferred, after deploy)
- [ ] `leveldub/flight.png` — loading flight with the jet over the globe — Mission 04 (deferred, after deploy)

## Reply template (copy, fill, paste back)
```
1. Headline: keep / change to ________
2. Stage photo: ________ (event, what you were doing)
3. Dextera role: yes / fix: ________
4. MemoLens role: yes / fix: ________
5. MemoLens debrief: approve / rewrite: ________
6. Doceo role: yes / fix: ________ · team size: __ · hackathon: ________
7. LevelDub role: yes / fix: ________ · why no commits: ________ · link (Figma/PR): ________
8. AWS SBG = renamed AWS Cloud Club? yes / no · OpenClaw label: keep / change to AWS SBG
9. Data Health Console Streamlit: public at ________ / keep private
10. score.png: attached / skip
11. LevelDub debrief: ________
12. Pinned repos on GitHub: done / skip
13. Rename Data-Analyzer: yes / keep
14. Team sizes: MemoLens __ · LevelDub __
```
