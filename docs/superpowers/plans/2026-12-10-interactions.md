# Interactions That Land Differently Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every interaction with a person lands on a 0–100 bar that sizes its effect, with role-specific sets, flirting and seducing, two-bar intimacy and a gift picker, all from one data catalog.

**Architecture:** Interactions become entries in `src/data/interactions/`, bound by one function in `src/sim/interact.ts` that scores them (`landing`), scales their effects (`strength`) and leaves bars for the result card through a side channel (`src/sim/bars.ts`). Romance, intimacy and gifts are small sim modules on top (`romance.ts`, `intimacy.ts`, `gifts.ts`). The UI gains stacked bars on the result card, a gift picker and known-person offers in the candidate popup.

**Tech Stack:** React 19, erasable TypeScript, Vite, Node's test runner (`node --experimental-strip-types --test`), Playwright.

**Spec:** `docs/superpowers/specs/2026-12-10-interactions-design.md` (read it before your task; it is the authority).

**Base:** branch `people-engine` after its final-review fix wave. That wave added target-age gates and other fixes to the people interactions in `src/sim/actions/people.ts`; Task 2 moves them with those gates intact.

## Global Constraints

- Static site; phone-only layout; square corners except popups (`.modal`, the event card and its tag, change chips, choice buttons) and true circles.
- Everything original: no other game's names, labels, item names, art or text. Gift items never name real people, brands or products.
- Romance between an adult and a minor, with family, or with a school teacher is never offered.
- Intimacy text is warm, a little playful, about mood and closeness, and never describes bodies or acts.
- No single best interaction: hostile options give the player something (stress relief, a laugh, standing), and warm options can backfire.
- Hidden stats (discipline, karma, stress) never show as numbers. They may feed scores.
- Every interaction has an emoji. New headings, bar labels and dialog titles get `labelEmoji` entries in `src/ui/theme.ts`. Every action ends with a result card (`show(outcome, true)` with `changes(before, after)`).
- Existing interaction ids keep working: limits are keyed by id, and tests and the browser test press some by name.
- Limits: 3 effective uses a year per person by default; flirt and seduce once a year per person. Adults spend 1 energy per effective use; `bind()` already handles this.
- Bands: low 0–39, middle 40–74, high 75–100. Bar labels: warm "How it went" (green, tone `good`), hostile "How hard it hit" (red, tone `harm`), fight "Damage" (red), intimacy "You" and the person's first name (green).
- Text slots `{first}`, `{name}`, `{they}`, `{They}`, `{them}`, `{their}` are filled by `fillPerson` (`src/sim/agenda.ts`). Copy is in sentence case, in Everpath's plain voice.
- Erasable TypeScript only; imports with extensions; `lib` is ES2022 (no `toReversed`/`findLast`); `noUnusedLocals` and `noUnusedParameters`.
- `src/data` holds content and `src/sim` holds rules; no React in either. Catalog entries may hold small functions. Effect logic longer than a few lines lives in sim helpers, mainly `src/sim/actions/people.ts`.
- Save: the version stays 12, which never reached `main`. The only shape change is the optional `Candidate.via`; validation accepts it. README's Saving section stays at 12.
- Tests that press scored interactions pin `Math.random`. At 0.5 the spread is zero (`roll(-20, 20)` gives 0, and `chance(p)` is true only when p > 0.5). Set the inputs, recompute exact numbers from the formulas below, and never loosen an assertion to "it changed".
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Stage files by name.
- Before a task is done, run `npm test`, `npm run build` and, in this worktree, `npx playwright test -c playwright.local.config.ts`.

## Review Focus

1. **A known person is gone by the time the player answers an offer.** They died, lost contact, or the offer came back after a reload. Expected: the answer says they're no longer around, with no crash, no duplicate person and no stray bars. Tested in Task 5.
2. **One person holds two roles at once.** For example a coworker who is the player's partner, a classmate who is a friend, or an ex who is a colleague. Expected: one page, no duplicate ids, and each set offered once. Covered by the Task 3 sweep, plus a coworker-partner test in Task 7.
3. **The gift picker when the player is broke, out of energy, or past the gift limit.** Expected: unaffordable items are greyed with their price reason; the free item still works until energy or the limit runs out; picks after the limit change nothing and cost nothing. Tested in Task 4.
4. **Extreme inputs.** Stats and bonds at 0 and 100, a person at happiness 0, and every personality. Expected: scores stay whole numbers from 0 to 100, and bond changes stay within each entry's range. Tested in Task 2.
5. **Partners from older saves.** They have no "Started dating you" timeline entry and no `marriedAt`. Expected: the anniversary is still offered. A pending stranger candidate without `via` still loads and answers as before. Tested in Tasks 5 and 7.

---

## File map

| File | Responsibility |
| --- | --- |
| `src/sim/bars.ts` (new) | `Bar` type and the side channel the result card reads |
| `src/data/interactions/types.ts` (new) | `InteractionEntry` and its parts |
| `src/data/interactions/{everyone,romance,partner,family,school,work,dream}.ts` (new) | The entries, one file per area |
| `src/data/interactions/index.ts` (new) | `catalog`, every entry in page order |
| `src/sim/interact.ts` (new) | Scoring, scaling, offering and binding entries |
| `src/sim/romance.ts` (new) | Who romance is offered with, known-person offers, time together |
| `src/sim/intimacy.ts` (new), `src/data/intimacy.ts` (new) | The two enjoyment bars and their lines |
| `src/data/gifts.ts` (new), `src/sim/gifts.ts` (new) | Gift items; the yearly picker and gift actions |
| `src/ui/dialogs/GiftDialog.tsx` (new) | The gift picker popup |
| `src/sim/actions/relationships.ts` | Section actions (meet, date, hookup, adopt); `interactions()` delegates to the catalog |
| `src/sim/actions/people.ts` | Helpers the entries call (plans, favors, introductions, dream help) |
| `src/sim/dating.ts`, `src/sim/fights.ts`, `src/sim/school.ts` | Known-person offers, bars from fights, university classes |
| `src/ui/outcome.ts`, `src/ui/EventCard.tsx`, `src/ui/dialogs/ActionDialog.tsx`, `src/ui/dialogs/CandidateDialog.tsx` | Bars and the bond chip on cards; offers |

---

### Task 1: Bars on result cards

