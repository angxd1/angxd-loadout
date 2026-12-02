# GAPS — what's missing from your portfolio
Last audited: 2026-12-02 (end of Milestone 1)  ·  34 gaps (11 P1, 13 P2, 10 P3)

Answers can be rough notes. The builder will write them up in your voice. Nothing below gets invented: if you skip a question, that field stays hidden on the site.

## P1 — Fill this week

### Operator (bio / photo)
1. **Bio:** Give 3–5 rough facts you'd want a recruiter to read: what you love building, what drives you, and anything outside code besides barbering. It will be written in your voice around the barber-to-builder story (30+ recurring clients, 2023–2025). The About section has no bio right now, only a placeholder badge.
   - Why: The bio is the only place a recruiter gets your story and motivation. Without it, the About section is a name card with numbers.
   - Example: "Love backend work where data moves in real time. Got into cloud through AWS SBG. Ran my barbering business to pay for school. Outside code: gym, soccer."
2. **Portrait photo:** Send a clear photo of you, shoulders up, in decent light. It's used in the About (BARRACKS) section and in recruiter mode.
   - Why: A real face makes the profile memorable and trustworthy. Right now there's an "AS" monogram placeholder.
   - Example: `portrait.jpg`, phone photo is fine, plain background, at least 800px wide.

### Mission 01 — Dextera (flagship)
3. **Your part:** What did *you* personally own on Dextera? For example the WebSocket server, the serial bridge and calibration, the Express/Postgres API, or the mini-games. The repo is on Athrav's GitHub, so the site has to say clearly what was yours.
   - Why: Recruiters screen team projects for individual contribution. "4-person team" with no owner reads as "was present".
   - Example: "I built the serial bridge and the WebSocket server; co-wrote the Postgres schema."
4. **Lesson / story (debrief):** What's one honest lesson or story from the build? For example, getting moved out of your study room mid-hackathon and still placing 2nd of 60.
   - Why: A short story is what interviewers remember, and it gives them an easy opening question.
   - Example: "Lost our room at 2am, rebuilt the setup in a hallway; learned to keep the hardware demo path minimal and portable."
5. **Live demo or video:** Is there a demo video, Devpost video, recording or deployed link?
   - Why: A 60-second video of the glove driving the dashboard is the strongest proof on the whole site.
   - Example: `https://youtu.be/...` or "Devpost video only" or "none".
6. **Dextera photos:** Send a photo of the glove hardware, a screenshot of the clinician dashboard, and a team or ConHacks podium photo if you have one.
   - Why: The flagship card has no visuals. Hardware photos stand out among a pile of web-app-only portfolios.
   - Example: `glove.jpg`, `dashboard.png`, `team.jpg`.

### Mission 04 — MemoLens (currently a name and stack row only)
7. **What it does, and what you built:** In one sentence, what does MemoLens do? What did you build in it, and was it solo or a team?
   - Why: It's your most backend-heavy stack (FastAPI, WebSockets, Redis, Postgres, Docker) and it's invisible right now. It's exactly what a backend/cloud recruiter is looking for.
   - Example: "MemoLens lets users ___. Solo. I built the FastAPI service, the WebSocket push layer and the Docker Compose setup."
8. **Architecture:** How do FastAPI, WebSockets, Redis, PostgreSQL and Docker fit together? Rough arrows are fine.
   - Why: This fills the data-flow diagram that every other mission card has, and it shows systems thinking.
   - Example: "Client → FastAPI (REST) → Postgres; Redis pub/sub → WebSocket server → client; all in Docker Compose."
9. **Repo / demo links:** Is there a public repo, and is there a demo link or video?
   - Why: Without a link, a recruiter can't verify the project, and it stays in the small "additional ops" row.
   - Example: `https://github.com/angxd1/memolens`, demo: none.

