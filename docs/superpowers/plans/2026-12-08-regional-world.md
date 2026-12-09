# Naming regions, world events and regional stories: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every country a labelled naming region that names its people, run a live world whose events appear in the journal and touch the player's life, and add regional, heavy and generated stories, with karma tilting hopeful against hard stories.

**Architecture:** Naming regions and flavor packs are data in `src/data/naming/`, and `src/sim/naming.ts` applies their rules. A new `src/sim/world.ts` runs first at each age up: it keeps `Life.world.events`, logs `World` headlines and applies light effects. Story content goes in `events.json` (hand-written) and `src/data/storyTemplates.ts` (generated). A generated story waits in `Life.generated`. The director gains a karma factor.

**Tech Stack:** React 19, TypeScript (erasable only), Vite, Node's test runner, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-08-regional-world-design.md`

## Global Constraints

- Work on a new branch `regional-world`, cut from `main`. Commit only when the owner asks (CLAUDE.md), so a plan step that says "commit" means "checkpoint": run the checks and log progress, but don't commit.
- Static site only. React stays out of `src/data/` and `src/sim/`. Import local files with their extension. Use only erasable TypeScript, with ES2022 lib methods (no `toReversed`, no `findLast`).
- Record money with `transfer(l, amount, label)`. Show stories through `tell()`. Make non-family people with `newcomer()`. `log()` is newest first.
- Saves go from version 9 to 10, following the full checklist: types, `starter()`, a migrate step, validation, an upgrade test, README "Saving".
- `events.json` keeps 1-space indentation and `ensure_ascii=False`. Story ids are unique, and every `requires` condition exists in `storyConditions()`.
- Content is original. Real first names, surnames, places, festivals and foods are fine; no text taken from any game.
- No more than 3 `World` journal entries per age up. A world event never kills the player directly.
- Positive and negative world kinds are matched one for one, with light effects of equal size: stress ±5, happiness ±4, living costs ±10% (capped at ±20% combined), boom bonuses ×1.25.
- Karma factor, with k = karma/100: hopeful `0.6 + 0.8·k`, hard `1.4 − 0.8·k`, mixed 1.
- The interface is phone-only, and `World` entries render as compact lines. Before calling any task done, run all three checks: `npm test`, `npm run build`, `npm run test:browser`.
- A parallel session ("Restyle Everpath lists and menus") is restyling list rows in its own worktree and doesn't touch `src/ui/Journal.tsx`. This plan owns `Journal.tsx`. Expect merge conflicts in shared CSS files when the two branches meet.

## Rulings made while planning (deviations from the spec's wording)

1. **`familyName`, not `family`:** the field on `Life` and `Person` is called `familyName`, because `Life.family` is already the list of people.
2. **Per-country rule overrides are separate regions.** Indonesia, Myanmar and Mongolia each use a derived region, for example `{...southeastAsian, id: 'southeast-asian-mononym', label: 'Southeast Asian (single name)', surnames: 'given-only', parent: 'southeast-asian'}`. Every person then carries one `naming` id that fully describes the rules. Stories written for the parent region also apply to them.
3. **`gendered` names store the base form.** `familyName` holds the male form (`Ivanov`), and only the display uses the female form (`Ivanova`), so inheritance never has to undo the female form.
4. **Region phrases for headlines:** each naming region has a `place` phrase for headlines ("the Nordic countries", "the Horn of Africa"). Labels like "East Slavic" read badly in news.
5. **Two extra conditions,** `crisis` and `strongcurrency`, so the spec's currency stories have something to require.
6. **No generated second story:** a second story in a year is always a hand-written one.

## Review Focus

1. A one-word typed name ("Madonna"), or a name in a family-first region, gives a sane `familyName` (empty is allowed) and never crashes. Test in Task 1.
2. An heir of a parent who moved abroad keeps the child's own naming region and inherits the world. Test in Task 4.
3. A player who moves away from a country at war stops getting its light effects and `wartime` stories the next age up. Test in Task 6.
4. A pending generated story survives a save round trip (JSON, `validateSave`, reload) and resolves. Test in Task 10.
5. A newcomer's foreign-name share follows `diverse` (15% vs 30%), and family never gets foreign names. Test in Task 4.

