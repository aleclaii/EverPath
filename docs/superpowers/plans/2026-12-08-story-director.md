# Story Tone, Director and Career Setbacks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let each life choose a story tone, pick yearly stories with a director that reacts to recent actions and paces drama, and add career setbacks (downturns, passed over, ceilings, reviews).

**Architecture:** Tones are data (`src/data/tones.ts`); the rules read only their knobs. `src/sim/director.ts` labels stories (theme, intensity, mood), keeps `Life.tension` and multiplies `selectStory`'s weights. `src/sim/setbacks.ts` runs the economy and layoffs; passed over, ceilings and reviews live in `careerYear`/`work.ts`. Save version 9.

**Tech Stack:** React 19, TypeScript (erasable only), Vite, Node's test runner with `--experimental-strip-types`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-08-story-director-design.md`

## Global Constraints

- Work on branch `story-director` cut from `main`. **Do not commit or push**: the owner commits when they ask (CLAUDE.md). Each task's checkpoint is a green `npm test`.
- Static site; no React in `src/data/` or `src/sim/`; import local files with `.ts`/`.tsx`; erasable TypeScript only; ES2022 lib; `noUnusedLocals`.
- Phone layout only; sentence case; lucide icons for controls, emoji for content.
- Save shape change: version 9 in `Save` (`types.ts`) and `starter()`, migrate step, validation, upgrade test, README Saving.
- Tone names: Standard, Gentle, Harsh, Eventful, Quiet. Descriptions verbatim: "Ups and downs in fair measure", "Fewer setbacks, more hopeful moments", "Setbacks are common and hit harder", "More happens, with big swings", "Fewer upheavals, more about your people".
- Knobs (setbacks / mood / swing / second): Standard 1/1/1/0.1, Gentle 0.5/1.6/0.8/0.1, Harsh 1.6/0.6/1.2/0.1, Eventful 1.2/1/1.6/0.45, Quiet 0.6/1.2/0.5/0. Quiet also doubles `about` stories.
- Tones change only career setbacks and story selection, never illness, injuries or deaths.
- Everything original: no names, text or numbers from other games. No telemetry, no model.
- Tests that assert exact stat, bond or story results pin `Math.random` and the stats rules read (happiness, karma, stress, discipline). Copy the local `withRandom` helper pattern from `tests/systems.test.ts:19`.
- `events.json` edits keep 1-space indent and real Unicode (`json.dump(..., indent=1, ensure_ascii=False)`).
- Before calling it done: `npm test`, `npm run build`, `npm run test:browser`.

## Review Focus

1. A child who inherits (`continueLife`) keeps the parent's tone and economy, with tension reset to 30 — test in Task 1.
2. Changing tone while a decision is pending keeps the same pending story — test in Task 6 (`setTone`).
3. Layoffs and reviews never run in custody, retired, or without a job — test in Task 4.
4. A second story with no eligible story leaves `pending` null, never re-queues the same story, and never pulls a follow-up meant for a later year — test in Task 3.
5. Ceilings on short ladders and at level 0 (a two-rank career, the first promotion) give sane thresholds — test in Task 5.

---

### Task 1: Tones data and save version 9

**Files:**
- Create: `src/data/tones.ts`, `src/sim/tone.ts`
- Modify: `src/sim/types.ts` (Life, Job, Save), `src/sim/life.ts` (`createLife`, `continueLife`, `starter`), `src/sim/migrate.ts`, `src/sim/validation.ts`, `src/sim/work.ts` (new jobs set `reviewed: 0`)
- Test: `tests/director.test.ts` (new)

**Interfaces:**
- Produces: `tones: readonly Tone[]`, `type Tone`, `toneKnobs: Record<Tone, {description: string; emoji: string; setbacks: number; mood: number; swing: number; second: number; personal: number}>` (personal: Quiet 2, others 1); `knobs(l: Life)` returns `toneKnobs[l.tone]`; `setTone(l: Life, tone: Tone): string` sets the tone, logs a 'Milestone' entry titled "A new tone", returns the text. `Life.tone: Tone`, `Life.tension: number` (0–100), `Life.economy: {downturn: number}`, `Job.reviewed: number` (projects finished at the last review). `createLife(name?, gender?, country?, city?, tone: Tone = 'Standard')`.

