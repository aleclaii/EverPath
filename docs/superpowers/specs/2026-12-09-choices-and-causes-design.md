# Choices with costs, causes on the card, and quieter numbers

Date: 2026-12-09. Status: approved approaches (A for causes, A for the audit, words in the profile).
Follows the regional world branch: build only after `regional-world` is merged into `main`,
because both change `src/data/events.json`.

## Why

A design review against Sylvester's principles (memory: design-principles) found three gaps:

- **Meaningful decisions.** In `events.json`, 149 of 342 stories give choices that are all upside,
  40 have a choice another beats on every count, and when choices differ in karma the kindest is
  also the best overall in 107 of 159. Kindness is close to a dominant strategy, more so now that
  karma tilts which stories come up (`karmaTilt` in `src/sim/director.ts`).
- **Clarity.** The world now raises prices and changes bonuses, and recessions, burnout and reviews
  change a year, but the age-up card never says why.
- **Clutter and intrigue.** The owner wants fewer numbers: only happiness, health, smarts and looks
  show their changes. Discipline, karma and stress keep working, unseen, which adds mystery and
  lets a choice carry a cost the player feels rather than reads.

## Goals

1. Story choices trade one thing for another. No choice is beaten on every count, every story has a
   choice with a cost (except marked gifts), and kindness costs something real. A free choice beside
   costlier, richer ones is a fair trade and is allowed.
2. The age-up result card says why the year went as it did, where a rule caused it.
3. Only the four visible stats show numeric changes anywhere. The other three appear as words.

## Non-goals

- The lifelike people system (next design, after this ships).
- New stories. The audit rewrites existing choices; it doesn't add stories.
- Changing the rules that read stats (thresholds, energy, burnout) beyond the karma tuning below.

## Anti-goals

- Bland, formula costs ("−2 stress" pasted onto every choice). Costs must fit the story's fiction.
- Hiding so much that players can't tell why they burned out or why people warm to them slowly.
  The words in the profile and the causes on the card are there to keep that direction.
- A grim game. Pure good moments stay, in a small share.

## Decisions

### 1. Quieter numbers

- One list in `src/sim/types.ts` (or beside `statNames`): `visibleStats = ['happiness', 'health', 'smarts', 'looks']`,
  and `hiddenStats` the other three.
- `changes()` in `src/ui/outcome.ts` lists only visible stats. Money, grades, popularity, energy,
  work changes, people's bonds, goals and achievements are not stats and stay as they are.
- The activity preview (`previewText` in `src/ui/dialogs/ActionDialog.tsx`) shows only visible stats.
  If an action changes only hidden stats, it shows nothing (as for no stats today).