---

### Task 1: The naming engine and six rule-covering regions

**Files:**
- Create: `src/data/naming/types.ts`, `src/data/naming/englishSpeaking.ts`, `hispanic.ts`, `icelandic.ts`, `eastSlavic.ts`, `japanese.ts`, `hornOfAfrica.ts`, `src/data/naming/index.ts`
- Create: `src/sim/naming.ts`
- Test: `tests/naming.test.ts`

**Interfaces:**
- Produces, in `src/data/naming/types.ts`:
  ```ts
  type SurnameRule = 'inherited' | 'double' | 'patronymic' | 'gendered' | 'given-only'
  type DisasterKind = 'floods' | 'earthquake' | 'drought' | 'storm' | 'wildfire' | 'blizzard' | 'heatwave'
  interface FlavorPack {festivals: string[]; foods: string[]; sports: string[]; holidays: string[]; landmarks: string[]; disasters: DisasterKind[]}
  interface NamingRegion {
    id: string; label: string; place: string; parent?: string
    order: 'given-first' | 'family-first'; surnames: SurnameRule
    male: string[]; female: string[]; family: string[]
    feminine?: (family: string) => string
    patronym?: (father: string, gender: string) => string
    flavor?: FlavorPack
  }
  ```
- Produces, in `src/data/naming/index.ts`: `namingRegions: NamingRegion[]` and `findNaming(id: string): NamingRegion` (throws on an unknown id).
- Produces, in `src/sim/naming.ts`:
  - `interface Naming {name: string; familyName: string}`
  - `type Parent = {name: string; familyName?: string; gender?: string; naming?: string}`
  - `randomName(naming: string, gender: string): Naming`
  - `childName(naming: string, gender: string, parents: Parent[]): Naming`
  - `sameLine(naming: string, gender: string, kin: Parent): Naming`: a relative on `kin`'s side. It keeps `kin`'s family name for inherited, double and gendered rules, and is random otherwise.
  - `splitName(naming: string, typed: string): Naming`
  - `givenOf(p: Parent): string`
  - `fullName(naming: string, given: string, familyName: string, gender: string, second?: string): string`

- [ ] **Step 1: Write the failing tests** in `tests/naming.test.ts`:
  - `'each starting region has names and a label'`: for each of the 6 ids, `findNaming(id).label` is non-empty; `male.length >= 30` and `female.length >= 30`; `family.length >= 40`, except patronymic regions; no duplicates within a list.
  - `'an Icelandic child takes the father\'s name'`: `childName('icelandic', 'Male', [{name: 'Jón Gunnarsson', gender: 'Male'}, {name: 'Anna Sigurðardóttir', gender: 'Female'}]).name` ends with `' Jónsson'`. The Female version ends with `' Jónsdóttir'`. A father named `Ólafur …` gives `Ólafsson`.
  - `'a Hispanic child takes both first family names'`: with father `{name: 'Luis García López', familyName: 'García'}` and mother `{name: 'Ana Ruiz Pérez', familyName: 'Ruiz'}`, the name matches `/ García Ruiz$/` and `familyName === 'García'`.
  - `'an East Slavic daughter of Ivanov is Ivanova'`: with father `{name: 'Ivan Ivanov', familyName: 'Ivanov'}`, a Female child's name ends with `' Ivanova'`, and `familyName === 'Ivanov'` (Ruling 3).
  - `'a Japanese name shows the family name first'`: `fullName('japanese', 'Haruto', 'Sato', 'Male') === 'Sato Haruto'`, and `givenOf({name: 'Sato Haruto', naming: 'japanese'}) === 'Haruto'`.
  - `'a Horn of Africa child takes the father\'s given name'`: with father `{name: 'Abebe Kebede', gender: 'Male'}`, the child's name ends with `' Abebe'` for either gender.
  - `'typed names split by the region\'s order, and one word works'` (Review Focus 1):
    - `splitName('japanese', 'Sato Yui').familyName === 'Sato'`
    - `splitName('english-speaking', 'Madonna')` deep-equals `{name: 'Madonna', familyName: ''}`
    - `splitName('hispanic', 'Ana Ruiz Pérez').familyName === 'Ruiz'`
    - `childName('english-speaking', 'Female', [{name: 'Madonna', familyName: ''}])` doesn't throw, and its name is non-empty.