### Mission 02 — Doceo
10. **Repo link:** Is Doceo public? Is it on your GitHub or a teammate's?
    - Why: Doceo has no links at all. A project with no code link gets skimmed past.
    - Example: `https://github.com/angxd1/doceo` (mine) or `github.com/<teammate>/doceo` (teammate's).

### Mission 03 — Data Health Console
11. **Repo and demo links:** What's the repo link? Is it deployed (Streamlit Community Cloud?) so someone can upload a CSV and see a score?
    - Why: Data Health Console is the easiest project for a recruiter to try in 30 seconds, but it has no links at all.
    - Example: repo `https://github.com/angxd1/data-health-console`, demo `https://<app>.streamlit.app`.

## P2 — Strongly recommended

### Operator
12. **Status line:** Is "Open to Summer 2027 co-op — backend, cloud, AI/ML, data" right? Should it add locations or a remote preference? Also, is it 4 months or are 8 months possible?
    - Why: Recruiters filter on location and term length first. Saying this up front saves a screening email.
    - Example: "Yes. Toronto/GTA, Waterloo or remote; open to relocating; 4 or 8 months."

### Mission 02 — Doceo
13. **Demo link or video:** Is there a deployed link or a screen recording of a lesson playing?
    - Why: The animated whiteboard with synced narration is very visual, and it's hard to appreciate from text.
    - Example: `https://doceo.vercel.app` or a Loom/YouTube link.
14. **Context / outcome:** Was it built for a hackathon, a course, or on your own? Solo or team? Did anyone use it, or did it win anything?
    - Why: The outcome field is empty. Without context, a recruiter can't judge the scope or your role.
    - Example: "Built at ___ hackathon, team of 3, I did the FastAPI + SSE backend; ~20 classmates tried it."
15. **Lesson:** What's one line on what you learned?
    - Why: The debrief field is empty, and it gives interviewers something to ask about.
    - Example: "Keeping narration and whiteboard in sync taught me to treat the LLM output as a typed event stream."

### Mission 03 — Data Health Console
16. **Context / outcome:** Why did you build it? Solo or team? Any users, results, or a dataset you tested it on?
    - Why: The outcome field is empty. A concrete use ("caught 12% duplicate rows in X") turns a tool into a result.
    - Example: "Solo, built after a stats course dataset broke my model; tested on 15 Kaggle datasets."
17. **Lesson:** What's one line on what you learned?
    - Why: The debrief field is empty.
    - Example: "Designing the penalty weights taught me that a single score needs a breakdown or nobody trusts it."

### Mission 04 — MemoLens
18. **Numbers:** Do you have any real numbers, like latency, users, concurrent connections or messages per second? "None measured" is a fine answer.
    - Why: Real metrics on a backend project are the strongest signal for backend roles. Nothing will be made up.
    - Example: "Load-tested 200 concurrent WebSocket clients, p95 ~80ms" or "none measured".

### Mission 05 — OpenClaw on AWS
19. **Attendance:** Roughly how many students came to the workshop?
    - Why: The outcome field is empty, and a number turns "ran a workshop" into evidence of leadership.
    - Example: "~40 attended, ~25 got an agent running on EC2."
20. **Repo or workshop materials:** Is there a link to the repo, slides or workshop guide?
    - Why: OpenClaw has no links. Public teaching material shows you can explain cloud deployment clearly.
    - Example: `https://github.com/angxd1/openclaw-workshop` or a Google Slides link.

### Squads (experience)
21. **Blueprint McMaster:** What can you share about what you've built so far, with no confidential details? For example the stack, a feature you shipped, or the kind of service.
    - Why: The current bullets describe the team, not your work. One technical bullet makes this your most current backend role.
    - Example: "Building REST endpoints in Node/Express + Postgres for the volunteer-scheduling module."
22. **CloudSynApps:** Did you build or prototype anything technical beyond the RFP research and the Azure briefing? For example scripts, a dashboard, or an Azure AI demo.
    - Why: The role is titled "Software Engineer Intern", but every bullet is research or a presentation. A technical bullet backs up the title.
    - Example: "Wrote a Python script to scrape and tag RFPs" or "no, research only".
23. **AWS Cloud Club (Nov 2025 – May 2026):** This appeared on your old site. What was your role? Should it be a separate entry, or folded into AWS SBG? The dates overlap in May 2026.
    - Why: It shows your leadership growing over time (member to president), and recruiters like that.
    - Example: "VP Technical; fold into AWS SBG as 'previously VP Technical, AWS Cloud Club'."

### Media
24. **Project screenshots:** Send one screenshot each of Doceo (a whiteboard lesson mid-play), Data Health Console (the score/report view) and MemoLens (main UI or a terminal/architecture shot).
    - Why: Every mission card currently shows only a diagram. One real screenshot per project proves it runs.
    - Example: `doceo-whiteboard.png`, `dhc-score.png`, `memolens.png`.

## P3 — Nice to have

### Missions
25. **MemoLens lesson:** What's one line on what you learned?
    - Why: It completes the debrief field.
    - Example: "Learned when to use Redis pub/sub vs. polling Postgres."
26. **OpenClaw lesson:** What's one line on what you learned from teaching it?
    - Why: It completes the debrief field and shows you can reflect as a leader.
    - Example: "Half the room got stuck on SSH keys; next time I'd pre-provision instances."
27. **OpenClaw photo:** Do you have a photo from the workshop, such as you presenting or the room?
    - Why: It's visual proof of leadership, and it fills the empty media slot.
    - Example: `workshop.jpg`.

### Wording sign-off (flagged by art director)
28. **Service record label:** The stat reads "1 / Hackathon podiums". Should it switch to the singular, "Hackathon podium"?
    - Why: "1 podiums" reads like a typo to a careful reader.
    - Example: "Yes, singular" or "keep plural".
29. **Skills group label:** The soft-skills group is called "Perks" (game styling). Should it be renamed to "Strengths"?
    - Why: "Perks" can read as employee perks to a recruiter skimming recruiter mode.
    - Example: "Rename to Strengths" or "keep Perks".

### Certifications
30. **AWS Cloud Practitioner:** What's your target exam date? Tell us when you pass, too.
    - Why: "In progress" with a date looks planned. Without one it can look stalled.
    - Example: "Booked for Jan 2027."

### Other projects
31. **LevelDub** (re-voices YouTube/mp4 videos at a learner's level, with voice Q&A): Should it be on the site? Is it finished? Is there a link, and what did you own?
    - Why: A sixth project with an AI/media angle could fill out the AI/ML side of your status line.
    - Example: "Yes, finished, github.com/angxd1/leveldub, I built the transcription + TTS pipeline."
32. **Anything else:** Is there any other project worth adding?
    - Why: To make sure your strongest work is on the site.
    - Example: "No" or "<name>, one line, link".

### Links & housekeeping
33. **Archive old repo:** The site now deploys from `github.com/angxd1/angxd-loadout`. Do you want to archive the old `github.com/angxd1/angad-portfolio` repo, so recruiters browsing your GitHub don't find a stale portfolio?
    - Why: Two portfolio repos on your profile looks messy, and the old one may show outdated info.
    - Example: "Yes, archive it" or "keep it public".
34. **Resume:** The site serves a web copy of your resume (`/Angad_Singh_Resume.pdf`) without your phone number. Is it current? Send a new PDF whenever your resume changes.
    - Why: If the resume and the site disagree, recruiters lose trust.
    - Example: "Current" or attach a new PDF.

## Photos & media to send
`public/media/` doesn't exist yet. Send the files and the builder will place them.
- [ ] `operator/portrait.jpg`: you, shoulders up, good light. Appears in About (BARRACKS) and the recruiter mode header. **P1**
- [ ] `missions/dextera/glove.jpg`: the smart-glove hardware (ESP32 + flex sensors). Appears on the Dextera mission card and in the debrief. **P1**
- [ ] `missions/dextera/dashboard.png`: the clinician dashboard with live finger data. Appears on the Dextera mission card. **P1**
- [ ] `missions/dextera/team.jpg`: the team or the ConHacks 2026 podium. Appears in the Dextera debrief. **P1**
- [ ] `missions/doceo/whiteboard.png`: a whiteboard lesson mid-playback. Appears on the Doceo card. **P2**
- [ ] `missions/data-health-console/score.png`: the 0–100 score and report view. Appears on the Data Health Console card. **P2**
- [ ] `missions/memolens/screenshot.png`: the main UI, or a terminal/architecture shot. Appears on the MemoLens card. **P2**
- [ ] `missions/openclaw/workshop.jpg`: you presenting, or the workshop room. Appears on the OpenClaw card. **P3**
- [ ] Optional demo videos (links are fine, no files needed): Dextera, Doceo, Data Health Console.

## Reply template (copy, fill, paste back)
```
P1
1. Bio facts: ___
2. Portrait: [attached / coming by ___]
3. Dextera — my part: ___
4. Dextera — lesson/story: ___
5. Dextera — demo/video link: ___ (or none)
6. Dextera photos: glove [ ] dashboard [ ] team/podium [ ]
7. MemoLens — what it does: ___ / what I built: ___ / solo or team: ___
8. MemoLens — architecture: ___
9. MemoLens — repo: ___ / demo: ___
10. Doceo — repo: ___ (mine / teammate's)
11. Data Health Console — repo: ___ / demo: ___

P2
12. Status line: [keep as is / change to ___]; locations/remote: ___; term length: ___
13. Doceo — demo/video: ___
14. Doceo — context (hackathon/course/own), solo/team, users/awards: ___
15. Doceo — lesson: ___
16. Data Health Console — why built, solo/team, results: ___
17. Data Health Console — lesson: ___
18. MemoLens — numbers: ___ (or none measured)
19. OpenClaw — attendance: ___
20. OpenClaw — repo/materials link: ___
21. Blueprint — what I've built: ___
22. CloudSynApps — anything technical: ___ (or research only)
23. AWS Cloud Club — role: ___; [separate entry / fold into AWS SBG]
24. Screenshots: Doceo [ ] Data Health Console [ ] MemoLens [ ]

P3
25. MemoLens — lesson: ___
26. OpenClaw — lesson: ___
27. OpenClaw photo: [attached / none]
28. "Hackathon podiums" → [singular / keep]
29. "Perks" → [Strengths / keep / other: ___]
30. AWS CCP target date: ___
31. LevelDub — [add / skip]; finished? ___; link: ___; my part: ___
32. Other projects: ___
33. Archive angxd1/angad-portfolio: [yes / no]
34. Resume: [current / new PDF attached]
```