- [ ] **Step 1: Write the failing tests** in `tests/director.test.ts`

```ts
test('tones carry their knobs, and new lives start Standard with calm tension', () => {
  assert.deepEqual([...tones], ['Standard', 'Gentle', 'Harsh', 'Eventful', 'Quiet'])
  assert.deepEqual(pickKnobs('Harsh'), {setbacks: 1.6, mood: 0.6, swing: 1.2, second: 0.1})
  assert.equal(toneKnobs.Quiet.personal, 2)
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin')
  assert.deepEqual({tone: l.tone, tension: l.tension, economy: l.economy}, {tone: 'Standard', tension: 30, economy: {downturn: 0}})
  assert.equal(createLife('Sam Rivera', 'Female', 'United States', 'Austin', 'Gentle').tone, 'Gentle')
})

test('a version 8 save upgrades to version 9 with tone, tension, economy and reviews', () => {
  const save = starter() as any
  const life = save.lives[0]
  life.age = 30; startJob(life, 'Business'); life.job.finished = 3
  delete life.tone; delete life.tension; delete life.economy; delete life.job.reviewed
  save.version = 8
  const up = migrate(structuredClone(save)) as Save
  assert.equal(up.version, 9)
  assert.ok(validSave(up))
  assert.deepEqual({tone: up.lives[0].tone, tension: up.lives[0].tension, reviewed: up.lives[0].job!.reviewed}, {tone: 'Standard', tension: 30, reviewed: 3})
})

test('an heir keeps the family tone and economy, with tension reset', () => { /* Review Focus 1 */
  // Build a finished parent life (copy the setup used by the inheritance test in tests/simulation.test.ts),
  // set parent.tone = 'Harsh', parent.economy = {downturn: 2}, parent.tension = 90, then:
  const heir = continueLife(parent, child.id)
  assert.deepEqual({tone: heir.tone, economy: heir.economy, tension: heir.tension}, {tone: 'Harsh', economy: {downturn: 2}, tension: 30})
})
```
(`pickKnobs` is a local test helper returning the four numeric knobs. Use the real validation export name from `src/sim/validation.ts`.)

- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/director.test.ts` — Expected: FAIL (module `src/data/tones.ts` not found).
- [ ] **Step 3: Implement** the files above. Migration step `8:` maps each life to add `tone: 'Standard'`, `tension: 30`, `economy: {downturn: 0}` and, when it has a job, `job.reviewed = job.finished` (so no one is reviewed for the past). Validation: `tone` in `tones`, `tension` a number, `economy.downturn` a number, `job.reviewed` a number. `continueLife` copies `tone` and `economy`, sets tension 30. Add a "Story tone" field to nothing yet (UI is Task 6).
- [ ] **Step 4: Run** the file, then `npm test` — Expected: all PASS (existing save tests updated from 8 to 9 where they assert the version).

---

### Task 2: Story labels (theme, intensity, mood)

**Files:**
- Create: `src/sim/director.ts`
- Modify: `src/sim/types.ts` (`Story` gains `theme?: string; intensity?: Intensity; mood?: Mood`), `src/data/events.json` (overrides only)
- Test: `tests/director.test.ts`

**Interfaces:**
- Produces: `type Intensity = 'everyday' | 'notable' | 'dramatic'`, `type Mood = 'hopeful' | 'mixed' | 'hard'` (in `types.ts`); `storyTraits(s: Story): {theme: string; intensity: Intensity; mood: Mood}` (memoised by id).

- [ ] **Step 1: Write the failing tests**

```ts
test('stories are labelled by theme, intensity and mood, with overrides', () => {
  const traits = stories.map(storyTraits)
  const share = (f: (t: ReturnType<typeof storyTraits>) => boolean) => traits.filter(f).length / traits.length
  assert.ok(share(t => t.intensity === 'everyday') >= 0.45 && share(t => t.intensity === 'everyday') <= 0.65)
  assert.ok(share(t => t.intensity === 'notable') >= 0.2 && share(t => t.intensity === 'notable') <= 0.4)
  assert.ok(share(t => t.intensity === 'dramatic') >= 0.08 && share(t => t.intensity === 'dramatic') <= 0.22)
  for (const mood of ['hopeful', 'mixed', 'hard'] as const) assert.ok(share(t => t.mood === mood) >= 0.08, mood)
  assert.equal(storyTraits(findStory('rain_on_the_roof')!).theme, 'Family')
  const custom = {...findStory('rain_on_the_roof')!, id: 'x', intensity: 'dramatic', mood: 'hard', theme: 'Health'} as Story
  assert.deepEqual(storyTraits(custom), {theme: 'Health', intensity: 'dramatic', mood: 'hard'})
  for (const s of stories) {
    if (s.intensity) assert.ok(['everyday', 'notable', 'dramatic'].includes(s.intensity), s.id)
    if (s.mood) assert.ok(['hopeful', 'mixed', 'hard'].includes(s.mood), s.id)
  }
})
```

- [ ] **Step 2: Run** — Expected: FAIL (`storyTraits` not exported).
- [ ] **Step 3: Implement `storyTraits`.** Size of a choice = sum of |stat effects| + |money| / 1000 + |bond| / 2 + |performance| / 5; intensity from the largest choice size, with thresholds picked so the distribution test passes. Mood from the average net effect across choices (stress counts against, money / 1000): above a small positive margin hopeful, below a small negative margin hard, otherwise mixed. If the derived hard share is under 8%, add `"mood": "hard"` overrides to stories whose setup is plainly bad news (illness, loss, debt, conflict), by script.
- [ ] **Step 4: Run** the file and `npm test` — Expected: PASS. Print the three distributions once and note them in the task summary.

---

### Task 3: The director

**Files:**
- Modify: `src/sim/director.ts`, `src/sim/stories.ts` (`selectStory`, `decide`), `src/sim/year.ts` (`advance`, `familyYear`)
- Test: `tests/director.test.ts`

**Interfaces:**
- Consumes: `knobs(l)` (Task 1), `storyTraits(s)` (Task 2).
- Produces: `recentThemes(l: Life): Record<string, number>` (journal entries from the last two years by theme; action categories map to themes directly, activity groups Learning → Education, Community → Community, Creative → Lifestyle, everything else by its own category); `directorWeight(l: Life, s: Story): number`; `tensionYear(l: Life): void` (+8 × swing, clamped 0–100); `raiseTension(l: Life, amount: number): void`; `release(l: Life): void` (tension to 15); `selectStory(l: Life, options?: {fresh?: boolean})` (`fresh` skips queued follow-ups).

- [ ] **Step 1: Write the failing tests** (pin `Math.random`; build lives with `createLife(...)`, set `l.seen`/`l.entries` directly)

```ts
test('recent actions raise matching stories, capped at double', () => {
  // story = any Finances story; base = directorWeight with no entries
  // 1 Finances entry this year -> ratio 1.25; 4 entries -> ratio 2; entries 3 years old -> ratio 1
})
test('a theme just seen counts for half', () => { /* push a Career story id onto l.seen -> Career story ratio 0.5 */ })
test('tension paces dramatic stories and rises over calm years', () => {
  // dramatic story: weight at tension 90 >= 4 × weight at tension 10 (Standard)
  // everyday story: same weight at both
  // tensionYear from 30: Standard -> 38, Eventful -> 43 (30 + 12.8, rounded), clamps at 100
})
test('tone mood tilts hopeful and hard stories; Quiet favours personal stories', () => {
  // Gentle/Standard ratio: hopeful 1.6, hard 1/1.6, mixed 1; Quiet/Standard for an `about` story = 2 × (1.2 or 1 by its mood)
})
test('a dramatic story or a death in the close family releases tension', () => {
  // decide() on a dramatic story -> tension 15; a parent's death in familyYear -> 15
})
test('Eventful can bring a second story once a year; never a follow-up or a repeat', () => { /* Review Focus 4 */
  // tone Eventful, withRandom(0): decide -> pending is a new id, not the one just decided, and not in l.followups
  // decide again the same year -> pending null (once a year)
  // tone Quiet -> never; with every eligible story filtered out (age 200 or empty pool) -> pending null
})
```

- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement.** `directorWeight` multiplies: recent (1 + 0.25 per matching recent entry, max 2) × variety (0.5 if the theme matches either of the last two ids in `l.seen`) × pacing (everyday 1; notable `0.6 + 0.8 × t`; dramatic `0.2 + 2.3 × t ** (1 / swing)`, where `t = tension / 100`) × mood (hopeful × knob, hard ÷ knob) × personal (`about` stories × `knobs.personal`). `selectStory` multiplies its existing weight by `directorWeight`. `advance` calls `tensionYear` just before `selectStory`. `decide` calls `release` when the story was dramatic, then rolls the second story: if `!l.thisYear.includes('second-story') && chance(knobs(l).second)`, push the key and set `l.pending = selectStory(l, {fresh: true})?.id ?? null`, excluding the story just decided. `familyYear` calls `release` when a Parent, Spouse, Partner, Child or Sibling dies.
- [ ] **Step 4: Run** the file and `npm test` — Expected: PASS (existing story tests unaffected).

---

### Task 4: Downturns and layoffs

**Files:**
- Create: `src/sim/setbacks.ts`
- Modify: `src/data/careers.ts` (`Track.layoff?: number` and values), `src/sim/year.ts` (`advance`, `finances`), `src/sim/work.ts` (`finishProject`, positive work-event pay), `src/sim/stories.ts` (conditions)
- Test: `tests/setbacks.test.ts` (new)

**Interfaces:**
- Consumes: `knobs`, `raiseTension`, `release`.
- Produces: `economyYear(l: Life): void`; `layoffChance(l: Life): number`; `layOff(l: Life): void`; `inDownturn(l: Life): boolean`; `recently(l: Life, title: string, years = 2): boolean` (a journal entry with that title within `years`); entry titles `'A downturn'`, `'The economy recovers'`, `'Laid off'`; story conditions `downturn`, `laidoff`, `jobless`.
- Layoff factors: 1.5 for Business, Technology, Marketing, Finance, Real estate, Journalism, Game design, Graphic design, Fashion design, Architecture, Data science; 0.3 for Healthcare, Nursing, Paramedic, Firefighting, Policing, Military, Government, Education, Park ranger; 0.6 for Psychology, Veterinary medicine; 0 for Underworld, Politics, Farming; others default 1.

- [ ] **Step 1: Write the failing tests**

```ts
test('a downturn starts, lasts one to three years and ends with a journal entry', () => {
  // withRandom(0): economyYear on a calm economy -> downturn 1, entry 'A downturn', tension +20
  // next economyYear (withRandom(0.99)) -> downturn 0, entry 'The economy recovers'
})
test('layoff chance follows the career, the boss and the tone', () => {
  // Business, downturn 2, boss bond 50, Standard -> 0.18; boss bond 70 -> 0.09; Gentle -> 0.09; Underworld -> 0; no downturn -> 0
})
test('a layoff pays a quarter year of severance and ends the job', () => {
  // salary s = salary(l); layOff(l) -> l.job null, ledger[0] {label: 'Severance', amount: Math.round(s * 0.25)}, entry 'Laid off', tension 15
})
test('no layoffs in custody, in retirement or without a job', () => { /* Review Focus 3 */
  // l.sentence = 2 (or retired, or job null), downturn 2, withRandom(0) -> economyYear never calls layOff (job unchanged, no 'Laid off')
})
test('downturns shrink bonuses and shop profits, and feed story conditions', () => {
  // finishing a project in a downturn pays 0.6 × the normal bonus (same random)
  // conditions: downturn true; after layOff, laidoff and jobless true; three years later laidoff false
})
```

- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/setbacks.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement.** `economyYear`: if a downturn is on, count it down and log the recovery when it reaches 0; otherwise start one with chance `0.08 × setbacks`, lasting `roll(1, 3)`, log it (category Finances) and `raiseTension(l, 20)`. Then, if `l.job && !l.sentence && !l.retired && chance(layoffChance(l))`, `layOff(l)`. `layoffChance = inDownturn ? 0.12 × (track.layoff ?? 1) × setbacks × (bossBond >= 70 ? 0.5 : 1) : 0`. `layOff`: severance via `transfer(l, ..., 'Severance')`, remember the title and company, `leaveJob(l)`, log 'Laid off' (Career), `release(l)`. (Ruling on the spec: warning signs such as a downturn starting, a poor review or being passed over raise tension; losing the job is the peak the spec lists under major life events, so it releases tension.) `advance` calls `economyYear` before `careerYear`. In a downturn, `finishProject` and positive work-event pay are × 0.6 and a positive business profit × 0.7.
- [ ] **Step 4: Run** the file and `npm test` — Expected: PASS.

---

### Task 5: Passed over, ceilings and reviews

**Files:**
- Modify: `src/sim/work.ts` (`talentNeeded`, a shared `letGo(l, reason)` used by deadlines and reviews), `src/sim/year.ts` (`careerYear`), `src/sim/stories.ts` (condition `passedover`), `src/ui/work.tsx` (`WorkFactors`)
- Test: `tests/setbacks.test.ts`

**Interfaces:**
- Consumes: `knobs`, `raiseTension`, `release`, `recently`, `inDownturn`, `Job.reviewed`.
- Produces: `talentNeeded(job: Pick<Job, 'track' | 'level'>): number` for the next rank: with `top = ranks.length - 1`, `next = level + 1`, `half = top / 2`: `next <= half ? 0 : Math.round(80 * (next - half) / (top - half))`. Entry titles `'Passed over'`, `'A poor review'`; `letGo` logs 'Let go' and calls `release`.

- [ ] **Step 1: Write the failing tests**

```ts
test('upper ranks need the career skill, rising to 80 at the top', () => { /* Review Focus 5 */
  // a six-rank career: level 0 -> 0, level 2 (next 3) -> 16, level 4 (next 5) -> 80
  // a two-rank career (find one in careers.ts or build a Pick) at level 0 -> 80; at the top rank no promotion is attempted
  // careerYear with a full points bar and the skill below the threshold -> no promotion; work panel text includes 'Needs'
})
test('a cold boss can pass you over for a coworker, who becomes a rival', () => {
  // boss bond 30, full bar, withRandom(0) -> level unchanged, points = Math.round(pointsNeeded(job) * 0.6), a coworker has memory 'rival', entry 'Passed over', tension +20
  // boss bond 60 -> promoted
})
test('a year with no finished project and a cold boss brings a warning, then the sack', () => {
  // job.years >= 1, job.finished === job.reviewed, boss bond 30, withRandom(0): careerYear -> warned true, entry 'A poor review', tension +15
  // again next year -> job null, entry 'Let go', tension 15
  // finishing a project in between (finished > reviewed) -> no review; boss bond 50 -> no review
})
test('the work panel explains each setback', () => {
  // render helpers or call the text builder: cold boss line, 'Needs <skill> N', downturn line with years left
})
```

- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement.** In `careerYear`, before `job.years++`, run the review when `job.years >= 1 && job.finished === job.reviewed && bossBond < 35 && chance(Math.min(1, setbacks))` (warn with `raiseTension(l, 15)`, or `letGo` if already warned), then set `job.reviewed = job.finished`. Promotion also needs `(l.skills[track.talent] ?? 0) >= talentNeeded(job)`. When promotion is due and `bossBond < 40`, with chance `Math.min(0.9, 0.5 × setbacks)` pass the player over as specified (the coworker with the highest bond to the boss, or any coworker). Extract the existing missed-deadline firing into `letGo`. `WorkFactors` adds: 👔 "Your boss rates you poorly, so a promotion may go to someone else" (bond < 40), 🧱 "Next rank needs <talent> N" (when above the player's skill), 📉 "Downturn: N more years. Layoffs are likelier and bonuses smaller".
- [ ] **Step 4: Run** the file and `npm test` — Expected: PASS. Existing work tests that fill the points bar may need the talent skill pinned; set it in their helpers rather than weakening assertions.

---

### Task 6: Choosing and changing the tone

**Files:**
- Create: `src/ui/dialogs/ToneDialog.tsx`
- Modify: `src/app/navigation.ts` (dialog kind `'tone'`), `src/ui/dialogs/index.tsx`, `src/ui/dialogs/InfoDialogs.tsx` (menu button "Story tone", profile metric), `src/ui/dialogs/NewLifeDialog.tsx` (tone select), `src/ui/Icon.tsx` if a new icon is needed
- Test: `tests/director.test.ts`, `tests/browser/play.spec.ts`

**Interfaces:**
- Consumes: `tones`, `toneKnobs`, `setTone`, `createLife(..., tone)`.

- [ ] **Step 1: Write the failing tests**

```ts
test('changing tone keeps a pending story and is written in the journal', () => { /* Review Focus 2 */
  // l.pending = some id; setTone(l, 'Eventful') -> l.pending unchanged, l.tone 'Eventful', entries[0].title 'A new tone'
})
```
Browser (add to `play.spec.ts` in the new-life flow and after it): pick "Gentle" in the "Story tone" select when starting a life; open the game menu → "Story tone" → choose "Eventful"; the profile shows "Eventful".

- [ ] **Step 2: Run** the unit file and `npx playwright test --project=mobile` — Expected: FAIL.
- [ ] **Step 3: Implement.** New-life form gets a "Story tone" select (options "Standard: Ups and downs in fair measure", …; default Standard) passed to `createLife`. `ToneDialog` lists the five tones as buttons with emoji, name and description, marks the current one, and on choice runs `update(l => setTone(l, tone))` and shows the result card like `GoalPickerDialog`. Menu gets a "Story tone" button; the profile's metrics add `['Story tone', l.tone]`.
- [ ] **Step 4: Run** `npm test` and `npm run test:browser` — Expected: PASS.

---

### Task 7: Setback stories

**Files:**
- Modify: `src/data/events.json`
- Test: existing story tests in `tests/simulation.test.ts`, plus one in `tests/setbacks.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
test('each setback has stories that can follow it', () => {
  for (const condition of ['downturn', 'laidoff', 'passedover', 'jobless']) {
    const found = stories.filter(s => s.requires?.includes(condition))
    assert.ok(found.length >= 3, condition)
    assert.ok(new Set(found.map(s => storyTraits(s).mood)).size >= 2, `${condition} stories vary in mood`)
  }
})
```

- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Write 12 original stories** (three per condition), adults only (`minAge: 18`), two or three choices each with real tradeoffs, some using `about` or `remember` where a coworker or partner fits. Add them by script keeping the JSON format. Update README's story count (250 → 262).
- [ ] **Step 4: Run** `npm test` — Expected: PASS (unique ids, known conditions).

---

### Task 8: Tune with the simulation, document, verify

**Files:**
- Modify: scratch scripts in the session scratchpad (`sim/careers.ts`, `sim/fulllife.ts`), tone knobs or setback rates if targets miss, `README.md`, `CLAUDE.md`

- [ ] **Step 1: Extend the career simulation** to run 30-year careers for each tone and report median years to the top rank and the share of careers with at least one layoff; extend the full-life script to report each theme's share of stories and the tension before each dramatic story.
- [ ] **Step 2: Run** and compare. Targets (Standard): median years to the top 10–25; layoff share about 25%; Gentle clearly lower, Harsh clearly higher; no theme above 30% of a life's stories; average tension before dramatic stories above the life's average. Adjust the starting values (not the structure) until they hold, and record the final numbers.
- [ ] **Step 3: Update docs.** README Play (tones, director, setbacks), Adding content (story `theme`/`intensity`/`mood` overrides, new conditions, `layoff` on tracks, `src/data/tones.ts`), Architecture (story count, new files), Saving (version 9), Development log entry 20. CLAUDE.md "Where things live": `director.ts`, `setbacks.ts`, tones.
- [ ] **Step 4: Run all three checks**: `npm test` (run it three times to catch flakiness), `npm run build`, `npm run test:browser` — Expected: all pass.