- [ ] **Step 2: Run them and watch them fail.** Run `node --experimental-strip-types --test tests/naming.test.ts`. Expected: FAIL, because the module isn't found.

- [ ] **Step 3: Write the six region files and the index.**
  - Each file starts with a header comment: the label and the countries it covers.
  - Ids: `english-speaking`, `hispanic`, `icelandic`, `east-slavic`, `japanese`, `horn-of-africa`.
  - Rules follow the spec's table.
  - Icelandic `patronym`: strip a final `ur`, add `s` unless the name already ends in `s`, then add `son` or `dóttir`.
  - East Slavic `feminine`: `-ov`, `-ev` and `-in` add `a`; `-sky` and `-skiy` become `-skaya`; anything else is unchanged.
  - Horn of Africa `patronym` returns the father's given name.

- [ ] **Step 4: Write `src/sim/naming.ts`** with the signatures above.
  - For a `double` name, `second` is the mother's first family name (random if there's no mother). `familyName` stores the first.
  - `familyName` falls back to the parent's last word in given-first order, or first word in family-first order, when `familyName` is missing.
  - Use `pick` from `random.ts`.

- [ ] **Step 5: Run the tests.** Same command. Expected: PASS, 7 tests.

- [ ] **Step 6: Checkpoint.** Run `npm test` (all green) and `npx tsc --noEmit -p .` (clean).

### Task 2: Every naming region, and every country mapped

**Files:**
- Create: the other 24 region files in `src/data/naming/`, one per group in the spec's table, plus the 2 derived regions (Ruling 2) in `index.ts`: `southeast-asian-mononym` (Indonesia, Myanmar) and `mongolian` (Mongolia, patronymic).
- Modify: `src/data/countries.ts`, giving `CountrySeed` and `Country` `naming: string` and `diverse?: boolean`.
- Modify: `src/data/world/*.ts`, setting `naming` on all 197 seeds and `diverse: true` on the US, Canada, Australia, UK, New Zealand, Germany, UAE, Qatar, Kuwait and Bahrain.
- Modify: `src/sim/naming.ts`, adding `namingOf(country: string): string`.
- Test: `tests/naming.test.ts`

**Interfaces:**
- Consumes: Task 1's types and `findNaming`.
- Produces: `Country.naming`, `Country.diverse`, and `namingOf(country)`, which returns `countries[country].naming`.

- [ ] **Step 1: Write the failing tests:**
  - `'every country names a naming region'`: for every country in `countries`, `findNaming(c.naming)` doesn't throw.
  - `'every region meets the content floor'`: the Task 1 floor check, applied to all `namingRegions`. A derived region must name an existing `parent`.
  - `'every group from the design exists'`: at least 30 base regions (those without `parent`). Ids are unique, and labels are unique.
  - `'gendered rules give female forms'`:
    - Greek: `Papadopoulos` → `Papadopoulou`.
    - West Slavic and Baltic: `Kowalski` → `Kowalska`, `Novák` → `Nováková`.
  - `'Indonesia gives one name'`: `randomName(namingOf('Indonesia'), 'Female').familyName === ''`, and the name has no space.

- [ ] **Step 2: Run them and watch them fail.** Expected: FAIL, because `naming` is missing on countries.

- [ ] **Step 3: Write the 24 regions and the 2 derived ones, and map every country.**
  - Place each country on a border between groups by its dominant naming tradition, and write one `Ruling:` line per border case.
  - `CountrySeed.naming` is required, so `tsc` catches any country you miss.

- [ ] **Step 4: Run the tests.** Expected: PASS. Run `npm test`: expected all green.

### Task 3: Flavor packs for every region

**Files:**
- Modify: all 30 base region files in `src/data/naming/`, adding a `flavor` pack.
- Test: `tests/naming.test.ts`

**Interfaces:**
- Produces: `flavorOf(naming: string): FlavorPack` in `src/sim/naming.ts`. A derived region uses its parent's pack.

