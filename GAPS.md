# GAPS — what's missing from your portfolio
Last audited: 2026-12-02 (end of Milestone 4)  ·  10 gaps (1 P1, 6 P2, 3 P3) + 6 deferred items

All the screens are built now: Campaign and briefings, Squads, Loadout, Barracks, Comms, Intel, Options and Recruiter. The site hides every unfilled field, so "TODO" never appears. 16 fields in content.json are still unfilled. There are two new kinds of gap this round. Loadout now links each skill to the projects that use it, and 5 skills have no project behind them. Intel can also show when your resume was last updated.

**Already done:** bio, headline, portrait and stage photos, Dextera team and glove photos, roles for every mission, Doceo team size, OpenClaw naming, the Dextera, MemoLens, Doceo, Data Health Console and OpenClaw debriefs, and links to code for every mission.

## P1 — Fill this week

### Loadout — skills with no project behind them
1. **Where did you use JavaScript, Java, C, REST APIs and Git?** On /loadout, a recruiter can select a skill and see the projects that use it. These five show no projects. For each one, pick an answer: (a) a mission whose stack should list it, (b) a course or other project where you used it, or (c) drop it from the loadout.
   - Why: An unbacked skill on a page built around evidence looks padded. Java matters most here, since many backend co-op postings ask for it.
   - Example: "JavaScript: add to LevelDub stack · Java: <course> assignments, keep · C: drop · REST APIs: add to Dextera and MemoLens · Git: keep, every project."

## P2 — Strongly recommended

### Operator — resume
2. **When did you last update the resume PDF?** Give the month and year. Intel will show it as "UPDATED".
   - Why: It shows a recruiter that the PDF is current and not left over from last year.
   - Example: "November 2026."

### Mission 05 — Data Health Console
3. **Make the Streamlit app public?** The repo README links to a Streamlit app, but the link goes to a login page. If you make it public in Streamlit Community Cloud, the site gets a live demo link. *(Previously open.)*
   - Why: This is the only project a recruiter could try in 30 seconds without signing up or watching a video.
   - Example: "Public: https://<app>.streamlit.app" or "Keep private."
4. **Screenshot of the score and warnings view.** Run the app locally, upload any CSV and take a screenshot. *(Previously open.)*
   - Why: The card has no image, and the score screen explains the project at a glance.
   - Example: `score.png`, a full-window screenshot.

### Mission 04 — LevelDub
5. **Debrief:** one honest lesson or story from building LevelDub. It's the only mission still without a debrief. *(Previously open.)*
   - Why: Interviewers often start from debriefs, and this one would show your UX judgement.
   - Example: "The dub took ~90s, so I made the wait the show: the jet's position is the real progress. Lesson: a long wait is fine if it's honest."

### Links — GitHub profile
6. **Pin your team repos on github.com/angxd1.** Dextera, MemoLens, Doceo and LevelDub all live on Athrav's account. GitHub lets you pin repos you've contributed to. *(Previously open.)*
   - Why: Recruiters click through to your GitHub from your resume, and right now most of your best work isn't there.
   - Example: "Done: pinned Dextera, MemoLens, Doceo and Data-Analyzer."

### Mission 05 — Data Health Console (outcome)
7. **Outcome:** is there one true, checkable result to show? For example, the number of Pytest tests passing in CI, the number of checks the scorer runs, or the size of the largest CSV you tested. Leave it blank if nothing fits.
   - Why: Every mission without an outcome shows a blank "result" slot, and a concrete number reads stronger.
   - Example: "42 tests green in CI" or "skip."

## P3 — Nice to have

8. **Rename the `Data-Analyzer` repo to `data-health-console`?** GitHub redirects the old URL either way. *(Previously open.)*
   - Why: The site and the repo use different names, so they look like two different projects.
   - Example: "Renamed" or "Keep."
9. **Team sizes for MemoLens and LevelDub.** *(Previously open.)*
   - Why: Team size gives your role context ("4 of us; I owned the real-time layer").
   - Example: "MemoLens 4, LevelDub 3."
10. **Outcome for LevelDub:** was it built at a hackathon or for a course? Did it place, get demoed anywhere, or have users? Answer "none" if not. Don't stretch it.
    - Why: It's marked COMPLETE but has no result line.
    - Example: "Built at <event>, demoed to judges, no placement" or "none."

## Deferred — your plan, no action needed now
- **MemoLens:** a demo link, a screenshot of the caregiver live feed and an outcome once it's deployed.
- **Doceo:** a demo link, a whiteboard screenshot and an outcome once you finish and deploy it.
- **LevelDub:** a demo link and a screenshot of the loading flight once it's deployed.
- **OpenClaw:** a workshop photo and a demo link (slides or a recording) if you have them. The card is designed to work without either.
- **Blueprint McMaster:** project details later, once you're able to share them. The two bullets are thin until then.
- **AWS Cloud Practitioner:** change the status to passed, with the date, after the January 2027 exam.

## Photos & media to send
- [x] `operator/portrait.jpg`, `operator/stage.jpg`: done
- [x] `missions/dextera/team.jpg`, `missions/dextera/glove.jpg`: done
- [ ] `missions/data-health-console/score.png`: score and warnings screen, used on the Mission 05 card and briefing (P2)
- [ ] `missions/leveldub/flight.png`: loading flight with the jet over the globe, used on Mission 04 (deferred)
- [ ] `missions/memolens/screenshot.png`: live caregiver feed, used on Mission 02 (deferred)
- [ ] `missions/doceo/whiteboard.png`: a lesson mid-playback, used on Mission 03 (deferred)
- [ ] `missions/openclaw/workshop.jpg`: the workshop room, used on Mission 06 (optional)

## Reply template (copy, fill, paste back)
```
1. Skills evidence:
   JavaScript: add to ________ / used in ________ / drop
   Java:       add to ________ / used in ________ / drop
   C:          add to ________ / used in ________ / drop
   REST APIs:  add to ________ / used in ________ / drop
   Git:        add to ________ / used in ________ / drop
2. Resume last updated: ________ (month year)
3. Data Health Console Streamlit: public at ________ / keep private
4. score.png: attached / skip
5. LevelDub debrief: ________
6. Pinned repos on GitHub: done / skip
7. Data Health Console outcome: ________ / skip
8. Rename Data-Analyzer: yes / keep
9. Team sizes: MemoLens __ · LevelDub __
10. LevelDub outcome: ________ / none
```
