# People Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every person gets the player's sheet, a hidden generated agenda that steers a simulated life, and many more interactions (discovery, help, squabbles and fights), plus person moments, date and hookup popups, and achievements in place of the player's life goal.

**Architecture:** Approach B from the spec: a compact life sheet on `Person`, advanced once a year by a people step (`src/sim/peopleYear.ts`) that follows the person's agenda (`src/sim/agenda.ts`, content in `src/data/agendas/`). Interactions read and change the sheet. Person moments, fights, charges and dating are small modules around it. One save upgrade (version 12) grows task by task.

**Tech Stack:** React 19, erasable TypeScript (Node strips types for tests), Vite, Node test runner, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-10-people-engine-design.md`

## Global Constraints

- Branch `people-engine` (cut from `choices-and-causes`). Commit at the end of each task. Don't push or merge.
- Static site, local storage only. Phone-only layout. Square corners except popups and true circles.
- `src/data` holds content, `src/sim` rules; no React in either. UI changes state only through `update()`.
- Erasable TypeScript only; ES2022 lib (no `toReversed`, `findLast`); import local files with their extension; `noUnusedLocals`/`noUnusedParameters`.
- "No discipline, karma or stress number for anyone, anywhere." Hidden stats show through `statWord()`.
- Stories follow the choice rules (`tests/choices.test.ts`): no dominated choices, gifts at most 15%, kindness best in at most half, pin `mood`/`intensity` when effects move a label. Keep events.json's format (1-space indent, real Unicode).
- Every action and interaction sets `emoji`; every new group/heading gets a `labelEmoji` entry (`tests/emoji.test.ts`). Every action ends with a result card.
- Adult limited actions and interactions cost 1 energy each.
- Create people with `newcomer()` or `kin()`. Show stories through `tell()`. Record player money with `transfer()`.
- Text uses a person's name (`{first}`/`{name}`) or pronouns from `pronouns(p)` (Task 1): Female she/her, Male he/his, anything else they/their. Original wording only.
- "No achievement for hurting or killing anyone."
- Save version 12. The upgrade step converts old data (CLAUDE.md save rules); README "Saving" names version 12.
- Before calling a task done: `npm test`. Before calling the plan done: `npm test` (3 times), `npm run build`, `npm run test:browser`.

## Review Focus

1. **A dream the person can't qualify for** (a medicine aim with smarts 40, a pilot aim without a license, a police aim with a record). They must fall back to a related or reachable job, or give up and redraw, never sit "looking for work" for decades or show a job they don't qualify for. Test in Task 3.
2. **A queued person moment whose person dies, is cut off or leaves before it's shown.** The moment is skipped, the next one (or nothing) comes up, and age-up isn't blocked. Test in Task 8.
3. **A candidate popup left open across a reload or an age-up.** The candidate survives a reload (it's in the save) and is cleared at the next age-up; no orphan partner appears. Test in Task 9.
4. **Old saves with people outside the six old occupations** ('Student', 'Retired', 'Exploring careers', a boss or coworker, a dead relative, a teacher) and with `trial: true` and `goal.best: 3`. Each upgrades to a consistent sheet, a charge and the earned achievements. Tests in Tasks 1, 7 and 10.
5. **Fights at the edges:** player age exactly 8, 14 and 16; target age 13 versus 14; target 75 versus 76; the target is the player's partner who is also a coworker. Each rule applies exactly at its edge. Test in Task 7.

---

### Task 1: The life sheet

**Files:**
- Create: `src/sim/sheet.ts`, `tests/sheet.test.ts`
- Modify: `src/sim/types.ts` (Person, Save version), `src/sim/people.ts` (`person()`), `src/sim/life.ts` (`starter()` version, `continueLife` health read), `src/sim/year.ts` (`familyYear` health reads), `src/sim/migrate.ts`, `src/sim/validation.ts`, `src/ui/pages/SubPages.tsx` (health read), every test that reads or sets `Person.health` or pins version 11
- Test: `tests/sheet.test.ts`

**Interfaces:**
- Produces, in `src/sim/types.ts`:
  ```ts
  export type PersonStatus = 'child' | 'student' | 'working' | 'looking' | 'homemaker' | 'retired'
  export type LoveStatus = 'single' | 'dating' | 'married' | 'divorced' | 'widowed'
  export interface TimelineEntry {age: number; emoji: string; text: string; milestone?: boolean}
  export interface Agenda {aim: string; motive: string; deadline?: number; second?: string; place?: string; progress: number; drive: number; since: number}
  // deadline is an age; place is a country name for place aims; drive is commitment, 0–100
  // Person: `health` removed; added:
  stats: Stats
  skills: Partial<Record<Skill, number>>
  degree: string          // '' or a school stage from schools in careers.ts, like Life.degree
  studying: string        // the stage they are enrolled in now, '' if none
  career: {track: string; level: number} | null
  status: PersonStatus
  wealth: number          // 0 broke … 5 rich
  love: {status: LoveStatus; partner?: string}
  children: string[]      // names; real people only when they enter the player's life
  agenda: Agenda | null   // null under 14
  interests: string[]     // aim ids hinted before 14
  known: number           // clues found, 0–3
  confirmed: boolean
  timeline: TimelineEntry[]
  news: number            // calendar year of their latest good news, 0 if none
  ```
  `Save.version: 12`.
- Produces, in `src/sim/sheet.ts`:
  - `newSheet(role: Role, age: number, gender: string): Omit<Person, 'id' | 'name' | 'naming' | 'familyName' | 'role' | 'gender' | 'age' | 'bond' | 'trait' | 'alive' | 'contact' | 'occupation'>` (stats spread like `createLife`, school and career consistent with age; agenda left null here: Task 2 fills it)
  - `occupationOf(p: Person): string` (rank title from the track's `ranks[level]`, else 'Student', 'Looking for work', 'Homemaker', 'Retired', or 'Child' under 5)
  - `wealthWord(level: number): string`: 0 'Broke', 1 'Struggling', 2 'Getting by', 3 'Comfortable', 4 'Well off', 5 'Rich'
  - `pronouns(p: Pick<Person, 'gender'>): {they: string; them: string; their: string}`
  - `addTimeline(p: Person, entry: TimelineEntry): void` (keeps the latest 15 plus every milestone)
- Produces, in `src/sim/migrate.ts`: a `11:` step to version 12 calling `upgradeLifeToV12(life)`, which later tasks extend.

- [ ] **Step 1: Write the failing tests** in `tests/sheet.test.ts`:
  - `'new people get a full sheet consistent with their age'`: for ages 0, 10, 20, 35, 70 via `newcomer(l, 'Friend', age)`: all seven stats in 0–100; `status` is 'child' under 18 except students; at 70, `status === 'retired'`; at 35, `career` is a real track (`tracks.some(t => t.name === p.career!.track)`) or status 'looking'/'homemaker'; `occupation === occupationOf(p)`; `timeline` is an array; `known === 0`, `confirmed === false`.
  - `'wealth and pronouns read as words'`: `wealthWord(0) === 'Broke'`, `wealthWord(5) === 'Rich'`; `pronouns({gender: 'Female'}).their === 'her'`, Male 'his', Nonbinary 'their'.
  - `'the timeline keeps the latest fifteen and every milestone'`: add 1 milestone then 20 plain entries; length 16 and the milestone is still present.
  - `'a version 11 person upgrades to a sheet'`: build a v11 save (delete the new fields, set `health: 77`, occupations 'Teacher', 'Baker', 'Student', 'Retired', 'Exploring careers', and a dead relative): after `migrate`, version 12, `stats.health === 77`, Teacher → career track 'Education', Baker → 'Pastry', Mechanic → 'Auto repair', Nurse → 'Nursing', Designer → 'Graphic design', Shopkeeper → 'Business'; 'Student' → status 'student'; 'Retired' → 'retired'; 'Exploring careers' → status 'looking'; Boss/Colleague in the `work` group → career track = the player's job track; `validSave(up)` is true.
- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/sheet.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** the types, `src/sim/sheet.ts`, `person()` calling `newSheet` and setting `occupation = occupationOf(p)`, `stats.health` in place of `health` everywhere (`grep -rn "\.health\b" src tests` for Person reads), version 12 in `Save` and `starter()`, the upgrade step, and `isPerson` in `validation.ts` (stats via `isStat`, `wealth` 0–5, `status`/`love.status` from their lists, arrays for `children`, `interests`, `timeline`). Move every test that pins version 11 to 12, as the version 11 bump did.
- [ ] **Step 4: Run** `node --experimental-strip-types --test tests/sheet.test.ts`, then `npm test`. Expected: PASS, suite green.
- [ ] **Step 5: Commit** "Give every person the player's sheet".

### Task 2: Agendas from parts

**Files:**
- Create: `src/data/agendas/types.ts`, `src/data/agendas/careers.ts`, `src/data/agendas/life.ts`, `src/data/agendas/motives.ts`, `src/data/agendas/index.ts`, `src/sim/agenda.ts`, `tests/agendas.test.ts`
- Modify: `src/sim/sheet.ts` (`newSheet` draws an agenda from 14, interests before), `src/sim/migrate.ts` (`upgradeLifeToV12` draws agendas for people 14+)

**Interfaces:**
- Consumes: Task 1's `Person`, `Agenda`, `pronouns`.
- Produces, in `src/data/agendas/types.ts`:
  ```ts
  export type AimFamily = 'career' | 'craft' | 'money' | 'family' | 'fame' | 'place' | 'cause' | 'learning' | 'lifestyle'
  export type HelpId = 'encourage' | 'discourage' | 'tuition' | 'lend' | 'give' | 'introduce-boss' | 'introduce' | 'hire' | 'coach' | 'promote' | 'matchmake' | 'sabotage'
  export interface Steer {tracks?: string[]; degree?: string; skills?: Skill[]; risk?: number; marryBy?: number; children?: number; abroad?: boolean; spend?: number}
  export interface Aim {
    id: string; family: AimFamily; emoji: string
    confirmed: string            // "Dreams of the stage"
    clues: string[]              // at least 3; slots {first}, {they}, {them}, {their}, {motive}
    stages: [string, string, string]
    stage: (p: Person, l: Life) => number   // 0–3, reads the whole Life (real people)
    steer: Steer
    help: HelpId[]
    weight: (p: Person) => number
  }
  export interface Motive {id: string; text: string; traits?: string[]; proudOf?: boolean}
  ```
  `index.ts` exports `aims: Aim[]` (44 career aims from `careers.ts` + at least 20 from `life.ts`), `motives: Motive[]` (at least 25), `findAim(id)`, `findMotive(id)`.
- Produces, in `src/sim/agenda.ts`:
  - `drawAgenda(p: Person, l: Life): Agenda` (weighted by trait, smarts, parents' careers via `l.family`, interests; deadline on about a third (an age 25–45), second wish on about a quarter from another family, `drive` 40–80)
  - `aimOf(p: Person): Aim | undefined`
  - `agendaStage(p: Person, l: Life): number`
  - `agendaLine(p: Person): string` → `"🎭 Dreams of the stage, to prove her parents wrong"` (aim emoji + confirmed line + ", " + motive text with pronouns filled)
  - `fillPerson(text: string, p: Person): string` (fills `{first}` with `givenOf(p)`, `{name}`, `{they}`, `{them}`, `{their}`, `{motive}`)
  - `redraw(l: Life, p: Person, reason: string): void` (new agenda, `known = 0`, `confirmed = false`, timeline entry "Gave up on …")
  - `nudge(p: Person, amount: number): void` (changes `agenda.drive`, clamped to 0–100; no-op without an agenda)

- [ ] **Step 1: Write the failing tests** in `tests/agendas.test.ts`:
  - `'there are many aims and motives, and every text slot fills'`: `aims.length >= 64`, `motives.length >= 25`, unique ids; every career track has an aim with `steer.tracks` containing it; for every aim × first 5 motives, `fillPerson` on each clue, the confirmed line and `agendaLine` leaves no `{` and no `undefined`.
  - `'every aim has three clues, three stages and a stage between 0 and 3'`: for every aim, `clues.length >= 3`, `stages.length === 3`, `stage(p, l)` in 0–3 for a fresh person.
  - `'agendas vary'`: 500 drawn agendas for adults: at least 40 distinct aim × motive pairs, every family appears, deadlines on 20–45%, second wishes on 15–35%.
  - `'family and trait weight the draw'`: 400 children of a Healthcare parent (set the parent person's `career`) draw the Healthcare aim more than 3 times as often as children of a Farming parent do.
  - `'aims about real people read real people'`: a Mother whose aim is the champion-child aim (pick by id in `life.ts`) has stage 0 while the player's fame is 0, and stage ≥ 1 after the player's fame is set to 60.
  - `'under fourteen there is no agenda, only interests'`: `newcomer(l, 'Friend', 10)` has `agenda === null` and `interests.length >= 1`; at 14, `agenda !== null`.
- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/agendas.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the data and `src/sim/agenda.ts`. Career aims are built per track from shared clue pools per career field (`fieldPools` in `src/data/work/fields.ts`) plus the track name; stages: "In the field" (any rank in a steered track), "Halfway up" (level ≥ half the ranks), "At the top" (top rank). Life aims (at least 20): fortune, large family, early marriage, fame, mastery of one skill, own business, live abroad (the country goes in `agenda.place`, drawn from `src/data/countries.ts`), see the world, a degree, a home, early retirement, a creative work, a sports title, serve the community, quiet country life, raise a champion child, beat a sibling, plus more. Wire `newSheet` and the upgrade step.
- [ ] **Step 4: Run** the file, then `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** "Give people hidden agendas built from parts".

### Task 3: The yearly people step

**Files:**
- Create: `src/sim/peopleYear.ts`, `tests/peopleYear.test.ts`
- Modify: `src/sim/year.ts` (`familyYear` delegates each living person to `personYear` and reports news), `src/sim/work.ts` (a coworker whose agenda points elsewhere may leave; `hireCoworker` replaces them)

**Interfaces:**
- Consumes: Tasks 1–2.
- Produces, in `src/sim/peopleYear.ts`:
  - `export interface News {person: Person; emoji: string; title: string; text: string; weight: number}`
  - `personYear(l: Life, p: Person, news: News[]): void` (one person's year: stats drift, school, work, love, life events, agenda stage check, timeline; pushes news it thinks the player should hear)
  - `reportNews(l: Life, news: News[]): void` (logs at most 3 a year to the journal, highest `weight` first; family and partners always qualify, others only for marriage, a child, a death, the dream reached or a firing, and only at bond ≥ 60)
  - `qualifies(p: Person, track: Track): boolean` (degree, `skill` smarts floor, `license`, `cleanRecord`: a person has no record in this project, so only the first three apply)
- Keeps in `familyYear`: aging, deaths, inheritances, grandchildren. Moves the health drift into `personYear`.

- [ ] **Step 1: Write the failing tests** in `tests/peopleYear.test.ts` (pin `Math.random` where a single outcome is asserted):
  - `'a year keeps every sheet consistent'`: run `advance` 40 years on a life with 20 people; after each year every living person has stats in 0–100, `occupation === occupationOf(p)`, at most one career, `love.partner` set only when status is dating or married, timeline ages ≤ their age.
  - `'agendas steer careers'`: 300 generated people with a career aim and 300 with a non-career aim, run `personYear` to age 30: the career-aim group is in their aim's track at least 3 times as often.
  - `'a dream out of reach falls back or redraws'` (Review Focus 1): a person aged 18 with the Healthcare aim, smarts 30 and no degree: by 30 they are working in a track they `qualifies()` for, or their agenda has been redrawn; never `status === 'looking'` for more than 5 years in a row.
  - `'progress and setbacks move happiness'`: a person whose `agendaStage` rises gains happiness that year compared with an identical person who misses a deadline.
  - `'the journal hears at most three people stories a year'`: a life with 30 close people (bond 80) and `Math.random` pinned low gets at most 3 new journal entries from `reportNews` in one year.
  - `'partners follow the player and coworkers stay in the player's track'`: the player's Spouse keeps `love.status === 'married'` and `love.partner === l.name` after 10 years; a Colleague in the `work` group either keeps the player's track or has left the `work` group (and a replacement was hired).
  - `'aging up stays fast'`: 60 years of `advance` on a life with 40 living people (decide every pending story with choice 0) finishes in under 2 seconds.
- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/peopleYear.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `personYear` and `reportNews`, and wire them. Chances are the builder's, tuned by the steering test. A person who reaches an agenda stage writes a milestone timeline entry and sets `news` to the calendar year; the final stage pushes News with weight 3.
- [ ] **Step 4: Run** the file (twice, for flakiness), then `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** "Let people live a year of their own".

### Task 4: A person's page

**Files:**
- Modify: `src/app/navigation.ts` (SubPage kinds `{kind: 'their-life'; personId: string}` and `{kind: 'person-actions'; personId: string}`), `src/ui/pages/SubPages.tsx` (`PersonPage`, new `TheirLifePage`, `PersonActionsPage`), `src/ui/theme.ts` (labelEmoji for 'Their life', 'Interactions', 'Their dream'), `src/styles/panels.css` if needed, `tests/browser/play.spec.ts`

**Interfaces:**
- Consumes: `occupationOf`, `wealthWord`, `agendaLine`, `statWord`, `visibleStats`, `hiddenStats`.
- Produces: page kinds `their-life` and `person-actions` (Task 5 lists interactions on `person-actions` in bands by `Action.group`).

- [ ] **Step 1: Update the browser test** (`tests/browser/play.spec.ts`, the first test, where it opens a person): the person page shows a heading with their name, exactly 5 meters (`.meter` inside the page's metrics: relationship plus four stats), a text matching one of the hidden-stat words for discipline, and rows named "Their life" and "Interactions"; "Interactions" opens a page listing "Spend time together".
- [ ] **Step 2: Run** `npx playwright test --project=mobile`. Expected: FAIL.
- [ ] **Step 3: Implement** the pages. `PersonPage`: hero line `role · Age n · trait · occupation`; metrics: Relationship, Happiness, Health, Smarts, Looks as `Meter` with `number`; a line of the three hidden stats as `statWord` words; love status and `wealthWord`; `agendaLine(p)` only when `confirmed`; then `NavSection` rows to `their-life` and `person-actions`. Dead people keep the page and the timeline row, without Interactions. `TheirLifePage`: timeline newest first, milestones marked. Don't show agenda progress numbers.
- [ ] **Step 4: Run** `npx playwright test`, then `npm test` and `npm run build`. Expected: PASS.
- [ ] **Step 5: Commit** "Show each person's sheet and life".

### Task 5: Discovery and new interactions

**Files:**
- Create: `src/sim/actions/people.ts`, `tests/interactions.test.ts`
- Modify: `src/sim/actions/relationships.ts` (export `Interaction` with optional `group`; `interactionList` appends `personInteractions`; `interactions()` uses `i.group ?? 'Relationships'`), `src/sim/agenda.ts` (`giveClue`, `confirmAgenda`)

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces:
  - In `src/sim/agenda.ts`: `giveClue(l: Life, p: Person): string | null` (next unseen clue filled by `fillPerson`; `known++`; at 3 calls `confirmAgenda`; null when nothing more to learn), `confirmAgenda(l: Life, p: Person): void` (sets `confirmed`, logs "{first} told you what {they} really want" with `agendaLine`).
  - In `src/sim/actions/people.ts`: `personInteractions(l: Life, p: Person): Interaction[]` with these ids and gates:
    - `comfort` (their happiness ≤ 40), `celebrate` (`p.news` is this calendar year), `plans` (Ask about their plans: succeeds at chance `bond/100`, Introverted needs bond ≥ 70; success gives a clue; a heart-to-heart at bond ≥ 70 confirms at once), `advice` (lands well for Patient, badly for a motive with `proudOf` when the player is a parent figure), `lend` (adults; player picks a fixed amount: 5% of the player's money, at least 100; repays later by trait and wealth via a timeline-free memory `owes`), `favor` (Ask for a favor: money, a job lead or help; depends on bond and wealth), `introduce` (pick: the closest other active person; may start a friendship or romance between them, written to both timelines; memory `matched` on both when it's a romance), `invite` (costs money, bond and happiness up), `confide` (bond up if their karma ≥ 45, else memory `leaked`; at bond ≥ 60 they open up in return and `giveClue` runs), `gossip` (karma cost; bond up here, down with the closest other person).
  - Every new interaction sets `emoji`; adult uses cost energy as today.
  - Seeing their life move: `personYear` (Task 3) calls `giveClue(l, p)` without a journal entry when a person starts a job in a track their aim steers to, once per agenda (track it with a memory `clued`, cleared by `redraw`).

- [ ] **Step 1: Write the failing tests** in `tests/interactions.test.ts` (pin the player's stats and `Math.random` where needed):
  - `'state gates interactions'`: `comfort` absent at their happiness 60, present at 40; `celebrate` present only when `p.news === l.birthYear + l.age`.
  - `'asking about plans finds clues, then confirms'`: with `Math.random` pinned to 0 and bond 60, three `plans` uses (over two years, for the use limit) give three different clue texts and set `confirmed`; the journal's latest entry contains `agendaLine(p)`'s confirmed text; a heart-to-heart at bond 75 confirms on the first success.
  - `'nothing names the agenda before it's confirmed'`: render-free check: no interaction result text contains the aim's `confirmed` line while `confirmed` is false.
  - `'lending can be repaid, late or never'`: over 200 loans to Patient people at wealth 4 versus Impulsive at wealth 0, Patient repay more often.
  - `'confiding and seeing their life give clues'`: confiding at bond 65 with their karma 50 raises `known`; a person whose aim steers to Technology and who starts a Technology job in `personYear` gains one clue, and only once.
  - `'introducing two people can start a romance'`: two single adults introduced with `Math.random` pinned to 0 end `dating` each other, both timelines gain an entry, both have memory `matched`.
- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/interactions.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the file, then `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** "Add ways to get to know people".

### Task 6: Helping and hindering a dream

**Files:**
- Modify: `src/sim/actions/people.ts` (`dreamInteractions`), `tests/interactions.test.ts`

**Interfaces:**
- Consumes: Task 2's `HelpId`, Task 5's `Interaction` with `group`.
- Produces: `dreamInteractions(l: Life, p: Person): Interaction[]`, only when `p.confirmed`, each with `group: 'Their dream'`, one per `HelpId` in the aim's `help` list that applies now:
  - `encourage` (`nudge` +15), `discourage` (`nudge` −20; chance to redraw toward a steadier aim; their happiness −5, discipline +3)
  - `tuition` (player pays the next school stage's tuition from `schools`; they enroll next year), `lend`/`give` (money to their wealth level: +1 level per 20% of a year's top salary, the builder's exact rule)
  - `introduce-boss` (player has a job and the aim steers to the player's track: they join the player's company as a Colleague in the `work` group), `introduce` (to the active person whose career or agenda can help most)
  - `hire` (player owns a business: they join; wealth +1)
  - `coach` (a player skill ≥ 60 that the aim's `steer.skills` names: their skill +10)
  - `promote` (player fame ≥ 30 and the aim's family is fame, craft or career with a star track: `nudge` +10, agenda progress chance up)
  - `matchmake` (family aims: like Task 5's introduce, but romance only)
  - `sabotage` (`nudge` −25 and a progress check penalty that year; karma −6; 30% they find out: memory `betrayed`, bond −30)
  - Personality shapes reactions: an Ambitious person refuses `lend` and `give` half the time (bond +2, no money moves); an Impulsive person's loan raises wealth by nothing (the money is spent); a Patient person takes `encourage` and `discourage` at 1.5×.
  - Every help writes memory `helped` (or `hindered` for discourage and sabotage). When a person with `helped` reaches stage 3, `personYear` gives them memory `madeIt` and pushes News with weight 3.

- [ ] **Step 1: Write the failing tests** (append to `tests/interactions.test.ts`):
  - `'help appears only once the dream is confirmed, and fits the aim'`: no 'Their dream' interactions before `confirmed`; after, a fortune aim offers `lend` and not `coach`; a music career aim offers `coach` only when the player's music skill ≥ 60.
  - `'helping raises the odds, sabotage lowers them'`: 300 identical career-aim people at 18; 100 encouraged and coached, 100 untouched, 100 sabotaged; run to 35: reached-stage-3 counts are ordered helped > untouched > sabotaged.
  - `'introducing to the boss brings them onto the team'`: player with a Technology job and a friend whose aim steers to Technology: after `introduce-boss`, the friend's role is 'Colleague', `groups` includes 'work', `career.track === 'Technology'`.
  - `'someone helped who makes it remembers'`: force stage 3 on a person with memory `helped`; after their year they have `madeIt` and the journal reports it.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the file, then `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** "Let the player help or hinder a dream".

### Task 7: Charges, squabbles and fights

**Files:**
- Create: `src/data/charges.ts`, `src/sim/charges.ts`, `src/sim/fights.ts`, `tests/fights.test.ts`
- Modify: `src/sim/types.ts` (`Life.trial` → `Life.charge`), `src/sim/actions/legal.ts`, `src/sim/year.ts` (Underworld risk, the advance block), `src/sim/life.ts`, `src/app/App.tsx` and `src/ui/GameDock.tsx` (`life.trial` reads), `src/sim/validation.ts`, `src/sim/migrate.ts`, `src/sim/actions/people.ts` (`squabble` interaction), `src/ui/outcome.ts` (`Outcome.damage?: number`), `src/ui/EventCard.tsx` (red bar), `src/ui/components.tsx` (`MeterTone` adds 'damage'), `src/styles/base.css` (the damage tone), `src/ui/dialogs/ActionDialog.tsx` (reads `takeDamage()`), tests that set `trial`

**Interfaces:**
- Produces, in `src/data/charges.ts`:
  ```ts
  export type ChargeId = 'assault' | 'aggravated' | 'manslaughter' | 'fraud' | 'organized'
  export const charges: Record<ChargeId, {name: string; maxYears: number; settles: boolean}>
  // assault 2 (settles), aggravated 5, manslaughter 12, fraud 2 (settles), organized 2
  ```
- `Life.charge: ChargeId | null` replaces `trial` (every `l.trial` read becomes `!!l.charge`).
- In `src/sim/charges.ts`: `bringCharge(l: Life, crime: ChargeId): void`; hearing options keep their ids; `maxYears` for an option = `round(charge.maxYears × factor)` with legal aid 1, counsel 0.5; restitution only when `settles`.
- In `src/sim/fights.ts`:
  - `export interface FightResult {text: string; physical: boolean; damage: number; died: boolean; arrested: boolean}`
  - `squabble(l: Life, p: Person): FightResult`
  - `takeDamage(): number | null` (the last fight's damage for the result card, cleared on read; `null` when the last interaction wasn't a physical fight)
  - Constants: `physicalFrom = 8`, `arrestFrom = 14`, `lethalFrom = 16`, `childTarget = 14`, `scuffleCap = 40`, `lethalBand = 95`, `deathChance = 0.3`, `arrestAtFull = 0.2`, `arrestAfterDeath = 0.7`, `frailAge = 75`
- Rules (spec section 7, owner approved): physical only if the player is ≥ 8; never when the player is an adult and the target is under 14; two children (both ≥ 8 and < 18) can scuffle with damage capped at 40; damage counts 1.5× on a target over 75; a death needs damage ≥ 95, the player ≥ 16, and a 30% roll; arrest chance `0.2 × damage / 100`, doubled for a partner or spouse, 0.7 after a death, never under 14 (a child gets a detention entry and `shiftGrades(l, -5)`); a fight with a partner or spouse also has a 60% chance they leave (role 'Former partner'); every physical fight writes memory `fought`, and family members other than the target lose bond 5 when the damage is 50 or more. Charges: arrest after a death → manslaughter; damage ≥ 70 → aggravated; else assault.
- Result card: `Outcome.damage` set from `takeDamage()` in `ActionDialog`; `EventCard` draws `<Meter label="Damage" value={damage} tone="damage" number />` above the change chips.

- [ ] **Step 1: Write the failing tests** in `tests/fights.test.ts`:
  - `'squabbles mostly stay arguments'`: 2,000 squabbles by a calm adult (stress 20, not Impulsive) with a friend: physical in under 30%; by a stressed Impulsive one (stress 85): physical more often.
  - `'adults never fight children; children scuffle softly'` (Review Focus 5): an adult player against a target aged 13 is never physical over 500 tries; against 14 it can be; a player aged 7 never physical, aged 8 can be; two children's damage never exceeds 40.
  - `'death only at the top, never young'`: over 5,000 adult fights, every `died` has damage ≥ 95; a player aged 15 never kills over 5,000 fights with damage forced to 100; at 16 it can happen.
  - `'arrests grow with damage'`: with damage forced to 20 versus 90 over 5,000 fights each, the arrest rate at 90 is higher and at most 0.2 × 0.9 + 0.02; after a death, at least 0.6; never under 14.
  - `'a partner fight weighs more'`: arrest rate against a spouse is about double that against a friend for the same damage; the spouse leaves in about 60%.
  - `'frail targets take more'`: same roll, a target aged 76 loses more health than one aged 75.
  - `'charges set the court's range'`: `bringCharge(l, 'manslaughter')` then legal aid gives a sentence in 0–12, counsel 0–6, and restitution isn't offered; `bringCharge(l, 'assault')` offers restitution.
  - `'old summonses become fraud charges'` (Review Focus 4): a v11 life with `trial: true` upgrades to `charge === 'fraud'`; `trial: false` → `charge === null`.
- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/fights.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Add `squabble` to `personInteractions` (emoji 🥊, from player age 5; it replaces nothing; Argue stays).
- [ ] **Step 4: Run** the file, then `npm test` and `npm run build`. Expected: PASS.
- [ ] **Step 5: Commit** "Add squabbles, fights and charges".

### Task 8: People who come to you

**Files:**
- Create: `src/sim/moments.ts`, `tests/moments.test.ts`
- Modify: `src/sim/types.ts` (`Life.moments`, `Life.momentPerson`, `Choice.person`), `src/data/tones.ts` (`moments` knob), `src/sim/cast.ts` (new person types; `castMember` honors `momentPerson`), `src/sim/stories.ts` (`decide` applies `choice.person`, then calls `nextMoment`), `src/sim/year.ts` (`advance` draws moments after the yearly story; blocks while `l.moments.length`), `src/ui/dialogs/DecisionDialog.tsx` (a moment card leaves out the year's lines), `src/data/events.json` (at least 20 stories), `src/sim/validation.ts`, `src/sim/migrate.ts`

**Interfaces:**
- `Life.moments: {story: string; person: string}[]`, `Life.momentPerson: string | null`.
- `ToneKnobs.moments: number`: Standard 1, Gentle 1, Harsh 1, Eventful 1.3, Quiet 0.5.
- In `src/sim/moments.ts`:
  - `drawMoments(l: Life): void` — first moment with chance `0.6 × knobs(l).moments`, a second with chance 0.25 after a first (mean 0.75 at knob 1); each picks an eligible story with `about` (not seen in the last 10 years) and stores the cast member's id.
  - `nextMoment(l: Life): void` — when nothing is pending, moves the next moment whose person is alive and in contact into `l.pending` and `l.momentPerson`; skips the rest (Review Focus 2).
  - `isMoment(l: Life): boolean`.
- `Choice.person?: {drive?: number; wealth?: number; clue?: boolean; bond?: number}` applied to the story's cast member.
- New cast types (each reads the sheet): `brokeFriend` (friend or sibling with wealth ≤ 1), `newlywed` (married this calendar year: a timeline milestone this year), `newParent`, `stalledDreamer` (confirmed or not, agenda drive ≤ 30 or a missed deadline), `madeIt` (memory `madeIt`), `helpedOne` (memory `helped`), `foughtOne` (memory `fought`), `restlessPartner` (partner or spouse with a place aim).
- At least 20 new stories using them (ids prefixed `people_`), following the choice rules, including: a friend asks for a loan, a sibling's wedding, a friend's big audition night, a coworker asks you to cover, an old friend who made it calls, someone you fought wants to settle it, a partner asks to move abroad.

- [ ] **Step 1: Write the failing tests** in `tests/moments.test.ts`:
  - `'about three moments every four years'`: over 4,000 simulated draws on a life with many eligible people, the mean count is 0.75 ± 0.05 at Standard and about half that at Quiet; never more than 2.
  - `'moments wait their turn'`: after `advance` with a yearly story and two moments queued, `decide` on the yearly story brings the first moment into `pending` with `momentPerson` set; `advance` returns false until the queue is empty.
  - `'a moment about someone who has gone is skipped'` (Review Focus 2): queue two moments, kill the first one's person, decide the yearly story: the second moment comes up; with both gone, nothing is pending and `advance` returns true.
  - `'the moment is about the person it was drawn for'`: `tell(l, story)` fills `{name}` with the stored person even when the cast function would now pick someone else.
  - `'story choices can change the person'`: a choice with `person: {wealth: 1, clue: true}` raises their wealth and `known`.
  - `tests/choices.test.ts` and `tests/director.test.ts` stay green with the new stories (story count assertions and README counts move with them).
- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/moments.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** In `DecisionDialog`, the year's lines and causes show only on the year's first card: `isSecondStory(l) || isMoment(l)` means leave them out, unless no yearly story came before it this year.
- [ ] **Step 4: Run** the file and `node --experimental-strip-types --test tests/choices.test.ts`, then `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** "Let people come to the player".

### Task 9: Dates and hookups

**Files:**
- Create: `src/ui/dialogs/CandidateDialog.tsx`, `src/sim/dating.ts`, `tests/dating.test.ts`
- Modify: `src/sim/types.ts` (`Life.candidate`), `src/sim/actions/relationships.ts` (`date` and new `hookup` set a candidate), `src/sim/actions/index.ts` (`relationshipActions` moves from Activities to Relationships), `src/app/navigation.ts` (Dialog `{kind: 'candidate'}`), `src/ui/dialogs/index.tsx`, `src/ui/dialogs/ActionDialog.tsx` (opens the candidate dialog when the action left one), `src/ui/pages/SectionPage.tsx` (the Relationships page shows the Meet people band first; drop the "Meet new people … from Activities" notice), `src/sim/year.ts` (`advance` clears `candidate`), `src/sim/validation.ts`, `src/sim/migrate.ts`, `tests/browser/play.spec.ts`

**Interfaces:**
- `Life.candidate: {kind: 'date' | 'hookup'; person: Person} | null`.
- In `src/sim/dating.ts`: `meetCandidate(l: Life, kind: 'date' | 'hookup'): Person` (a `newcomer` aged within 5 years of the player, single, with a full sheet and agenda; sets `l.candidate`), `acceptCandidate(l: Life): string` (date: adds them as 'Partner' with `love` set to the player; hookup: happiness +6, stress −4, counts as an affair if the player has a partner, using the existing affair odds; not added to `family`), `passCandidate(l: Life): string`.
- `date` (16+, no partner) and `hookup` (18+) keep their use limits; a pass still uses the use (spec).

- [ ] **Step 1: Write the failing tests** in `tests/dating.test.ts`:
  - `'a date shows the person first'`: performing `date` sets `l.candidate.kind === 'date'` and adds nobody to `family`; `acceptCandidate` adds them as Partner; `passCandidate` adds nobody; both clear `candidate`; the use is spent either way.
  - `'a hookup isn't a relationship'`: `acceptCandidate` on a hookup adds nobody to `family` and raises happiness; with a partner, it can lower the partner's bond (pin `Math.random` to 0).
  - `'a candidate survives a reload and clears at age-up'` (Review Focus 3): a save with `candidate` set passes `validSave`, round-trips through `migrate`, and `advance` sets it to null without adding a partner.
  - `'meeting people lives on Relationships'`: `available(l, 'Relationships')` includes `meet`, `date`, `hookup` for an adult; `available(l, 'Activities')` includes none of them.
  - Browser (`tests/browser/play.spec.ts`, replacing the life goal test's first half): an adult opens Relationships, presses "Go on a date", sees a dialog with 4 meters and buttons "Date them" and "Pass", presses "Date them", and the Love band lists the new partner.
- [ ] **Step 2: Run** the unit file and `npx playwright test --project=mobile`. Expected: FAIL.
- [ ] **Step 3: Implement.** `CandidateDialog` is a `Modal`: date shows name, age, occupation, trait and the four visible stats as `Meter`s; hookup shows only Looks. Choosing shows a result card.
- [ ] **Step 4: Run** both, then `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** "Show who you're dating before you say yes".

### Task 10: Achievements replace the life goal

**Files:**
- Delete: `src/sim/actions/goals.ts`, `src/sim/goals.ts`, `src/ui/goals.tsx`, `src/ui/dialogs/GoalPickerDialog.tsx`
- Modify: `src/data/goals.ts` (kept as the source of the 9 stage families; drop `detail` and unused helpers), `src/data/achievements.ts`, `src/sim/actions/index.ts`, `src/sim/year.ts` (no 18 reminder, no `checkGoal`), `src/ui/outcome.ts` (no `goalChanges`), `src/ui/pages/SectionPage.tsx` (no `GoalCard`), `src/ui/dialogs/index.tsx`, `src/app/navigation.ts` (no 'goals' dialog), `src/ui/dialogs/SummaryDialog.tsx`, `src/ui/theme.ts` (drop goal entries), `src/app/App.tsx` (records new achievements), `src/sim/types.ts` (`Life.goal` removed, `Life.newAchievements: string[]` added), `src/sim/validation.ts`, `src/sim/migrate.ts`, `tests/energy-goals.test.ts`, `tests/quiet.test.ts`, `tests/browser/play.spec.ts`
- Create: `tests/achievements.test.ts`

**Interfaces:**
- Achievement ids `goal-<goalId>-<n>` (n = 1, 2, 3) for each of the 9 goals, named `"<goal name>: <stage name>"`, unlocked when `findGoal(id).stage(l) >= n`. Descriptions never contain a hidden-stat number.
- `dream` keeps its id: unlocked when any `goal-*-3` achievement is in `l.achievements`.
- People achievements (ids fixed): `confidant` (a confirmed agenda), `mind-reader` (10 confirmed, counting the dead), `patron` (one person with memories `helped` and `madeIt`), `kingmaker` (3), `benefactor` (10), `matchmaker` (two people with memory `matched` who are married to each other), `proud-guest` (a friend with `helped` married this year while bond ≥ 60). No achievement reads `fought` or a death.
- `Life.newAchievements`: in `App.update`, ids added to `l.achievements` that weren't in `save.earned` before this change are appended.
- Summary: a section "Achievements this life" listing the life's achievements, each marked "New" when in `newAchievements`.
- Upgrade: drop `goal`; add `goal-<id>-1..best` to `achievements` (and `dream` when best is 3); `newAchievements: []`.

- [ ] **Step 1: Write the failing tests** in `tests/achievements.test.ts`, and remove the goal tests from `tests/energy-goals.test.ts` and the kindness-goal test from `tests/quiet.test.ts` (move its "no digits" check to the karma goal-stage achievement descriptions):
  - `'goal stages are achievements'`: 27 `goal-*` achievements; with net worth set past 1,000,000, `discover(l)` adds `goal-wealth-1..3` and `dream`.
  - `'no life goal is left for the player'`: no action id starts with `goal-` or is `pick-goal`, at ages 18 and 40; `findAction(l, 'pick-goal') === undefined`; turning 18 adds no "What do you want from life?" entry.
  - `'helping people earns achievements; violence never does'`: set `confirmed` on one person → `confidant`; three people with `helped` and `madeIt` → `patron` and `kingmaker`; no achievement's `unlocked` changes when people gain memory `fought` or die (compare before and after).
  - `'each life knows what it earned first'`: through a simulated `update`-like merge helper (export the merge from `src/sim/achievements.ts` as `mergeEarned(save: Save): void` and use it in `App.update`), a second life earning `parent` again doesn't list it in `newAchievements`; a first-time id does.
  - `'an old goal turns into achievements'` (Review Focus 4): a v11 life with `goal: {id: 'wealth', since: 20, best: 3}` upgrades with `goal-wealth-1`, `-2`, `-3` and `dream`, no `goal` field, and `validSave` true.
  - Browser: remove the life goal steps from 'choose a life goal and spend energy as an adult' (rename it 'spend energy as an adult'; its date half is Task 9's).
- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/achievements.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the file, `npm test`, `npm run build` and `npx playwright test`. Expected: PASS.
- [ ] **Step 5: Commit** "Replace the life goal with achievements".

### Task 11: Continuing as a child

**Files:**
- Modify: `src/sim/life.ts` (`continueLife`), `src/sim/sheet.ts` (`ancestorOf(parent: Life): Person`), `tests/sheet.test.ts`

**Interfaces:**
- Consumes: Tasks 1–3, `startJob` from `src/sim/work.ts`.
- `continueLife` copies the child's `stats` and `skills`; `degree` becomes `l.degree`; a `career` becomes a job (`startJob(l, track)`, then `l.job.level = level`); money adds `wealthMoney[level]` = `[0, 2_000, 8_000, 25_000, 80_000, 250_000]` (the builder may tune) on top of today's inheritance; a spouse named in `love.partner` becomes a 'Spouse' via `newcomer` with that name; each name in `children` becomes a 'Child' via `kin` with that name; the agenda is dropped, and when it was confirmed the first journal entry adds a line ("You always wanted …", from the aim's confirmed line). The previous player becomes `ancestorOf(parent)`: role Mother/Father/Parent, dead, with a sheet from the parent's stats, skills, degree, last job (`careers` list), love status and a timeline from the parent's milestone journal entries (at most 15).

- [ ] **Step 1: Write the failing test** `'continuing as a child keeps who they were'` in `tests/sheet.test.ts`: a parent life with a 35-year-old child who is married with two children, a Nursing career at level 2, wealth 3, smarts 80, a confirmed agenda: after `continueLife`, `l.stats.smarts === 80`, `l.job.track === 'Nursing'` and `l.job.level === 2`, a living 'Spouse' with the partner's name, two 'Child' people with those names, `l.money` at least 25,000, an early journal entry containing the aim's confirmed text, and a dead parent person with a non-empty timeline.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the file, then `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** "Carry a child's life over when the family continues".

### Task 12: Docs and checks

**Files:** `README.md`, `CLAUDE.md`

- [ ] **Step 1: Update `README.md`.**
  - Play: people's sheets and lives, hidden agendas and confirming them, helping a dream, the new interactions, squabbles and fights, person moments, dates and hookups, achievements instead of a life goal.
  - Adding content: an aim (fields of `Aim`), a motive, a person moment story (`people_` ids, the new cast types, `Choice.person`), a charge.
  - Architecture: `src/data/agendas/`, `src/sim/sheet.ts`, `agenda.ts`, `peopleYear.ts`, `fights.ts`, `charges.ts`, `moments.ts`, `dating.ts`; story and achievement counts.
  - Saving: version 12 and what the upgrade does (sheets, agendas, charges, goal achievements, moments, candidate).
  - Development log: one numbered entry.
- [ ] **Step 2: Update `CLAUDE.md`** "Where things live": the people engine files, `takeDamage()` for fight cards, person moments (`Life.moments`, tests that call `decide` may see a moment come up next), and that `Person.health` is now `p.stats.health`.
- [ ] **Step 3: Run** `npm test` 3 times, `npm run build` and `npm run test:browser`. Expected: all green. Commit "Document the people engine".