**Files:**
- Create: `src/sim/bars.ts`, `tests/bars.test.ts`
- Modify: `src/sim/fights.ts`, `src/sim/actions/action.ts`, `src/ui/outcome.ts`, `src/ui/EventCard.tsx`, `src/ui/components.tsx`, `src/ui/dialogs/ActionDialog.tsx`, `src/ui/theme.ts`, `src/styles/base.css`, `src/styles/panels.css`, `tests/fights.test.ts`

**Interfaces:**
- Produces in `src/sim/bars.ts`: `export interface Bar {label: string; value: number; tone: 'good' | 'harm'}`; `putBars(...bars: Bar[]): void` (appends); `takeBars(): Bar[]` (returns what's waiting and clears it); `clearBars(): void`.
- `Outcome.bars?: Bar[]` replaces `Outcome.damage`.
- `bondChange(before: Life, after: Life, personId: string): Change | null` in `src/ui/outcome.ts`: emoji `❤️`, label `Bond`, signed amount. It returns null when the bond didn't change, or when the person is the current boss, because `workChanges` already adds a Boss chip.
- `MeterTone` gains `'good'`, a green distinct from `bond` (`.meter.good` in base.css), readable on the card.
- `fights.ts`: a physical fight calls `putBars({label: 'Damage', value: damage, tone: 'harm'})`. `takeDamage` and `lastDamage` go away.
- `bind()`'s `perform()` calls `clearBars()` first, before anything else, so a stale bar can never reach a card.

- [ ] **Step 1: Write the failing tests** in `tests/bars.test.ts`:
  - `bars wait for the card and are read once`: `putBars(b)`; `takeBars()` deep-equals `[b]`; a second `takeBars()` deep-equals `[]`.
  - `a physical fight leaves one red Damage bar`: force a physical squabble (copy the setup from `tests/fights.test.ts`); `takeBars().map(b => [b.label, b.tone])` deep-equals `[['Damage', 'harm']]`; the value equals the fight's `damage`.
  - `every action clears stale bars before it runs`: `putBars({label: 'Stale', value: 1, tone: 'good'})`, perform `visit` on a friend, then `takeBars()` deep-equals `[]`.
  - `the card names a bond change, except the boss's`: `bondChange` returns `{emoji: '❤️', label: 'Bond', amount: '+5', good: true}` for a friend whose bond rose 5, null for no change, and null for the boss.
- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/bars.test.ts`. Expected: FAIL (module `../src/sim/bars.ts` not found).
- [ ] **Step 3: Implement.**
  - `EventCard` draws `o.bars` stacked above the change chips, one row each: `<Label text={b.label} emoji={emojiFor(b.label) || '💗'} />` (a first name has no entry and gets 💗) and `<Meter label={b.label} value={b.value} tone={b.tone === 'good' ? 'good' : 'damage'} number />`.
  - `.event-bars` replaces `.event-damage` in panels.css.
  - `ActionDialog` reads `takeBars()` right after `update()`, puts the bars on the card, and adds `bondChange(l, next, personId)` to the chips when `personId` is set.
  - Add `labelEmoji` entries for `How it went`, `How hard it hit`, `You`, `Damage` and `Bond`.
  - Switch `tests/fights.test.ts` from `takeDamage` to `takeBars`.
- [ ] **Step 4: Run** the file, then `npm test`, `npm run build` and the browser tests. Expected: all pass.
- [ ] **Step 5: Commit** "Show bars on result cards".

---

### Task 2: The catalog and the scorer, with no change in behavior

**Files:**
- Create: `src/data/interactions/types.ts`, `everyone.ts`, `family.ts`, `school.ts`, `work.ts`, `partner.ts`, `dream.ts`, `index.ts`; `src/sim/interact.ts`; `tests/interact.test.ts`
- Modify:
  - `src/sim/actions/relationships.ts`: keeps `relationshipActions`; `interactions(l, p)` returns `catalogActions(l, p)`; `warmth` moves to interact.ts and is re-exported here.
  - `src/sim/actions/people.ts`: keeps and exports the helpers the entries call (`askAboutPlans`, `closestOther`, `interestLine`, `wealthStep`, `coachSkill`, `mostHelpful`, `starTrack`, `introductionFor` and any the fix wave added). It no longer builds lists.
  - `src/sim/agenda.ts`: `fillPerson` also fills `{They}`.

**Interfaces (produced; later tasks use these names exactly):**

```ts
// src/data/interactions/types.ts
export type Tone = 'warm' | 'hostile'
export type Band = 'low' | 'middle' | 'high'
export type Group = 'Work' | 'Love life' | 'Romance' | 'Family' | 'School' | 'Relationships' | 'Their dream' | 'Conflict'
export type PerPerson<T> = T | ((l: Life, p: Person) => T)

/** What moves the bar. Stats and bond are the most they add at 100 (and take away at 0); the rest are flat amounts. */
export interface Weights {
  looks?: number; smarts?: number; karma?: number; discipline?: number; stress?: number; health?: number // the player's
  bond?: number   // the person's bond with the player
  mood?: number   // the person's happiness
  traits?: Partial<Record<string, number>> // by the person's personality
  taken?: number  // when taken(l, p)
  memories?: Partial<Record<string, number>> // when the person remembers it
  extra?: (l: Life, p: Person) => number
  spread?: number // ± random spread, default 20
}

export interface Ctx {l: Life; p: Person; score: number | null; band: Band | null; strength: number; cost: number}

export interface InteractionEntry {
  id: string
  emoji: string
  name: PerPerson<string>
  description: PerPerson<string>
  group: Group
  roles?: readonly Role[]                  // every role when missing
  playerAge?: readonly [number, number]    // inclusive
  personAge?: readonly [number, number]
  when?: (l: Life, p: Person) => boolean
  lostContact?: true                       // offered only while contact is lost (Reconnect); every other entry needs contact
  tone?: Tone                              // missing: a fixed effect and no bar
  score?: Weights
  bond: PerPerson<number>                  // at full strength (a score of 75), or the fixed change
  effects?: Effects                        // the player's changes (see scaling rules)
  cost?: PerPerson<number>
  locked?: (l: Life, p: Person) => string  // why it can't be used now, or ''
  limit?: number
  key?: PerPerson<string>                  // default `${p.id}:${id}`
  opens?: 'gift'
  texts?: Record<Band, string>
  /** Extra consequences. A returned string is the card's whole text; otherwise the band text (or the fixed default) is used. */
  run?: (c: Ctx) => string | void
}
```

```ts
// src/sim/interact.ts
export const groupOrder: Group[] // ['Work', 'Love life', 'Romance', 'Family', 'School', 'Relationships', 'Their dream', 'Conflict']
export function taken(l: Life, p: Person): boolean // love.status 'dating' or 'married' and love.partner !== l.name
export function landing(l: Life, p: Person, e: InteractionEntry): number
export function strength(score: number, tone: Tone): number
export function bandOf(score: number): Band // < 40 low, < 75 middle, else high
export function offered(l: Life, p: Person, e: InteractionEntry): boolean
export function bindEntry(l: Life, p: Person, e: InteractionEntry): Action
export function catalogActions(l: Life, p: Person): Action[] // [] when !p.alive or l.sentence; offered entries in catalog order
export function warmth(l: Life, p: Person): number // unchanged, moved
```

The scoring and scaling rules, which the signatures don't determine:

```ts
const defaults: Record<Tone, Weights> = {warm: {bond: 10, mood: 10, stress: -10}, hostile: {bond: 10, mood: -10}}
// landing: w = {...defaults[tone], ...e.score}
//   s = 50
//   + Σ w[stat] * (l.stats[stat] - 50) / 50   for looks, smarts, karma, discipline, stress, health
//   + w.bond * (p.bond - 50) / 50 + w.mood * (p.stats.happiness - 50) / 50
//   + (w.traits?.[p.trait] ?? 0) + (w.taken && taken(l, p) ? w.taken : 0)
//   + Σ w.memories[m] for each memory p has + (w.extra?.(l, p) ?? 0)
//   warm only: + 4 when p.trait === l.trait; − Math.round(20 * (100 - p.bond) / 100) when p remembers 'fought'
//   + roll(-spread, spread); return clamp(Math.round(s))
// strength(s, 'warm')    = s < 30 ? -0.3 + s * 0.8 / 30 : s < 75 ? 0.5 + (s - 30) / 90 : 1 + (s - 75) * 0.012
// strength(s, 'hostile') = s / 75
```

Applying an entry (in `bindEntry`'s `run`):
- **Bond:** `full = bond(l, p)`. With no tone, the change is `full + (full > 0 ? warmth(l, p) : 0)`. For a warm entry with `full <= 0` (the small cost of asking), it's `full`. Otherwise it's `Math.round(full * strength)`.
- **Mood:** as today, `applyEffects(l, {happiness: x >= 0 ? 2 : -3})`, where x is `full` for untoned entries and the scaled change otherwise.
- **Effects:** hostile entries scale every effect by `strength`. Warm and untoned entries apply `effects` as they are.
- **Bar:** a toned entry puts its bar, then `run` runs.
- **Text:** `run`'s string if it returns one; else `fillPerson(texts[band], p)`; else `` `${name} with ${p.name}. Your bond is now ${p.bond}%.` ``.
- **Cost:** evaluated once at bind time and passed to `run` as `c.cost`, so a run never recomputes a cost after `bind` charged it.

- [ ] **Step 1: Write the failing tests** in `tests/interact.test.ts`. Pin `Math.random` to 0.5 and use neutral inputs: player stats 50, bond 50, happiness 50, a different personality from the player.
  - `strength follows the bar`:
    - warm: `strength(0)` is −0.3, `strength(30)` 0.5, `strength(75)` 1, `strength(100)` within 1e-9 of 1.3;
    - hostile: `strength(60)` 0.8.
  - `bands split at 40 and 75`: 39 low; 40 and 74 middle; 75 high.
  - `landing starts at 50 and adds weighted inputs`:
    - a warm entry with `{}` gives 50;
    - `{looks: 20}` with looks 100 gives 70;
    - with looks 0 gives 30;
    - `traits: {Outgoing: 8}` on an Outgoing person gives 58;
    - `taken: -15` on a person dating someone else gives 35.
  - `a remembered fight weighs on warm scores and fades as the bond recovers`: remembers `fought` with bond 20 gives 28; with bond 80 gives 52.
  - `scores stay whole numbers from 0 to 100 at the extremes` (Review Focus 4). Use a synthetic entry with every weight at ±30, `extra` returning ±50, and spread 40. Cross stats 0/100, bond 0/100, happiness 0/100, every trait in `src/data/people.ts`, and `Math.random` 0 and 0.999. Every score is an integer in [0, 100].
  - `the catalog offers each id once on every page`: build an adult and a child player and one person per `Role` (groups as `tests/emoji.test.ts` sets them). `catalogActions` ids have no duplicates, and every entry has an emoji and a non-empty name.
- [ ] **Step 2: Run** `node --experimental-strip-types --test tests/interact.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** types, `interact.ts` and the data files.
  - Move every interaction from `relationships.ts` and `people.ts` into the catalog as **untoned** entries, keeping each id, name, description, bond, cost, limit, key, gate and `run` behavior.
  - Use `PerPerson` functions where today's values depend on the person (advice's bond, confide's bond, split's name, lend's cost).
  - Catalog order is today's page order:
    1. work-help, work-collab, work-coffee, work-credit, boss-update, boss-pitch
    2. visit, gift, argue, apologize, befriend, study-together, extra-help
    3. play-sibling, prank, ask, marry, split, affair, distance
    4. comfort, celebrate, plans, advice, lend, favor, introduce, invite, confide, gossip, squabble
    5. the dream entries in their current order
    6. reconnect (`lostContact`)
  - Groups stay as today: `'Relationships'` for everything, `'Their dream'` for dream help.
- [ ] **Step 4: Run** `npm test`. Expected: the new tests pass, and **every existing test passes unchanged**. That is the proof of no behavior change. Then run `npm run build` and the browser tests.
- [ ] **Step 5: Commit** "Move interactions into a data catalog with a scorer".

---

### Task 3: The bar on today's interactions

**Files:**
- Modify: `src/data/interactions/*.ts`, `src/sim/actions/people.ts` (`askAboutPlans(l, p, band)`), `src/sim/interact.ts` (sort by `groupOrder`; journal category `'Relationships'` for every interaction), `src/ui/theme.ts` (`labelEmoji` for `Conflict` and `Love life`), `tests/browser/play.spec.ts`
- Update the existing tests that relied on fixed results: `tests/work.test.ts` (take credit, pitching an idea, progress update), `tests/early-game.test.ts` (befriend at bond 64, extra help), `tests/interactions.test.ts` (plans, confide, advice), plus any other that fails for the same reason.
- Create: `tests/interactions-sweep.test.ts`

**Interfaces:** Consumes Task 2's catalog types and `landing`/`strength`/`bandOf`, and Task 1's `takeBars`. `askAboutPlans(l: Life, p: Person, band: Band): string`.

What changes, entry by entry ("full" is the bond at a score of 75):

| Entry | Tone, full bond, weights | What the band does |
| --- | --- | --- |
| visit | warm 9 | texts |
| apologize | warm 6, traits {Compassionate: 8} | high: `forget(p, 'fought')` and they forgive you |
| befriend | warm 7 | unchanged: a bond of 65 or more makes them a Friend |
| study-together | warm 5 | `shiftGrades(l, Math.max(0, Math.round(2 * strength)))` |
| extra-help | warm 5 | weakest subject `+ Math.max(1, Math.round(10 * strength))` |
| work-help | warm 10 | today's stress +3 and karma +1 stay fixed |
| work-collab | warm 5 | today's `workOn` |
| work-coffee | warm 7, cost 5 | texts |
| boss-update | warm 6 | texts |
| boss-pitch | warm 6, smarts 20 | high: `job.points += 5` |
| play-sibling | warm 8 | texts |
| comfort | warm 9, traits {Compassionate: 6} | their happiness `+ Math.max(0, Math.round(8 * strength))` |
| celebrate | warm 9 | their happiness `+ Math.max(0, Math.round(4 * strength))` |
| plans | warm 2 | `askAboutPlans(l, p, band)`: low replaces today's failed `chance(p.bond / 100)` |
| advice | warm 5, traits {Patient: 12, Ambitious: 6}, extra −30 for a parent figure with a `proudOf` motive | texts: listened and thanked / nodded politely / bristled |
| favor | warm 0 | low replaces today's failed `chance(p.bond / 110)`; the rest as today |
| invite | warm 8, cost 40 | today's happiness +2 and stress −2 stay fixed |
| confide | warm 7 | low: today's leak branch if their karma is under 45, else kept but awkward; middle: kept safe; high: opened up, with a clue at bond 60+ |
| gossip | warm 6, karma −2 fixed | the other person's bond drops 6 **only on low**, when word gets back |
| ask | warm −3 | amount `score < 40 ? 0 : Math.round(30 * (p.wealth + 1) * (score - 40) / 60)`, through `transfer(l, amount, 'Family gift')` |
| argue | hostile −12, effects {stress: −6} | texts |
| prank | hostile −4, effects {happiness: 4} | texts |
| work-credit | hostile −15 | today's +8 points, karma −3 and `credit` memory stay fixed |

- Untoned, as today: lend, introduce, reconnect, distance, squabble, split, affair, marry (Task 7 reworks it) and the dream entries.
- Groups:
  - Work: work-*, boss-*
  - Love life: marry, split, affair
  - Family: ask, play-sibling, prank
  - School: befriend, study-together, extra-help
  - Conflict: argue, squabble, distance
  - Relationships: everything else, except dream help in Their dream.

- [ ] **Step 1: Write the failing tests**:
  - In `tests/interact.test.ts`:
    - `a warm interaction that lands badly costs a little bond and a great one gives more`. Visit at bond 0, happiness 0, stress 100 and `Math.random` 0: the bond goes down. At bond 100, happiness 100, stress 0 and `Math.random` 0.999: the bond goes up 12.
    - `a hostile interaction hits harder with a higher bar`: argue at random 0 versus 0.999 gives a bigger bond loss and more stress relief at 0.999.
    - `an apology that lands well clears a fight`.
    - `gossip reaches the other person only when it lands badly`.
    - `the bar goes to the card`: after visit, `takeBars()` holds one `How it went` bar with tone `good` and the score as its value.
  - In `tests/interactions-sweep.test.ts`: `every interaction gives readable text and sane bars for every role`.
    - Player ages 9 and 30; one person per `Role` at ages 3, 16, 40 and 80, with groups set as in `tests/emoji.test.ts`.
    - Use a fresh life per player and person pair, with money 100000.
    - For each offered action without `opens`, at `Math.random` 0.02, 0.5 and 0.98 (reset `l.thisYear` and energy between presses), `perform()`:
      - doesn't throw;
      - returns non-empty text with no `{` or `}`;
      - every bar from `takeBars()` has an integer value in [0, 100].
- [ ] **Step 2: Run** both files. Expected: FAIL (no bar, no forgiveness, gossip always reaches the other person).
- [ ] **Step 3: Implement** the table.
  - Update the listed existing tests by pinning `Math.random` (0.5, or 0/0.999 to choose a band) and setting inputs so each test still checks what it meant, with exact numbers recomputed from the formulas.
  - In `play.spec.ts`, after pressing Spend time together, expect `page.getByRole('meter', {name: 'How it went'})` on the result card.
- [ ] **Step 4: Run** `npm test`, `npm run build` and the browser tests. Expected: all pass.
- [ ] **Step 5: Commit** "Score interactions on a bar".

---

### Task 4: Compliments, insults and the gift picker

**Files:**
- Create: `src/data/gifts.ts`, `src/sim/gifts.ts`, `src/ui/dialogs/GiftDialog.tsx`, `tests/gifts.test.ts`
- Modify:
  - `src/data/interactions/everyone.ts`: compliment, brush-off and insult; the gift row gets `opens: 'gift'`.
  - `src/sim/actions/action.ts`: `opens` gains `'gift'` on `ActionSpec` and `Action`.
  - `src/app/navigation.ts`: `Dialog` gains `{kind: 'gift'; personId: string}`.
  - The dialog switch that renders dialogs: render `GiftDialog`.
  - `src/ui/pages/SubPages.tsx` `PersonActionsPage`: an action with `opens === 'gift'` opens the gift dialog.
  - `src/ui/theme.ts`: `labelEmoji` for the `Give a gift` title.
  - `tests/interact.test.ts`.

**Interfaces:**
- `src/data/gifts.ts`: `export type GiftTier = 'free' | 'small' | 'medium' | 'big' | 'splurge'`; `export interface Gift {id: string; name: string; emoji: string; tier: GiftTier; price: number; likes: string[]; minAge?: number; maxAge?: number}`; `export const gifts: Gift[]`.
  - `name` is sentence case with its article ("A hand-drawn card").
  - `likes` uses `AimFamily` names, aim ids, `Skill` names and personality names.
- `src/sim/gifts.ts`:
  - `likesOf(p: Person): Set<string>`: the family, id and `steer.skills` of their agenda's aim and of each interest, their personality, and every skill they have at 50 or more.
  - `giftChoices(l: Life, p: Person): Gift[]`: six gifts, 1 free, 1 small, 2 medium, 1 big and 1 splurge, all fitting `p.age`, in ascending price. Seeded with `seeded(\`${l.id}:${l.age}:${p.id}:gift\`)`, so the set holds all year and changes at age-up.
  - `giftActions(l: Life, p: Person): Action[]`: one per choice. Each is built from the catalog's `gift` entry with `id: 'gift:' + g.id`, the gift's name and emoji, `cost: g.price`, `key: \`${p.id}:gift\``, description `formatMoney(l, price)` or `Free`, and `score.extra` = 15 when `g.likes` meets `likesOf(p)` plus `Math.min(10, Math.round(g.price / 100))`. Bind it with `bindEntry`.
- The gift entry: warm, full bond 12, traits {Generous: 8}. The card text names the gift and gives a reaction by band. The row's own `run` gives the free gift, so code that performs it directly still works.
- The ledger names the gift (bind labels the charge with the action's name). This is a deliberate small difference from the spec's "Gift" label.
- New entries in `everyone.ts`:

| Entry | Who | Tone, full bond, weights, effects |
| --- | --- | --- |
| compliment "Compliment" | player 4+ | warm 6, smarts 5, traits {Outgoing: 8, Introverted: −4} |
| brush-off "Brush them off" | player 8+, person 5+ | hostile −5, effects {stress: −2}, group Conflict |
| insult "Insult" | player 8+, person 5+ | hostile −14, effects {stress: −5}, traits {Compassionate: 10, Patient: −10}, group Conflict |

- Gift data: at least 40 original gifts. For every recipient age in 1, 6, 12, 16, 30 and 70, every tier has at least 2 fitting gifts. Prices in game dollars: free $0, small $5–30, medium $35–150, big $180–700, splurge $800–2,500.

- [ ] **Step 1: Write the failing tests**:
  - In `tests/gifts.test.ts`:
    - `the picker offers six gifts from free to costly, the same all year`: six items; prices ascending; the first is 0; the same ids twice in a year; for some of 10 people the set changes after `l.age++`.
    - `gifts suit the person's age`: none outside `minAge`/`maxAge` for people aged 3, 15 and 40.
    - `every age gets a full picker`: the per-age and per-tier counts above.
    - `a gift they like lands better`: at `Math.random` 0.5, a fitting gift's bar is at least 15 above a non-fitting gift of the same price.
    - `giving spends the price and shares the gift limit`: a medium gift lowers money by its price. After 3 gifts a fourth changes neither money nor bond.
    - `the picker greys what the player can't afford, and the free gift still works` (Review Focus 3): with money 10, paid gifts carry a `You need …` reason and the free one carries none. Performing the free gift changes the bond. With adult energy at 0, every gift carries the energy reason.
  - In `tests/interact.test.ts`:
    - `compliments please Outgoing people more than Introverted ones`: 12 apart at random 0.5.
    - `an insult relieves stress and hurts more the harder it hits`.
    - `brushing off and insulting need some age on both sides`.
- [ ] **Step 2: Run** both files. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `GiftDialog` is a `Modal` titled `Give a gift`, with "For {name}." and the year's remaining uses, then `ActionList` of `giftActions`.
  - Choosing a greyed gift does nothing.
  - Choosing a gift performs it on the save copy inside `update()` (find the person by id there), then shows the result card with `takeBars()`, `changes` and `bondChange`.
- [ ] **Step 4: Run** `npm test`, `npm run build` and the browser tests. Expected: all pass.
- [ ] **Step 5: Commit** "Add compliments, insults and a gift picker".

---

### Task 5: Flirting and seducing

**Files:**
- Create: `src/sim/romance.ts`, `src/data/interactions/romance.ts`, `tests/romance.test.ts`
- Modify:
  - `src/sim/types.ts`: `Candidate.via`.
  - `src/sim/validation.ts`.
  - `src/sim/dating.ts`: accept and pass handle known people.
  - `src/data/interactions/index.ts`.
  - `src/app/navigation.ts`: the candidate dialog gains `bars?: Bar[]`.
  - `src/ui/dialogs/ActionDialog.tsx`: passes `takeBars()` to the candidate dialog.
  - `src/ui/dialogs/CandidateDialog.tsx`.
  - `src/ui/theme.ts`: `Romance`, `A spark`, `Asked out`.
  - `tests/dating.test.ts`.

**Interfaces:**
- `export interface Candidate {kind: 'date' | 'hookup'; person: Person; via?: 'flirt' | 'seduce'}`. `via` is set only for someone the player already knows. `person` is then a copy, and the real person is found in `l.family` by id. Validation accepts a missing `via` or `'flirt'`/`'seduce'`.
- `src/sim/romance.ts`:
  - `export const familyRoles: Role[]`: Mother, Father, Parent, Grandparent, Great-grandparent, Aunt, Uncle, Cousin, Sibling, Half-sibling, Stepsibling, Stepparent, Niece or nephew, Child and Grandchild.
  - `romanceOk(l, p): boolean`.
  - `offerTo(l: Life, p: Person, kind: Candidate['kind'], via: 'flirt' | 'seduce'): void`.
- `romanceOk` is true only when all of these hold (the player's own Partner and Spouse are left out; they get the Love life set):
  - `p.alive && p.contact`;
  - `!familyRoles.includes(p.role) && !partnerRoles.includes(p.role)`;
  - `(p.role !== 'Teacher' || (l.age >= 18 && !!l.enrolled))`;
  - either both are adults (`l.age >= 18 && p.age >= 18`) with `p.age` inside `candidateAges(l.age)`, or both are 13–17 and at most 2 years apart.
- Entries (group Romance, limit 1):

| Entry | Who | Weights | What the score does |
| --- | --- | --- | --- |
| flirt "Flirt" | `romanceOk` | warm 6; looks 25, bond 15, traits {Outgoing: 8, Introverted: −6, Impulsive: 4}, taken −15, memories {rebuffed: −10} | 90 or more: an adult player gets `offerTo(hookup)`; a teen gets `offerTo(date)` when neither has a partner, and nothing more otherwise |
| seduce "Seduce" | adult player and `romanceOk` | warm 8; looks 30, bond 10, traits {Impulsive: 10, Outgoing: 4, Introverted: −12, Patient: −4}, taken −20, memories {rebuffed: −10}, spread 30 | 75 or more: a date offer when the player has no partner, they aren't taken and their bond is 60+; otherwise a hookup offer. Under 40: their bond −6 more and `remember(p, 'rebuffed')` |

- Consequences for both:
  - **At work:** with `p.groups` including `'work'`, a job, and a score under 40, `chance((40 - score) / 80)` brings a complaint: `job.points = Math.max(0, job.points - 6)`, said on the card.
  - **Someone taken:** when the band isn't low and their partner (by name) is alive in `l.family`, `chance(0.3)` drops that partner's bond 8, said on the card.
- In `dating.ts`:
  - **Accept:** find the known person (`via` set) by id, alive and in contact. If they're gone, clear the candidate and return a line saying they're no longer around.
    - A date makes them Partner in place, dating the player, with a "Started dating you" timeline entry. Push them into `family` only when it's a stranger.
    - A hookup with a known person adds `remember(p, 'hookedUp')`. Task 6 adds the night's bars.
  - **Pass:** with `via === 'seduce'`, the known person's bond drops 3.
- `CandidateDialog`:
  - A `via` offer shows the live person's full sheet for either kind.
  - Wording: a hookup via flirt or seduce is titled `A spark`, with `🔥 Go with it` / `🌙 Not tonight`. A date offer is titled `Asked out`, with `💞 Say yes` / `👋 Not now`.
  - `bars` show at the top (Meter, tone `good`, `number`), and the result card after the answer carries them.

- [ ] **Step 1: Write the failing tests**:
  - In `tests/romance.test.ts`:
    - `romance is never offered across the age line, in the family, or with a school teacher`: players 30 with 17 and 15 with 18; Mother, Sibling, Cousin, Stepsibling and Child at adult ages; a Teacher when the player isn't enrolled. None offer flirt or seduce.
    - `romance is offered for a professor, teens close in age, after a fight and during a charge`:
      - player 20 at University with a Teacher aged 24: offered;
      - 15 with 16: offered; 15 with 18, and 14 with 17: not offered;
      - a person who remembers `fought`: offered; with `l.charge` set: offered.
    - `seduce is for adults only`.
    - `looks make a flirt land better`: at random 0.5, looks 90 and looks 20 bars differ by 35.
    - `being taken makes a flirt land worse`: 15 lower.
    - `a flirt at 90 or more brings a hookup offer from that person`: `l.candidate` is `{kind: 'hookup', via: 'flirt'}` with `person.id === p.id`, and the family size is unchanged.
    - `a teen's great flirt brings a date offer, never a hookup`.
    - `a strong seduce between two single people who like each other brings a date offer; otherwise a hookup`.
    - `a seduce that falls flat costs bond and is remembered`.
    - `accepting a known date makes them a partner in place`.
    - `declining a seduce costs a little bond; declining a flirt costs none`.
    - `an offer from someone who is gone by the answer passes quietly` (Review Focus 1): mark the person dead, or remove them, before `acceptCandidate`. No throw, the candidate is cleared, the family size is unchanged, and the text is non-empty.
    - `flirting badly with a coworker can bring a complaint`.
  - In `tests/dating.test.ts`:
    - `a stranger candidate without via still validates and answers as before` (Review Focus 5).
    - `validation rejects an unknown via`.
- [ ] **Step 2: Run** both files. Expected: FAIL.
- [ ] **Step 3: Implement** as above.
- [ ] **Step 4: Run** `npm test`, `npm run build` and the browser tests. Expected: all pass.
- [ ] **Step 5: Commit** "Add flirting and seducing".

---

### Task 6: Two bars for intimacy

**Files:**
- Create: `src/sim/intimacy.ts`, `src/data/intimacy.ts`, `tests/intimacy.test.ts`
- Modify:
  - `src/sim/dating.ts`: hookups call `intimacy`; `cheatOn(l, partner, thrill = 8)`.
  - `src/data/interactions/partner.ts`: make-love.
  - `src/ui/dialogs/CandidateDialog.tsx`: an accepted hookup's card shows the night's bars.
  - `tests/dating.test.ts`, where it asserted today's hookup happiness +6 and stress −4.

**Interfaces:**
- `export type Closeness = 'stranger' | 'known' | 'partner'`.
- `intimacy(l: Life, p: Person, closeness: Closeness): string` puts `[{label: 'You', value: you, tone: 'good'}, {label: givenOf(p), value: them, tone: 'good'}]`, applies the effects and returns the card text.
- `cheatOn(l: Life, partner: Person, thrill = 8): boolean`. The affair interaction keeps 8; hookups pass 0, since the night already lifted the mood.
- Formulas (round, then clamp to whole numbers 0–100):

```ts
you  = 50 + 0.2 * (l.stats.health - 50) - 0.2 * (l.stats.stress - 50) + 0.3 * (p.stats.looks - 50)
     + (closeness !== 'stranger' ? 0.2 * (p.bond - 50) : 0) + roll(-20, 20)
them = 50 + 0.3 * (l.stats.looks - 50) + 0.15 * (p.stats.happiness - 50)
     + (closeness !== 'stranger' ? 0.2 * (p.bond - 50) : 0) + traitBonus + roll(-20, 20)
// traitBonus: Impulsive +8 and Outgoing +6 with a stranger or known person; Introverted −10 with a stranger, +8 with a partner
// effects: happiness + Math.round(you / 12), stress − Math.round(you / 15);
//          known or partner: p.bond += Math.round((them - 40) / 6)
```

- Lines: `intimacyLines: Record<'both' | 'you' | 'them' | 'neither', string[]>` in `src/data/intimacy.ts`. Pick the pool by who scored 50 or more, with at least 3 lines a pool, filled by `fillPerson`. Follow the tone rules (the spec has three examples).
- Every hookup, from a stranger or a known person, calls `intimacy`. When the player has a partner who isn't this person, it then calls `cheatOn(l, partner, 0)`.
- make-love "Make love": Love life; roles Partner and Spouse; player and person 18+; untoned, bond 0; `run` calls `intimacy(l, p, 'partner')`; a tasteful emoji. It never causes a pregnancy.

- [ ] **Step 1: Write the failing tests** in `tests/intimacy.test.ts`:
  - `a hookup shows two green bars, yours and theirs`: after `meetCandidate` (hookup) and accept, `takeBars()` labels are `['You', givenOf(p)]`, both `good`.
  - `make love shows both bars and moves the bond with theirs`: at random 0.5, inputs set so `them` is 80, the bond rises 7.
  - `how much you enjoy it follows your health, stress and their looks`: exact values at random 0.5.
  - `an introvert enjoys a stranger less and a long-term partner more`: 18 apart.
  - `a hookup with a partner at home still risks an affair`: at random 0, the partner's bond drops 35.
  - `make love is for adult couples only`: a teen partner isn't offered it.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement**, and update the dating tests to the new effects.
- [ ] **Step 4: Run** `npm test`, `npm run build` and the browser tests. Expected: all pass.
- [ ] **Step 5: Commit** "Show how both people enjoyed it".

---

### Task 7: Partners and former partners

**Files:**
- Modify:
  - `src/data/interactions/partner.ts`, `everyone.ts` (visit's name for partners), `family.ts` (ask also for partners).
  - `src/sim/romance.ts`: `togetherSince`.
  - `src/sim/actions/relationships.ts`: the section-level `baby` goes away.
  - `tests/dating.test.ts`: `baby` is now on the partner's page.
- Create: `tests/partner.test.ts`

**Interfaces:** `togetherSince(l: Life, p: Person): number | null` gives years together: since `marriedAt` for a spouse, since their "Started dating you" timeline entry for a partner, and null when neither exists. Null counts as a year or more.

Entries (Love life unless noted; Partner and Spouse unless noted):

| Entry | Who and limits | Tone, full bond, weights | What the band does |
| --- | --- | --- | --- |
| visit | named "Spend the evening together" for Partner or Spouse | as Task 3 | |
| long-talk "Have a long talk" | player 13+ | warm 7, traits {Introverted: 8}, effects {stress: −2} | texts |
| movie-night "Movie night" | cost 15 | warm 6, effects {happiness: 2} | texts |
| anniversary "Mark your anniversary" | together 1+ year (or null), limit 1, cost 60 | warm 10, effects {happiness: 4} | texts |
| counseling "See a counselor together" | adults, limit 1, cost 150 | warm 12, bond −15 (works best when things are bad) | high also forgets `fought` |
| baby "Talk about having children" | adults, limit 1, locked under 200 ("You need {200} to start a family.") | warm 0, bond 25 | high: `transfer(l, -200, 'A new baby')`, a child as today, happiness +9, stress +5. Middle: not yet. Low: their bond −6 |
| give-money "Give money" | adults, limit 1, cost `Math.max(50, Math.round(l.money * 0.05))` | untoned 6 | text |
| ask | add Partner and Spouse to its roles | as Task 3 | |
| snoop "Check their phone" | player 13+, limit 1 | warm 0, smarts 10, traits {Curious: −8} | high: a clue (`giveClue`) or that they keep a secret, and you aren't caught. Middle: nothing. Low: caught, their bond −15, `remember(p, 'snooped')` |
| marry "Propose" | Partner only, adults, locked under 100 | warm 0, bond 40, memories {turnedDown: −10} | high: Spouse, `marriedAt = l.age`, `transfer(l, -100, 'Wedding')`. Middle: not yet. Low: their bond −8, `remember(p, 'turnedDown')`. No cost up front |
| elope "Run off and marry" | Partner only, adults | warm 0, bond 30, traits {Impulsive: 15, Patient: −10} | high: Spouse with no cost. Middle: they'd rather not. Low: their bond −5 |
| split | named "Break up" for a Partner, "Divorce" for a Spouse | as today | |
| win-back "Try to win them back" | Former partner, player 16+, no current partner, limit 1 | warm 0, bond 30, memories {rebuffed: −10} | high: Partner again in place, as an accepted date. Middle: their bond +5. Low: their bond −6, `remember(p, 'rebuffed')` |
| clear-air "Clear the air" | Former partner, player 13+ | warm 8, effects {stress: −3} | high also forgets `fought` |

- [ ] **Step 1: Write the failing tests** in `tests/partner.test.ts`:
  - `a proposal lands with a strong bond and fails with a weak one; money only on yes`. At random 0.5: bond 95 leads to Spouse and money −100. Bond 30 spends no money, drops the bond 8 and adds `turnedDown`.
  - `talking about children: a baby on a yes, a disagreement on a no`.
  - `anniversaries come after the first year together`. A partner who started dating the player this year isn't offered it; a year later they are. A partner with no timeline entry and no `marriedAt` is offered it (Review Focus 5).
  - `checking a phone can reveal a clue or get you caught`.
  - `an ex can come back`: in place, with the family size unchanged.
  - `a partner who is also a coworker has one page with no repeats` (Review Focus 2): a Partner with groups `['work']` and a job. Ids are unique and include make-love and long-talk.
  - Update `tests/dating.test.ts`: `baby` is no longer on the Relationships section, and is on the partner's interactions.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement** the table.
- [ ] **Step 4: Run** `npm test`, `npm run build` and the browser tests. Expected: all pass.
- [ ] **Step 5: Commit** "Add the partner and ex interactions".

---

### Task 8: Teachers, professors, bosses and coworkers

**Files:**
- Modify:
  - `src/data/interactions/school.ts` and `work.ts`.
  - `src/sim/school.ts`: `startClass(l, teacherTitle?)` and `classLabel(l)`.
  - `src/sim/actions/school.ts`: enrolling starts a class with a professor.
  - `src/ui/school.tsx` and `src/ui/pages/SubPages.tsx` (`GroupPage`): the class shows while enrolled.
- Create: `tests/roles.test.ts`

**Interfaces:**
- `startClass(l: Life, teacherTitle?: string): void`. With a title, the teacher's `occupation` is set to it after `giveCareer`.
- `classLabel(l: Life): string | undefined` returns `schoolStage(l)?.name`, else `l.college || l.enrolled` while enrolled, else undefined. The "Your class" button and `GroupPage('class')` use it instead of `schoolStage`.
- The `degree-*` enrol action calls `startClass(l, 'Professor')`. Leaving or graduating already ends the class through `leaveSchoolLife`.

| Entry | Who | Tone, full bond, weights | What the band does |
| --- | --- | --- | --- |
| clown "Clown around in class" (School) | Teacher, player 5+, in school or enrolled | hostile −8, effects {popularity: 4} | `shiftGrades(l, -Math.round(3 * strength))` |
| butter-up "Butter them up" (School) | Teacher, player 5+, in school or enrolled | warm 6, smarts 10 | high: `shiftGrades(l, 2)` |
| flatter-boss "Flatter your boss" (Work) | Boss at the player's job | warm 6, smarts 10, traits {Outgoing: 6, Ambitious: −6}, effects {karma: −1} | texts |
| raise "Ask for a raise" (Work) | Boss, limit 1 | warm 0, bond 25, discipline 10 | high: bonus `Math.round(salary(l) * (0.05 + 0.05 * (score - 75) / 25))` through `transfer(l, bonus, 'Bonus')`. Middle: `job.points += 3`. Low: their bond −6 and `job.points` −3 (not below 0) |
| complain "Complain about the workload" (Work) | Boss | hostile −6, effects {stress: −6} | texts |
| vent "Vent about the boss" (Work) | Colleague at the player's job | warm 7, effects {stress: −4} | low: the boss's bond −5, as word gets back |

- [ ] **Step 1: Write the failing tests** in `tests/roles.test.ts`:
  - `clowning around wins classmates and costs the teacher's goodwill and your grade`.
  - `buttering up a teacher can nudge a grade`.
  - `enrolling at university starts a class with a professor, and graduating ends it`.
  - `an adult student can flirt with a professor near their age; a school teacher never`.
  - `asking for a raise pays a bonus on a yes and costs goodwill on a no`: the bonus is between 5% and 10% of `salary(l)`.
  - `venting can get back to the boss`.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement** the table and the university class.
- [ ] **Step 4: Run** `npm test`, `npm run build` and the browser tests. Expected: all pass.
- [ ] **Step 5: Commit** "Add teacher, professor, boss and coworker interactions".

---

### Task 9: Family

**Files:**
- Modify: `src/data/interactions/family.ts` and `everyone.ts` (invite's name for children).
- Create: `tests/family-interactions.test.ts`

Parent roles are Mother, Father, Parent and Stepparent. Grandparent roles are Grandparent and Great-grandparent. Child roles are Child and Grandchild. Sibling roles are Sibling, Half-sibling and Stepsibling. Everything here is in the Family group unless noted.

| Entry | Who | Tone, full bond, weights | What the band does |
| --- | --- | --- | --- |
| ask | named "Ask for pocket money" when the player is under 18 | as Task 3 | under 18 the amount is ×0.3 |
| my-day "Tell them about your day" | parents, player 5–17 | warm 6, effects {happiness: 2} | texts |
| chores | "Help around the house" for parents (player 6–17), "Help with chores" for grandparents (player 8+) | warm 6, effects {discipline: 1} | texts |
| ask-advice "Ask for advice" (Relationships) | parents, grandparents, Friend; player 8+ | warm 5, traits {Patient: 8, Ambitious: 4} | high also lowers stress 4 |
| bedtime-story "Read a bedtime story" | child roles under 8, adult player | warm 8, effects {happiness: 2} | texts |
| homework "Help with homework" | child roles 5–17, adult player | warm 6 | their smarts `+ Math.round(2 * strength)` |
| teach "Teach them something" | child roles 5+, adult player with a skill at 30+ | warm 5 | `learn(p, bestSkill, Math.max(0, Math.round(6 * strength)))` |
| set-rule "Set a rule" | child roles 5–17, adult player | hostile −6 | their discipline `+ Math.round(4 * strength)` |
| invite | named "Take them out" for child roles | as Task 3 | |
| tease "Tease them" | siblings, player 5+ | hostile −5, effects {happiness: 3} | texts |
| share-secret "Share a secret" | siblings, player 8+ | warm 8 | low: `remember(p, 'leaked')`, and they told someone |
| old-days "Ask about the old days" | grandparent roles, player 6+ | warm 7, traits {Curious: 8} | high: retells their earliest timeline entry in the third person |
| lunch "Sit together at lunch" (School) | Classmate, player 5–17 | warm 6 | texts |
| copy-homework "Copy their homework" (School) | Classmate, player in school | warm 2 (the bar shows how it went for you) | high: `shiftGrades(l, 2)`. Low: caught, `shiftGrades(l, -4)` |

- [ ] **Step 1: Write the failing tests** in `tests/family-interactions.test.ts`:
  - `a bedtime story is for young children`.
  - `teaching passes on a little of your best skill`.
  - `setting a rule stings now and builds discipline`.
  - `grandparents tell old stories from their own timeline`.
  - `copying homework can pay off or get you caught`.
  - `children ask for pocket money and get less`.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement** the table.
- [ ] **Step 4: Run** `npm test`, `npm run build` and the browser tests. Expected: all pass.
- [ ] **Step 5: Commit** "Add family interactions".

---

### Task 10: Docs and final checks

**Files:** `README.md`, `CLAUDE.md`

- [ ] **Step 1: README.**
  - **Play:** the bars and what moves them, compliments and insults, the gift picker, flirting and seducing with offers, two-bar intimacy and make love, role sets, and professors at university.
  - **Adding content:** an interaction entry's fields and where each kind goes; a gift's fields and the per-age, per-tier rule; intimacy lines.
  - **Architecture:** counts of catalog entries and gifts.
  - **Saving:** still version 12.
  - **Development log:** a new numbered entry.
- [ ] **Step 2: CLAUDE.md "Where things live":**
  - one line for the interaction catalog (`src/data/interactions/`, bound by `src/sim/interact.ts`, bars through `src/sim/bars.ts`);
  - one line saying tests that press scored interactions pin `Math.random`.
- [ ] **Step 3: Run** `npm test`, `npm run build` and `npx playwright test -c playwright.local.config.ts`. Expected: all pass.
- [ ] **Step 4: Commit** "Document interactions".