- [ ] **Step 1: Write the failing test** `'every region has a flavor pack'`:
  - Every base region has `flavor`, with at least 5 entries in each list except `disasters`, which has at least 2.
  - No duplicates within a list.
  - `flavorOf('southeast-asian-mononym')` equals the parent's pack.

- [ ] **Step 2: Run it and watch it fail.**

- [ ] **Step 3: Write the packs.**
  - Use real festivals, foods, sports, holidays and landmarks.
  - List only the disasters that fit the region (no blizzards in the Pacific).

- [ ] **Step 4: Run the tests.** Expected: PASS.

### Task 4: People get regional names; save version 10

**Files:**
- Modify: `src/sim/types.ts`.
  - `Person` gains `naming?: string` and `familyName?: string`.
  - `Life` gains `naming: string`, `familyName: string`, `world: {events: WorldEvent[]}` and `generated: Story | null`.
  - Add `export interface WorldEvent {id: string; kind: string; countries: string[]; region?: string; started: number; ends: number}`.
  - `Save.version` becomes 10.
- Modify: `src/sim/people.ts`.
  - The new signature is `person(role, age, naming: string, opts: {parents?: Parent[]; line?: Parent; taken?: string[]} = {})`.
  - `newcomer(l, role, age)` uses `pickNaming(l)`.
  - Add `kin(l, role, age, parents: Parent[])` for the player's own blood relatives born later, in `l.naming`.
  - Add `asParent(l: Life): Parent`.
  - Remove `randomName` and `surname`. `src/data/people.ts` loses `firstNames` and `lastNames`.
- Modify: `src/sim/naming.ts`, adding `pickNaming(l: Life): string`. With chance `diverse ? 0.3 : 0.15` it returns a random other base region; otherwise `namingOf(l.country)`.
- Modify: `src/sim/life.ts`, both `createLife` and `continueLife`.
- Modify the call sites:
  - `src/sim/growingUp.ts`: babies become `kin` with the parents; a stepsibling becomes `kin` with the stepparent; the stepparent becomes `newcomer`.
  - `src/sim/year.ts`: a grandchild becomes `person('Grandchild', 0, l.naming, {parents: [child]})`.
  - `src/sim/actions/relationships.ts`: an adopted child becomes `kin(l, 'Child', age, [asParent(l)])`, and a baby becomes `kin(l, 'Child', 0, [asParent(l), partner])`.
- Modify: `src/ui/dialogs/NewLifeDialog.tsx`. The random name comes from `randomName(namingOf(country), gender).name`, and it re-rolls when the country changes.
- Modify: `src/sim/work.ts`. `fill` takes the `surname` slot from `findNaming(namingOf(l.country)).family`. When that list is empty (patronymic or given-only regions), it uses the region's `male` list. Add `l` to `fill`'s two call sites.
- Modify: `src/data/workProjects.ts`, removing `surname` from `sharedWords`.
- Modify: `src/sim/migrate.ts` (step `9:`), `src/sim/validation.ts` and `starter()`.
- Test: `tests/naming.test.ts`, `tests/simulation.test.ts` (the save upgrade test), and the version asserts in other test files (8 or 9 → 10).

**Interfaces:**
- Consumes: Tasks 1 to 3.
- Produces:
  - `Life.naming`, `Life.familyName`, `Life.world`, `Life.generated`.
  - `kin`, `newcomer(l, role, age)` (no fourth argument), `pickNaming`, `asParent`.
  - `WorldEvent` in `types.ts`.

**What `createLife` does:**
- `naming = namingOf(country)`.
- With no typed name: random father and mother, and the player is `childName(naming, gender, [father, mother])`.
- With a typed name: `splitName`. For inherited, gendered and double rules the father carries the player's `familyName`; otherwise the parents are random (ruling).
- Siblings use `childName` from both parents. Grandparent and Aunt use `sameLine` with the father.
- `world` starts as `{events: []}` and `generated` as `null`.

**What `continueLife` does:** the heir's `naming` and `familyName` come from the child person (falling back to the parent's), and the heir gets `world` as a deep copy of `parent.world`.

