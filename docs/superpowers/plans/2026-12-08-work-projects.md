# Project-based careers: plan

Spec: docs/superpowers/specs/2026-12-08-work-projects-design.md

Global constraints: CLAUDE.md rules (erasable TypeScript, `.ts` imports, ES2022 lib, `transfer` for money, `newcomer` for people, result card after every action, phone-only layout, emoji for content and lucide icons for controls). Run `npm test` per task; `npm run build` and `npm run test:browser` before the end.

## Interfaces

- `src/data/workProjects.ts` exports `ProjectKit`, `projectKits` (one per track) and `findKit(track)`.
- `src/sim/work.ts` exports `newProject(l)`, `startJob(l, track)`, `leaveJob(l, reason)`, `workOn(l, units)`, `finishProject(l)`, `pointsNeeded(level)`, `projectPoints(l)`, `boss(l)`, `team(l)`, `teamMood(l)`, `workYear(l)`.
- `Job` gains `company`, `points`, `project`, `misses`, `warned`, `finished`; `performance` goes.

### Task 1: Project data and generator

- Write `tests/work.test.ts` first: every track has a kit; generated names have no leftover `{slot}`; milestone count 2–5 and scales with level; deadline 1–3; base points grow with level; every kit's templates only use slots defined in its words or the shared words.
- Add `src/data/workProjects.ts` with 13 kits (noun, emoji pool, name templates, word pools, company templates, milestone sets of at least 5 steps, special action) and shared words.
- Add `newProject(l)` in `src/sim/work.ts`.
- Expected: new tests pass, `npm test` green.

### Task 2: Job shape and save version 5

- Test first: a version 4 save with a job upgrades to version 5 with a project, a boss and coworkers, and points from performance; `validSave` accepts it and rejects a job without a project.
- Update `Job` and `Project` types, `starter()` version, `migrate.ts` step 4→5, `validation.ts`, story `performance` effect → points, README Saving.
- Expected: `npm test` green.

### Task 3: Work rules

- Test first: work units advance milestones; finishing awards points scaled by boss and team, pays a bonus through the ledger, starts a new project; bonus objectives; promotion at age up when points reach the bar with carry-over; missed deadline gives partial points and lowers the boss; warning then firing; cover by a close coworker; story performance effect changes points.
- Implement in `src/sim/work.ts`; `careerYear` calls `workYear` instead of automatic promotion.
- Expected: `npm test` green.

### Task 4: Team and work interactions

- Test first: starting a job creates a boss and 4–6 coworkers in the `work` group; coworker interactions (help, collaborate, coffee, take credit) and boss interactions (update, pitch) do what the spec says; collaborate counts toward the team bonus; leaving a job turns close coworkers into friends and removes the rest; yearly office events keep the team at 4–6 coworkers.
- Add role `Boss`, avatar, relationship group, interactions in `relationships.ts`.
- Expected: `npm test` green.

### Task 5: Career page and actions

- Career actions: "Work on the <noun>" and the kit's special action (with emoji), resign, retire; result text names the milestone reached or the project finished.
- Career page when employed: metrics (title, company, salary), points bar, boss and team percentages, current project card (emoji, name, milestones, deadline, bonus), work actions, "Your team" button to the `work` group page.
- Browser test: start a job, work, open the team page, open the boss and interact.
- Expected: `npm run build` and `npm run test:browser` green.

### Task 6: Docs

- README Play, Adding content (project kits), Architecture, Saving (version 5), Development log; CLAUDE.md where things live.
- Expected: all three checks green.

## Review focus

- Old saves with odd jobs (level at the top rank, missing colleagues) upgrade cleanly.
- A player with no coworkers left (all gone) still works; boss missing never crashes.
- Promotion at the top rank does nothing silly; points keep accruing.
- Interactions on people who are no longer at work (left the job) do not offer work interactions.
