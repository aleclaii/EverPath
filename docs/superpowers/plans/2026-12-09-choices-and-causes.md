# Choices, causes and quieter numbers: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Only happiness, health, smarts and looks show numbers. Discipline, karma and stress read as words. The year's card says why the year went as it did. Every story choice costs something, except a few marked gifts.

**Architecture:**
- **Stat words.** A data table of bands (`src/data/statWords.ts`) and one `visibleStats` list drive every place that shows stats.
- **Causes.** `yearCauses(l)` in `src/sim/causes.ts` reads only the current state, so saves don't change.
- **Choice audit.** Story rewrites are data changes to `events.json` and `storyTemplates.ts`, gated by `tests/choices.test.ts`.

**Tech stack:** React 19, erasable TypeScript, Vite, the Node test runner, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-09-choices-and-causes-design.md`

## Global constraints

- Static site only. Use erasable TypeScript, and import local files with their extension. Keep React out of `src/data` and `src/sim`.
- Edit `events.json` by script with `json.dump(..., indent=1, ensure_ascii=False)`.
- The interface is phone-only. Use sentence case and plain words.
- No save change: `Story.gift` lives in story data, which isn't saved.
- Never show a number for discipline, karma or stress to the player: not on cards, previews, the profile, project objectives, goal details or help text.
- Before calling it done: `npm test` (3 times), `npm run build` and `npm run test:browser`.
- Commit at the end of each task on branch `choices-and-causes`. Don't push or merge.

## Review focus

1. **A hidden stat at a band edge.** For example, karma exactly 75 or stress exactly 80 must show the word that matches the rule ("Well loved", "Burning out"). Test in Task 1.
2. **An action that changes only hidden stats.** Its preview shows nothing, and its result card lists no stat at all, not a hidden one. Test in Task 1.
3. **A world event that touches the player but has ended this year.** Its cause line must not appear. Test in Task 2.
4. **A story where two choices have identical effects.** This isn't "dominated" by the strict rule, but it's still a meaningless choice. The audit test flags it too. Test in Task 3.
5. **An old save with "A kind heart" at stage 3 (karma 95).** It still reads stage 3 at karma 90 or more, and it doesn't lose a stage that was already rewarded. Goal `best` keeps the highest stage. Test in Task 1.

---

### Task 1: Quieter numbers

**Files:**
- Create: `src/data/statWords.ts`
- Modify:
  - `src/sim/types.ts` (`visibleStats`, `hiddenStats`)
  - `src/ui/outcome.ts`
  - `src/ui/dialogs/ActionDialog.tsx`
  - `src/ui/components.tsx` (`StatCard`)
  - `src/ui/theme.ts` (`statHelp`)
  - `src/data/goals.ts`
  - the 18 hidden-stat objectives in `src/data/work/`
  - `src/ui/work.tsx` (the burnout line)
  - `tests/browser/play.spec.ts`
- Test: `tests/quiet.test.ts`

**Interfaces:**
- Produces:
  - `visibleStats: readonly Stat[]`: happiness, health, smarts and looks.
  - `hiddenStats: readonly Stat[]`: discipline, karma and stress.
  - `statWord(stat: Stat, value: number): string`, for hidden stats only.
  - `statBands: Record<'discipline' | 'karma' | 'stress', {min: number; word: string}[]>`, ascending by `min`.

**Bands:**

| Stat | Bands |
| --- | --- |
| Discipline | 0 Easily distracted · 35 Scattered · 50 Steady · 66 Focused · 85 Iron-willed |
| Karma | 0 Cold-hearted · 26 Self-serving · 45 Decent · 60 Kind · 75 Well loved · 90 Saintly |
| Stress | 0 Calm · 25 Steady · 50 Tense · 71 Frazzled · 80 Burning out |

- [ ] **Step 1: Write the failing tests** in `tests/quiet.test.ts`:
  - **'every hidden value has one word'**
    - For each hidden stat and each value from 0 to 100, `statWord` returns a non-empty word.
    - Edges: `statWord('karma', 75) === 'Well loved'`, `statWord('karma', 74) === 'Kind'`, `statWord('karma', 25) === 'Cold-hearted'`, `statWord('stress', 80) === 'Burning out'`, `statWord('stress', 79) === 'Frazzled'`, `statWord('discipline', 66) === 'Focused'`.
  - **'result cards list only visible stats'**
    - Change every stat on a copy of a life by +5.
    - `changes(before, after)` labels include Happiness, Health, Smarts and Looks, but not Discipline, Karma or Stress.
    - A copy with only stress changed gives no stat change at all.
  - **'objectives never show a hidden number'**
    - For every objective in `kits` and field pools with `kind: 'stat'` and a hidden stat, the `text` has no digit.
    - Its `min` or `max` sits on a band edge: stress `max: 49`, discipline `min: 66`, karma `min: 60`.
  - **'a kind heart counts by karma words'**
    - Stages are reached at karma 60, 75 and 90.
    - The detail at karma 72 is `'Kind · Next: Well loved'`, with no digits.
    - A goal whose `best` is 3 and whose karma is 92 still reads stage 3.

- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/quiet.test.ts`. Expected: it fails because `src/data/statWords.ts` doesn't exist.

