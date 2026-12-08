# Project-based careers: design

## Why

Adult work feels empty: one "Work on a project" button nudges a hidden performance number, and promotion happens on its own. The owner wants work to feel like progress toward a goal, with people at work who matter.

## What the player gets

- **A current project** at every job, called whatever that career calls it: a project, a dish, a case, a lesson plan, a heist job. Each has an emoji, a generated name, 2 to 5 named milestones, a deadline of 1 to 3 years and sometimes a bonus objective.
- **Work actions** that move the project forward: a general "Work on the …" action and one career-specific action (for example "Taste-test with the team" or "Prepare a witness").
- **A team**: a boss and 4 to 6 coworkers, real people with their own pages. Work interactions: help them, collaborate on the project, get coffee, take credit, and for the boss, give an update or pitch an idea.
- **Points**: finishing a project earns points (its base value, raised by how much the boss and the team like you, plus any bonus objective). Points fill a bar toward the next rank. Reaching it promotes the player at the next age up, with the raise. Each finished project also pays a one-time bonus.
- **Stakes**: at the deadline an unfinished project gives partial points and lowers the boss's opinion. Two misses in a row with the boss below 40% bring a warning; another miss after that can get the player fired. A coworker who likes the player a lot may cover for them.
- **A living office**: each year a coworker may be promoted, leave (and be replaced) or turn into a rival.

## Goals

- Work progress is visible: name, milestones, deadline, points bar, boss and team percentages.
- Same structure for all 13 careers, with each career's own words, emoji, milestones and special action.
- Adding content is data only: one entry per career in `src/data/workProjects.ts` with name templates, word pools, emoji, milestone sets and a special action. A new template, word or career needs no code changes.

## Non-goals

- No minigames or timers. Work is still a few taps a year.
- No job applications or interviews (starting a job stays one tap).
- No changes to part-time teen jobs or the business owner path.

## Anti-goals

- Pages that get long: the team list sits behind a button on its own page.
- Hand-written projects only: projects are generated from pools so they vary.

## Approaches considered

1. **Generated projects from per-career pools (chosen).** Templates such as `{style} {dish} for {occasion}` filled from word pools, plus milestone sets. Varied, cheap to extend.
2. Hand-written project lists per career. Richer text, but repeats quickly and every addition is a full entry.
3. Abstract "tasks" with no names. Least work, but it is what feels empty today.

## Rules (decided)

- Project size: milestones = 2 + random 0–1 + level ÷ 2 (at most 5); each milestone takes 2–3 work units. Deadline in age-ups: units ÷ 5 rounded up, sometimes one more, from 1 to 3.
- Work units: "Work on …" gives 1 (2 for Ambitious players or discipline above 65), the special action gives 1, collaborating with a coworker gives 1. Each is limited to 3 effects a year, as usual.
- Base points: 25–40, times 1 + 0.35 × level. Earned points = base × (0.8 + boss% ÷ 250 + team% ÷ 250), plus half the base when the bonus objective is met.
- Points needed for the next rank: 100 + 50 × level. Extra points carry over.
- Project bonus pay: salary × earned points ÷ 1500, recorded with `transfer` as "Project bonus".
- Bonus objectives: collaborate with 2 different coworkers; finish with a year or more to spare (only offered when the deadline is 2+ years); keep the boss at 70% or more when finishing.
- Missing a deadline: partial points (half the base × share of work done), boss −12, a new project starts.
- Warning and firing: after a miss, if misses in a row ≥ 2 and the boss is below 40%: first a warning; when already warned, 60% chance of being fired unless a coworker at 75%+ covers (50%). Finishing a project clears misses and the warning.
- Story `performance` effects now add or remove promotion points (never below 0).
- Leaving a job (resign, retire, fired): coworkers at 70%+ become friends, the rest leave the player's life.
- Underworld works the same way with "jobs".

## Saving

Save version 5. Old saves with a job get the new job fields (points from old performance: performance − 40, at least 0), a team and a starting project. Older lone colleagues stay as they are.

## Left to the builder

- Exact wording and pools for each career.
- Coworker yearly event odds.
- Layout details of the project card, within the phone layout and existing styles.