- The profile (`src/ui/dialogs/InfoDialogs.tsx`) shows the visible four as today (bar and number) and
  the hidden three as a word, no bar and no number. Bands line up with the thresholds rules read,
  so a word change means something changed in play:
  - Discipline: below 35 Easily distracted, 35–49 Scattered, 50–65 Steady, 66–84 Focused, 85+ Iron-willed.
  - Karma: 25 or less Cold-hearted, 26–44 Self-serving, 45–59 Decent, 60–74 Kind, 75–89 Well loved, 90+ Saintly.
  - Stress: below 25 Calm, 25–49 Steady, 50–70 Tense, 71–79 Frazzled, 80+ Burning out.
  The words live with the stat data so tests can check every value 0–100 maps to one band.
  Two rules fall inside a band and stay that way (builder's call): stress over 75 starts to wear down
  health inside Frazzled, and discipline over 60 helps club training inside Steady. The help text
  words them loosely ("frazzled can start to wear down your health").
- `statHelp` in `src/ui/theme.ts` for the hidden three is rewritten in words without numbers
  ("When you're frazzled, you have less energy; burning out hurts your work"). The visible four keep theirs.
- Screen readers hear the word, the same as sighted players. Nothing is hidden in the markup.
- Anywhere else that shows a hidden stat as a number (achievement text, journal text) is found by
  search and changed to words or left out.
- **"A kind heart" goal:** its stages move from karma 70/85/95 to the band edges 60/75/90 (Kind,
  Well loved, Saintly), and its detail reads "Kind · Next: Well loved" instead of numbers.
- **Work-project bonus objectives on hidden stats** (18 in the kits under `src/data/work/kits/`)
  move to band edges and are worded with band words, so the card never shows a hidden number:
  stress 40/45/50 or less → "steady or calmer" (49 or less); discipline 60/65/70 or more →
  "focused or better" (66 or more); karma 55/60 or more → "kind or better" (60 or more). Text
  example: "Calm in the weeds: stay steady or calmer". A test checks no objective text contains a
  number for a hidden stat.

### 2. Causes on the age-up card (approach A: worked out when shown)

- New `yearCauses(l: Life): {emoji: string; text: string}[]` in `src/sim/causes.ts`, reading state
  only, with no save changes. They show as a "Why" group after the year's events, wherever the
  year's events show: on the result card of the year's first story (`DecisionDialog`, which already
  lists the year's events, since `advance()` picks a story nearly every year) and on the plain
  age-up card when no story comes up. Never on a tone's second story or on action cards.
- Causes it reports when they hold this year:
  - Each world event touching the player with a light effect, by name: "Prices up 10%: the war
    between Canada and Chile", "Prices down 10%: a strong currency in Canada". The total uses
    `worldCost(l)`; one line per event, at most three.
  - Downturn: "Smaller bonuses: a recession" (and its cause if a world event started it, when
    known from the touching events; otherwise just "a recession").
  - Boom: "Bigger bonuses: a boom in {place}".
  - Burnout: "Less done at work: you're burning out" when stress is 80 or more and the player has a job.
  - Low energy reasons already shown by the energy budget are not repeated.
  - Setbacks this year (laid off, passed over, poor review) are already journal lines; not repeated.
- Wording names hidden stats only by their words ("you're burning out"), never a number.
- Order: world first, then economy, then personal. At most five lines.

### 3. Choice audit (approach A: hand-rewrite, test as gate)

- A script (kept in `scripts/` only if useful later, else scratch) lists weak stories:
  all-upside (every choice has no negative effect and no stress) and dominated (a choice another
  beats or ties on every count, with stress counted against).
- Rewrite those stories' choices by hand, in batches by category, so each choice gives something
  and costs something that fits the fiction. Hidden stats are good costs: a kind choice may quietly
  cost stress, money or discipline; a selfish one may quietly cost karma.
- Pure good moments may stay all-upside, in at most 15% of stories, marked `"gift": true` on the
  story so the rule is explicit. Gifts must not be dominated either.
- Tests in `tests/choices.test.ts`:
  - No story has a dominated choice.
  - All-upside stories are marked `gift`, and gifts are at most 15% of stories.
  - When choices differ in karma, the kindest is also the best overall (by the director's `net`)
    in at most half of those stories.
- **Labels stay put.** Every rewritten story pins its current `mood` and `intensity` (as computed
  before the rewrite) in the JSON, so adding costs doesn't shift the director's tone balance or
  `karmaTilt`. `tests/director.test.ts` stays green unchanged.
- **Generated templates are in scope.** `src/data/storyTemplates.ts` follows the same rules: no
  dominated choice, all-upside only when marked `gift`, gifts at most 15% of templates (counted
  apart from events.json).
- Karma tuning by simulation: 200 lives each of an always-kindest-choice player and an
  always-least-kind player. Both bots follow one fixed policy besides their story choices: at 18
  they take the best-paying job they qualify for, they pick a random life goal other than "A kind
  heart" and "Living to 100", they press their job's work action until energy runs out each year,
  and a life ends at death. Targets: kind lives end with higher average bonds and happiness;
  selfish lives end with more money or career level; goal completion within 10 percentage points
  of each other. Adjust choice effects (and `karmaTilt` strength only if needed). Each change is
  logged in the plan's ledger.
- `Story` gains `gift?: boolean`; `src/sim/types.ts` and README's "Adding content" say what it means.
  No save change: stories aren't saved.

## Constraints

- Static site, erasable TypeScript, the project's checks (`npm test`, `npm run build`,
  `npm run test:browser`). Phone-only layout, sentence case, plain words.
- `events.json` edited by script keeps 1-space indentation and real Unicode.
- Browser test (`tests/browser/play.spec.ts`) checks the profile's words and that a result card
  doesn't list a hidden stat.

## Left to the builder

- Exact cause wording beyond the examples; emoji for each cause.
- Batch order of the audit and how the scratch script reports.
- Which choice in a story gets which cost, within the fiction.