- [ ] **Step 3: Implement.**
  - Add the bands and `statWord`.
  - `changes()` loops over `visibleStats`.
  - `previewText` filters to `visibleStats`.
  - `StatCard` for a hidden stat shows the word as text. There's no `Meter`; screen readers hear "Karma: Kind".
  - Rewrite `statHelp` for the hidden three in words without numbers:
    - discipline: "Focused or better: grades improve each year and work goes further. Steady or better helps club training."
    - karma: "Well loved or better makes people warm to you faster; cold-hearted, slower. Kinder lives meet more hopeful stories, and harder ones more hard stories. Fades toward decent over time."
    - stress: "Frazzled costs an adult energy and can start to wear down your health; burning out hurts your work. Eases toward steady each year."
  - Goals: `karma = [60, 75, 90]`, with the detail in words through `statWord`.
  - Objectives: move them to the band edges and reword in band words, e.g. "Calm in the weeds: stay steady or calmer".
  - The burnout line in `work.tsx` reads "🔥 Burning out: −1 work per press until your stress eases".
  - Browser test: the profile dialog contains a karma word from the bands and has 4 meters inside `.all-stats`.

- [ ] **Step 4: Run** `npm test` and `npx playwright test tests/browser/play.spec.ts --project=mobile`. Expected: all pass.

- [ ] **Step 5: Commit** "Show discipline, karma and stress as words".

### Task 2: Causes on the year's card

**Files:**
- Create: `src/sim/causes.ts`
- Modify: `src/ui/dialogs/DecisionDialog.tsx` and `src/app/App.tsx` (the plain age-up card)
- Test: `tests/causes.test.ts`

**Interfaces:**
- Consumes:
  - From `world.ts`: `worldCost`, `touches`, `inBoom`, and the active events.
  - From `setbacks.ts`: `inDownturn`.
  - `findWorldKind` and `lightEffect`.
- Produces: `yearCauses(l: Life): {emoji: string; title: string; text: string}[]`, with `title` 'Why' on the first line only. The card shows these as titled lines.

**Rules:**
- **World events touching the player:** at most 3 lines, harmful ones first.
  - A harmful pair event: "💸 Prices up 10%: the war between {a} and {b}". Use kind nouns: war, recession, disaster, unrest, currency crisis, pandemic.
  - A helpful one: "🏷️ Prices down 10%: …" for alliance, bumper, celebration, strong currency, breakthrough.
  - A boom has no price line. It gives "📈 Bigger bonuses: a boom in {place or country}".
- **A downturn without a boom:** "📉 Smaller bonuses: a recession".
- **Burnout:** with a job and stress of 80 or more, "🔥 Less done at work: you're burning out".
- At most 5 lines. The text never contains "stress", "karma" or "discipline" next to a digit.
- Shown after the year's events on the first story's result card (not `isSecondStory`) and on the plain age-up card.

- [ ] **Step 1: Write the failing tests:**
  - **'a war at home shows why prices rose'**
    - `startEvent(l, 'war', [l.country, 'Chile'])`.
    - A line contains "Prices up 10%" and both countries' names.
  - **'distant and ended events say nothing'**
    - A war between two other countries gives no line.
    - So does a home war whose `ends` is this year (Review focus 3).
  - **'economy and burnout lines'**
    - A touching recession plus `downturn > 0` gives "Smaller bonuses".
    - A touching boom gives "Bigger bonuses" and no "Smaller bonuses".
    - A job with stress 85 gives "burning out".
    - With no job, there's no burnout line.
  - **'at most five lines, no hidden numbers'**
    - Start 6 touching events of mixed kinds.
    - There are 5 lines or fewer, and none matches `/(stress|karma|discipline)\D{0,3}\d/i`.