- [ ] **Step 1: Write the failing tests:**
  - `'family gets birth-region names, newcomers get local ones'`:
    - `createLife(undefined, 'Female', 'Japan')`: every member has `naming === 'japanese'`, and the name splits family-first.
    - Set `l.country = 'Brazil'` and pin `Math.random` to 0.99, so there are no foreign picks. `newcomer(l, 'Friend', 20).naming === namingOf('Brazil')`.
  - `'foreign names follow diverse'` (Review Focus 5): with `Math.random` pinned to 0.2, a newcomer in Brazil is local (0.2 ≥ 0.15) and a newcomer in Canada is foreign (0.2 < 0.3). With the same pin, a `kin` child is never foreign.
  - `'children follow the region rule'`: an Iceland-born player named `Jón Ólafsson` with a partner has a Female baby whose name ends in `Jónsdóttir`.
  - `'an heir keeps their own naming and the world'` (Review Focus 2):
    - Parent born in Japan, moved to France, and has a child born in Japan (naming `japanese`). Give the parent `world.events = [one event]`.
    - After `continueLife`, `naming === 'japanese'`, `world.events.length === 1`, and that event isn't the same object.
  - `'a version 9 save upgrades to 10'`:
    - Build a v9 life with a Mexico-born player in France, a Mother and a Friend.
    - After `migrateSave` it is version 10.
    - The player's `naming` is `hispanic`, and the Mother's is `hispanic`.
    - The Friend's naming is `namingOf('France')`.
    - The player's `familyName` is the last word of their name, and all names are unchanged.
    - `world` deep-equals `{events: []}`, `generated === null`, and `validateSave` accepts the result.
  - `'validation rejects an unknown naming region'`: setting `naming: 'atlantis'` on a life fails `validateSave`.

- [ ] **Step 2: Run them and watch them fail.** Run `node --experimental-strip-types --test tests/naming.test.ts tests/simulation.test.ts`.

- [ ] **Step 3: Implement the model change, `person`/`newcomer`/`kin`, `createLife`/`continueLife`, the call sites, migrate, validation and `starter()`.**
  - Validation: `naming` must be a known region; `familyName` a string; `world.events` an array of objects with a string `kind`, an array of strings for `countries`, and numbers for `started` and `ends`; `generated` either `null` or an object with string `id` and `title` and an array of `choices`.
  - Add the README "Saving" line for version 10.

- [ ] **Step 4: Run the full suite.** Run `npm test`. Expected: all green. Update hand-built `Life` and `Person` fixtures in other tests where `tsc` asks.

- [ ] **Step 5: Run the browser tests.** Run `npm run test:browser`. Expected: 8 passed. The new-life flow still works with a re-rolled name.

### Task 5: Karma tilts hopeful against hard stories

**Files:**
- Modify: `src/sim/director.ts`, `src/ui/theme.ts` (the karma line in `statHelp`).
- Test: `tests/director.test.ts`

**Interfaces:**
- Produces: `karmaTilt(karma: number, mood: Mood): number` in `director.ts`, multiplied into `directorWeight`.

- [ ] **Step 1: Write the failing test** `'karma tilts hopeful against hard stories'`:
  - `karmaTilt(0, 'hopeful') === 0.6` and `karmaTilt(0, 'hard') === 1.4`.
  - `karmaTilt(50, …) === 1` for all three moods.
  - At karma 100, hopeful is 1.4 and hard is 0.6 (allow ±1e-9).
  - `karmaTilt(k, 'mixed') === 1` for any k.
  - Through `directorWeight`, for one hopeful story: the weight at karma 90 divided by the weight at karma 10 is `(0.6+0.72)/(0.6+0.08)`, with every other input pinned.

- [ ] **Step 2: Watch it fail. Step 3: Implement it. Step 4: Run `npm test`, expecting green.** Update `statHelp`: karma "also makes hopeful stories likelier, and low karma makes hard ones likelier."

### Task 6: The world engine

**Files:**
- Create: `src/data/worldEvents.ts`
- Create: `src/sim/world.ts`
- Modify: `src/data/tones.ts`, adding knobs `world` (Eventful 1.4, Quiet 0.6, others 1) and `homeHarm` (Gentle 0.5, Harsh 2, others 1).
- Modify: `src/sim/year.ts`. In `advance`, call `worldYear(l)` right after `l.thisYear = []`. `finances` multiplies living costs by `worldCost(l)`.
- Modify: `src/sim/work.ts`. Bonuses are ×1.25 when `inBoom(l)`, and the boom and downturn factors multiply.
- Modify: `src/sim/stories.ts`. Spread `worldConditions(l)` into `storyConditions`.
- Modify: `src/sim/setbacks.ts`. `inDownturn` stays as it is; world recessions set `l.economy.downturn`.
- Test: `tests/world.test.ts`