- [ ] **Step 2: Watch them fail.** Expected: `src/sim/causes.ts` is missing.

- [ ] **Step 3: Implement** `yearCauses` and add it to both cards.

- [ ] **Step 4: Run** `npm test`, then `npx playwright test --project=mobile`. Expected: all pass.

- [ ] **Step 5: Commit** "Say why the year went as it did".

### Task 3: The choice audit

**Files:**
- Modify:
  - `src/sim/types.ts` (`Story.gift?: boolean`)
  - `src/sim/director.ts` (export `choiceNet = net`)
  - `src/data/events.json`
  - `src/data/storyTemplates.ts`
- Scratch: audit and karma simulation scripts in the session scratchpad.
- Test: `tests/choices.test.ts`

**Interfaces:**
- Produces:
  - `choiceNet(e: Effects): number`
  - `Story.gift`

**Definitions** (the same in the test and the script):
- **Effect vector:**
  - happiness, health, smarts, looks, discipline, karma, fame, popularity, money, bond and performance, as given.
  - Stress negated.
- **Dominated:** another choice in the story is ≥ on every count and > on one, or the two vectors are identical (Review focus 4).
- **All-upside choice:** no negative value in the vector.
- **Free story:** every choice is all-upside.

- [ ] **Step 1: Write the failing tests** in `tests/choices.test.ts`:
  - **'no story has a choice that is never worth picking'**
    - No story in `stories` or `storyTemplates` has a dominated choice. The message lists the ids.
  - **'free stories are marked gifts, and gifts are rare'**
    - Every free story has `gift: true`.
    - Gifts are at most 15% of `stories`, and separately at most 15% of `storyTemplates`.
  - **'kindness is not always best'**
    - Among stories whose choices differ in karma, the kindest choice also has the highest `choiceNet` in at most half.
  - **'moods and intensities hold'**
    - Count `storyTraits` over `stories`: hopeful 185, mixed 79, hard 78; everyday 156, notable 114, dramatic 72.
    - Every story the audit changes pins its pre-audit `mood` and `intensity` in the JSON.

- [ ] **Step 2: Watch them fail.** Expected: 40 dominated, 149 free stories, and the kindest choice best in 107 of 159.

- [ ] **Step 3: Rewrite.**
  - Use a scratch script that lists the failing ids by category.
  - Rewrite each story's choices by hand so each gives something and costs something that fits its text. Edit the outcome text too where the new cost needs saying.
  - Pin the pre-audit `mood`/`intensity` on each story you touch.
  - Mark a few true joys as `gift`.
  - Work in batches by category, rerunning the test after each.
  - Then the templates.

- [ ] **Step 4: Karma simulation.**
  - Scratch script: 200 lives each of a kind bot (always picks the highest-karma choice, ties broken by `choiceNet`) and a selfish bot (lowest karma).
  - Shared policy for both bots:
    - At 18, take the best-paying job they qualify for.
    - Pick a random goal other than 'A kind heart' and 'Living to 100'.
    - Press the job's work action until energy runs out each year.
    - Age up and decide until death.
  - Targets:
    - Kind lives have a higher mean bond with living people and higher mean happiness.
    - Selfish lives have higher mean money or mean career level.
    - Goal completion (stage 3) is within 10 percentage points.
  - Tune choice effects (and `karmaTilt` only if needed), logging each change as a ruling.

- [ ] **Step 5: Run** `npm test` 3 times. Expected: green. Then commit "Make every story choice cost something".

### Task 4: Docs and checks

**Files:** `README.md`, `CLAUDE.md`

- [ ] **Step 1: Update `README.md`.**
  - Play:
    - Which stats show numbers and which show words.
    - The "Why" lines.
    - Choices have costs.
    - Replace the stat numbers in the Play bullets for discipline, karma and stress with words.
  - Adding content: `gift`, the choice rules, and stat words.
  - Development log: one new entry.
- [ ] **Step 2: Update `CLAUDE.md` Stories.**
  - Choices must not be dominated.
  - Stories where every choice is free need `gift`, and gifts stay at or below 15%.
  - Pin `mood`/`intensity` when you change a story's effects.
  - Never show a number for a hidden stat (`visibleStats`).
- [ ] **Step 3: Run** `npm test` 3 times, `npm run build` and `npm run test:browser`. Expected: all green. Commit "Document choices, causes and stat words".