**Interfaces:**
- Produces, in `worldEvents.ts`:
  ```ts
  type WorldKind = 'war'|'alliance'|'disaster'|'bumper'|'recession'|'boom'|'unrest'|'celebration'|'crisis'|'strong-currency'|'pandemic'|'breakthrough'|'news'
  interface WorldKindData {kind: WorldKind; sign: -1 | 0 | 1; opposite?: WorldKind; scope: 'pair'|'place'|'country'|'world'; years: [number, number]; weight: number; condition?: string; start: string[]; end: string[]}
  export const worldKinds: WorldKindData[]
  export const lightEffect = {stress: 5, happiness: 4, cost: 0.1, costCap: 0.2, boomBonus: 1.25}
  ```
  - Templates use the slots `{a}` and `{b}` (countries), `{place}` (a region's `place`, or a country), `{disaster}`, `{city}` and `{country}`.
  - `scope: 'place'` means a naming region or one country, chosen at random.
- Produces, in `world.ts`:
  - `worldYear(l: Life): void`
  - `touches(l: Life, e: WorldEvent): boolean`
  - `worldCost(l: Life): number`
  - `inBoom(l: Life): boolean`
  - `worldConditions(l: Life): Record<string, boolean>`, whose keys are `wartime`, `peacetime`, `disaster`, `bumper`, `unrest`, `celebration`, `crisis`, `strongcurrency`, `pandemic`, `breakthrough` and `boom`.
  - `startEvent(l: Life, kind: WorldKind, countries?: string[]): WorldEvent`, exported for tests.
  - `applyWorld(l: Life): void`, the effects of touching events (step 4 below). `worldYear` calls it; tests call it directly.

**What `worldYear` does,** with `year = l.birthYear + l.age`:
1. **Endings.** Log ending headlines for events reaching `ends` this year. Drop events that ended more than 2 years ago; ended wars stay that long so `peacetime` can be read.
2. **New events.** Start about `1.2 × knobs(l).world` new events: one for sure, then each further one with falling chance.
   - A share of about 30% involves the player's country or region. For a negative kind, that share is multiplied by `homeHarm`.
   - The two countries in a war or alliance are distinct, and an active war can't repeat the same pair.
   - Disasters take a kind from the region's `flavor.disasters`.
3. **Headlines.** Log at most 3 `World` entries, in this priority: events touching the player, then endings, then a random sample of the rest. A touching entry's text ends with " This is your country."
4. **Effects of touching events:**
   - Light stat effects: `statChange` through `applyEffects` with no money; stress ±5 and happiness ±4 for each touching event.
   - Negative recession: `economy.downturn = max(downturn, ends − year)`.
   - War or disaster: a 30% chance to start a downturn of 1 to 2 years.
   - Boom or bumper season: clears the downturn.

- [ ] **Step 1: Write the failing tests** in `tests/world.test.ts`:
  - `'kinds come in matched pairs'`:
    - Every kind with sign −1 has an `opposite` with sign +1, the same `scope`, and the same `years`.
    - The counts of −1 and +1 kinds are equal (6 and 6).
    - `pandemic` and `breakthrough` have the same `weight`.
  - `'never more than three headlines a year'`: run `worldYear` 200 times on one life, aging it up each time. Every age has ≤ 3 entries with category `World`, and on average at least 1.
  - `'a war never pits a country against itself'`: 500 calls to `startEvent(l, 'war')` all have two distinct countries.
  - `'events end and say so'`: start a war with `ends = year + 1` and advance one year. The event is no longer active, there's an ending entry, and `worldConditions(l).peacetime` is true when it involved the player's country.
  - `'only touching events change the player'`:
    - With stress pinned at 50, a war between two other countries leaves stress at 50 after `applyWorld`.
    - A war involving `l.country` raises stress by 5.
    - An alliance involving `l.country` lowers it by 5.
    - `worldCost` is 1.1 with one negative touching event, 0.9 with one positive, and never beyond 0.8 or 1.2.
  - `'moving away ends the effects'` (Review Focus 3): with a war involving `l.country`, `wartime` is true; after `l.country` changes to another country, `wartime` is false and `applyWorld` leaves stress unchanged.
  - `'recessions and booms reach the economy'`:
    - A touching recession sets `economy.downturn > 0`, and a touching boom clears it.
    - `inBoom` makes a project bonus 1.25× (use `finishProject` or the bonus helper `work.ts` exposes).
  - `'tones scale the world'`: over 300 years each, Eventful starts more events than Quiet.

- [ ] **Step 2: Watch them fail. Step 3: Implement. Step 4: Run `npm test` 3 times**, expecting green. Some existing tests count journal entries or stress after `advance`. Pin them, or set `l.world.events = []` and stub the world where needed, and log a `Ruling:` for each change.

### Task 7: World news in the journal

**Files:**
- Modify: `src/ui/theme.ts`, adding `World: {emoji: '🌍', tone: 'blue'}` to `categoryThemes`.
- Modify: `src/ui/Journal.tsx` and `src/styles/panels.css`. `World` entries render as a compact `<article className="timeline-entry world">`: one bold headline line, the flavor text smaller underneath, no square icon (an inline 🌍 instead), and a small "Your country" tag when the text says it touches the player.
- Modify: `tests/browser/play.spec.ts`.

- [ ] **Step 1: Write the failing browser step:**
  - After the existing age-up steps, open the journal filter and choose `World`.
  - Expect at least one `.timeline-entry.world`, and no `.event-icon` inside it.

- [ ] **Step 2: Watch it fail.** Run `npx playwright test --project=mobile`.

- [ ] **Step 3: Implement.**

- [ ] **Step 4: Check screenshots.** Use a temporary Playwright spec saving phone screenshots outside the project, then delete it.

- [ ] **Step 5: Run `npm run test:browser`.** Expected: 8 passed.

### Task 8: Heavy stories

**Files:**
- Modify: `src/data/events.json`, adding 16 stories by script.
- Test: `tests/world.test.ts`

The stories:
- **8 negative**, requiring one of `wartime`, `disaster`, `unrest`, `crisis` or `pandemic`.
- **8 positive**, requiring one of `peacetime`, `bumper`, `celebration`, `boom`, `strongcurrency` or `breakthrough`.
- **Each needs `minAge`:**
  - 18 for "called up" and job stories.
  - 6 for evacuation and lockdown.
- **Use the spec's examples.** Use `about` (for example `sibling` or `grownChild`) where a named person fits.
- **Effects:**
  - Never a death.
  - Health losses no worse than −15.
  - The "leave the country" choice costs money and stress.

- [ ] **Step 1: Write the failing test** `'heavy stories balance and need a touching event'`:
  - The stories requiring a negative world condition number 8, and those requiring a positive one number 8.
  - Every world condition is required by at least one story.
  - The counts of `storyTraits(s).intensity === 'dramatic'` are equal between the two sets, and none is `everyday`.
  - On a fresh life with no world events, none of them is `eligible`.

- [ ] **Step 2: Watch it fail. Step 3: Add the stories. Step 4: Run `npm test`, expecting green,** including the existing check that every condition is known.

### Task 9: Hand-written regional stories

**Files:**
- Modify: `src/sim/stories.ts`. `storyConditions` gains one key per base region, `region_<id with - as _>`. It is true for the current country's region, and also for its `parent` when the region is derived.
- Modify: `src/data/events.json`, adding 2 stories per base region (about 60), by script.
- Test: `tests/naming.test.ts`

The stories:
- Ids are prefixed with the region, for example `nordic_midsummer_bonfire`.
- Each region gets one hopeful and one hard or mixed story, by `storyTraits`.
- Adults and children are both allowed, so set `minAge` per story.

- [ ] **Step 1: Write the failing test** `'every region has its own stories'`:
  - Every base region has at least 2 stories requiring its `region_` key, with at least 2 different moods.
  - Indonesia's conditions include `region_southeast_asian`.

- [ ] **Step 2: Watch it fail. Step 3: Implement and write the stories. Step 4: Run `npm test`, expecting green.**

### Task 10: The story generator

**Files:**
- Create: `src/data/storyTemplates.ts`
- Create: `src/sim/generate.ts`
- Modify: `src/sim/stories.ts`.
  - `selectStory(l, options: {fresh?: boolean; exclude?: string; extra?: Story[]} = {})` adds `extra` to the pool.
  - Add `pendingStory(l): Story | undefined`. It returns `l.generated` when `l.pending` starts with `gen:`, and otherwise `findStory(l.pending)`.
  - `decide` uses `pendingStory`, and clears `l.generated` after resolving a generated story.
- Modify: `src/sim/year.ts`. `advance` passes `extra: [generateStory(l)]` (filtering out null). When the chosen story's id starts with `gen:`, it sets `l.generated`.
- Modify: every `findStory(l.pending)` call in `src/ui`, `src/sim/cast.ts` and elsewhere, switching it to `pendingStory(l)`.
- Test: `tests/generate.test.ts`

**Interfaces:**
- Produces:
  - `interface StoryTemplate extends Omit<Story, 'id'> {id: string}`. Slots in the text are `{festival}`, `{food}`, `{sport}`, `{holiday}`, `{landmark}`, `{city}`, `{country}` and `{local}`.
  - `storyTemplates: StoryTemplate[]`, at least 20, with no `about` and no `bond` effects.
  - `generateStory(l: Life): Story | null`, which uses `flavorOf(namingOf(l.country))`. `{local}` is `randomName(namingOf(l.country), pick(['Female','Male'])).name`. The id is `gen:<template id>:<l.age>`. It returns null when no template is eligible.
  - `pendingStory(l)`.

- [ ] **Step 1: Write the failing tests:**
  - `'templates are balanced and fill every slot'`:
    - At least 20 templates, and the hopeful and hard counts by `storyTraits` differ by at most 2.
    - For each base region, a generated story from each template, with that region's country, contains no `{` in its title, description, choice text or outcome.
  - `'a generated story waits, survives a reload and resolves'` (Review Focus 4):
    - Pin `Math.random` so `selectStory` picks the extra.
    - After `advance`, `l.pending` starts with `gen:` and `l.generated.id === l.pending`.
    - `validateSave` accepts `JSON.parse(JSON.stringify(save))`, and `pendingStory` on the parsed life returns the same title.
    - `decide(parsed, 0)` returns true, and then `pending` and `generated` are both `null`.
  - `'no generated second story'`: when `decide` queues a second story, its id never starts with `gen:`.

- [ ] **Step 2: Watch them fail. Step 3: Implement. Step 4: Run `npm test`, expecting green; then `npm run test:browser`, expecting 8 passed.**

### Task 11: Tuning and docs

**Files:**
- Scratch scripts in the session scratchpad: `world.ts` and `names.ts`.
- Docs: `README.md`, `CLAUDE.md`.
- Possibly `src/data/worldEvents.ts` weights, `world.ts` shares, and template weights.

- [ ] **Step 1: Simulate 40 whole lives per tone and check the spec's targets:**
  - 1 to 3 headlines a year, averaging about 2.
  - 3 to 6 touching events per 80-year life, with positive and negative within 1 on average.
  - Heavy stories 2 to 5 per life.
  - Generated stories under 15% of a life's stories.
  - Tune the numbers until they land, and log each change as a `Ruling:`.

- [ ] **Step 2: Sample 20 random names per region** and read them for obvious mistakes, such as a male name in the female list or an unsplit double name.

- [ ] **Step 3: Update the docs.**
  - README:
    - Play: names by region, world news, karma.
    - Adding content: naming regions, flavor packs, templates, world kinds, the new conditions.
    - Architecture: counts of regions, stories and templates.
    - Saving: version 10.
    - Development log: entry 22.
  - CLAUDE.md "Where things live": `src/data/naming/`, `src/sim/naming.ts`, `src/sim/world.ts`, `src/sim/generate.ts`. Note that `newcomer(l, role, age)` has no surname argument now, and that family members come from `kin`.

- [ ] **Step 4: Run all three checks,** with `npm test` 3 times. Expected: everything green.
