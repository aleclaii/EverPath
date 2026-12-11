# Everpath: notes for Claude

Everpath is an original life simulator: React 19, TypeScript and Vite, built as a static site. README.md explains how to play, the architecture, and "Adding content" (where each kind of content goes). Read the matching README section before adding content.

## Ground rules

- Static site only: no server code, Workers or backend. Games save in the browser's local storage. The old backend is archived in `backups/` and stays there.
- Version control is git, on the `main` branch, pushed to `origin` on GitHub (aleclaii/EverPath). Commit and push only when the owner asks; do feature work on a branch and merge it into `main` once approved. Before committing, check `git status` so no build output, test results, local settings or secrets go in: `dist/`, `test-results/`, `backups/`, `.env*` and `.claude/settings.local.json` are ignored.
- Use Node.js 24 or newer.
- Everything in the game is original. When given a screenshot of another game as a reference, borrow the layout idea only. Use Everpath's own colors, names, wording and art (see DESIGN.md), never the other game's look, names or text.

## Commands

| Command | Use |
| --- | --- |
| `npm run dev` | Dev server at http://127.0.0.1:5173. The port is fixed: if it's busy, a dev server is probably already running, so reuse it. |
| `npm start` | Build, then serve the production build at http://127.0.0.1:4173 |
| `npm test` | Unit tests (`tests/*.test.ts`, run by Node's own TypeScript support) |
| `npm run build` | Type-check with `tsc`, then build to `dist/` |
| `npm run test:browser` | Playwright tests in installed Google Chrome, at desktop (1440×900) and phone (390×844) sizes. Starts or reuses the dev server. |

Before calling a change done, run all three checks: `npm test`, `npm run build`, `npm run test:browser`.

One file at a time: `node --experimental-strip-types --test tests/market.test.ts`, or `npx playwright test --project=mobile` for one browser size.

## Where things live

- `src/main.tsx` → `src/app/App.tsx`: page history (`go`, `back`), the open dialog, `update()`, `ageUp()` and `show()`, all provided through `useGame()` (`src/app/GameContext.tsx`).
- `src/app/navigation.ts`: the `Page` (sections and sub-pages) and `Dialog` types.
- `src/app/storage.ts`: saves in local storage under `everpath.lives.v1`.
- `src/sim/year.ts` `advance()`: everything that happens when the player ages up.
- `src/sim/actions/index.ts`: which action sources feed each section, plus `findAction()`.
- `src/sim/energy.ts`: the adult energy budget. Every effective use of a limited action costs adults 1 energy, so tests that press many adult actions in one year can run out (age up, or use a child).
- `src/sim/cast.ts`: who a story is about (`about` in events.json), `{name}`/`{first}`, and people's memories. Show stories through `tell()` so names are filled in.
- `src/data/achievements.ts` and `src/sim/achievements.ts`: achievements. The player has no life goal; `src/data/goals.ts` holds nine families of three stages that become `goal-<id>-1` to `-3` achievements, checked after every action and age up. `mergeEarned()` adds a life's achievements to `Save.earned` and puts the ones no earlier life had in `Life.newAchievements`. No achievement may come from hurting or killing anyone.
- `src/sim/sheet.ts`: a person's full sheet (`newSheet()`, `giveCareer()`, `occupationOf()`, `addTimeline()`). `Person.health` is now `p.stats.health`; discipline, karma and stress show only as words (`statWord()` in `src/data/statWords.ts`), for people too. Create people with `newcomer()` or `kin()` so they get a sheet and an agenda.
- `src/data/agendas/` and `src/sim/agenda.ts`: hidden agendas. An `Aim` (one per career in `careers.ts`, the rest in `life.ts`), a `Motive` (`motives.ts`), and sometimes a deadline and a second wish, drawn by `startAgenda()`. `Person.known` counts clues and `confirmed` names the dream. The help and hinder options are the `dream` entries in `src/data/interactions/dream.ts`. Aim stages read the whole `Life`, so aims about real people test real people.
- `src/sim/peopleYear.ts`: each person's yearly life (school, work, love, moves, illness, timeline), called from `familyYear()` in `year.ts`. Keep it cheap: it runs for every living person every age up.
- `src/sim/fights.ts` and `src/sim/charges.ts` with `src/data/charges.ts`: squabbles that turn into fights, charges, hearings and custody. A fight's result card gets its red damage bar from `takeDamage()` (it reads and clears the last fight's damage, so call it once per card).
- `src/sim/moments.ts`: person moments. About 0.75 a year, a person comes to the player with a story (`people_` ids and the other `about` stories); they wait in `Life.moments` after the year's story, and age up waits until they're answered. Tests that call `decide` or `ageUp` may find a moment coming up next, so pin `Math.random` or answer it.
- `src/sim/dating.ts`: meeting people (dates, hookups, new friends, adoption). `meetCandidate()`, `meetFriend()` and `offerAdoption()` make strangers who wait in `Life.candidate` (outside `family`) until the player says yes or no; `acceptCandidate(l, childId)` picks the adopted child. The actions are in Activities (Meet people).
- `src/data/countries.ts` builds every country from `src/data/world/` (one file per continent). Detailed countries set `tax` and `medical`; scaffolds get them from `income`. `Life.city` is a plain name, so city names must be unique within a country. Moving abroad is `moveChoices()` in `src/sim/actions/activities.ts`, shown on the `world` and `continent` sub-pages.
- `src/data/interactions/` and `src/sim/interact.ts`: every interaction with a person is a catalog entry (types in `types.ts`, list in `index.ts`), bound into an action by `interact.ts`, which scores toned ones on a 0–100 bar; `src/sim/bars.ts` puts the bars on result cards. Tests that press scored interactions pin `Math.random`.
- `src/sim/director.ts` labels stories (theme, intensity, mood), keeps `Life.tension` and multiplies `selectStory`'s weights; `src/data/tones.ts` holds the five story tones, read through `knobs(l)` in `src/sim/tone.ts`. `src/sim/setbacks.ts` runs the economy, layoffs, being passed over and yearly reviews. Tests that call `decide` should expect a possible second story (a tone's `second` chance) or pin `Math.random`.
- `src/data/naming/` (one file per naming region, listed in `index.ts`) and `src/sim/naming.ts`: names by region. A country's `naming` picks its region. `newcomer(l, role, age)` makes a mostly local stranger and takes no surname; family comes from `kin(l, role, age, parents)`, which passes family names on by the region's rule. Use `givenOf(p)` for a first name, since some regions put the family name first.
- `src/sim/world.ts`: world events (kinds and headlines in `src/data/worldEvents.ts`). `worldYear()` runs first in `advance()`; `worldConditions()` feeds `storyConditions`, and `worldCost()` and `inBoom()` reach living costs and bonuses.
- `src/sim/generate.ts`: stories made from `src/data/storyTemplates.ts`. A pending generated story (id `gen:…`) is kept in `Life.generated`, so read the pending story with `pendingStory(l)`, not `findStory(l.pending)`.
- `src/sim/market.ts` and `src/sim/ownership.ts` with `src/data/stores.ts` and `src/data/issues.ts`: the marketplace and what the player owns. `drawMarket()` fills `Life.market` with each store's stock (at age-up, on a move abroad and in the save upgrade, never when a page opens); buying a home or vehicle removes its listing, while everyday listings stay. `ownershipYear()` runs right after `finances()` and wears, values and breaks homes and vehicles and pays rent; `finances()` pays each home's mortgage. Holding actions (fix, renovate or service, move in, rent out, sell) and the bulk buttons live in `ownership.ts`; homes and vehicles sell through `askOffer()` and `sellHolding()`. Tests buy through `stocked()` in `tests/stockHelper.ts`, since the stock is random.
- `src/sim/work.ts`: jobs, projects, points, deadlines and the team (boss and coworkers are people in the `work` group). Career content is data: one kit per career in `src/data/work/kits/` (listed in `src/data/workProjects.ts`), plus shared field pools in `src/data/work/fields.ts`. A new career needs both a track in `careers.ts` (with `top` pay and a `talent` skill; keep peers within about 20%) and a kit; tests check every template slot.

## Code layout and rules

- `src/data/` holds content and `src/sim/` holds rules. Keep React out of both. Simulation functions change a `Life` in place. UI code changes state only through `update()` from `useGame()`, which works on a copy of the save.
- Import local files with their extension (`./life.ts`, `./App.tsx`). Node runs the unit tests by stripping types, so use only erasable TypeScript: no `enum`, `namespace` or constructor parameter properties. The `lib` setting is ES2022, so methods like `toReversed()` and `findLast()` don't type-check. Use `[...a].reverse()`.
- `tsconfig.json` has `noUnusedLocals` and `noUnusedParameters`, so remove leftover imports.

### Actions (`src/sim/actions/`)

- Each area exports an `ActionSource`, listed under its section in `index.ts`. `findAction()` searches every source by `id`, so ids must be unique across all of them. A test checks every age from 0 to 18.
- An action takes effect 3 times a year by default. Pressing it again does nothing and costs nothing until the player ages up. Use `limit: 1` for once-a-year events. Use `limit: unlimited` for purchases and one-off choices, such as buying, quitting, joining, moving or tests. Actions that share a `key` share one limit.
- Stat gains have diminishing returns (`statChange` in `effects.ts`), and several rules read happiness, karma, stress and discipline. Tests that assert exact stat or bond changes should pin those stats first, since `createLife` randomizes them. When a rule starts reading a stat, update `statHelp` in `src/ui/theme.ts`.
- Record money with `transfer(l, amount, label)`, which writes the ledger. `applyEffects` with `money` labels the entry "Story decision", so use it only in stories.
- Create people with `newcomer(l, role, age)`, or `kin(l, role, age, parents)` for family. Plain `person()` needs a naming region and can repeat the player's full name.
- `log()` stores journal entries newest first, so `l.entries[0]` is the latest. The journal displays them oldest first, under one heading per age, showing each entry's text after an emoji bullet from `categoryTheme` (or the emoji the text opens with; world news also shows its title). So write `log()` text that makes sense on its own; stories log their description followed by the chosen outcome.

### Saves

When `Life` or `Save` changes shape, do all of these together:
1. Bump `version` in `Save` (`src/sim/types.ts`) and in `starter()` (`src/sim/life.ts`).
2. Add an upgrade step in `src/sim/migrate.ts` that converts old data, not just adds defaults.
3. Update `src/sim/validation.ts`.
4. Add a unit test that upgrades an old save.
5. Update the version number in README's "Saving" section.

### Stories (`src/data/events.json`)

- Each story `id` must be unique, and each `requires` condition must exist in `storyConditions()` in `src/sim/stories.ts`. Tests check both.
- Check for an existing story on the same theme before adding one.
- Every choice costs something or trades: none may be at least as good as another on every effect, and all-upside stories need `"gift": true` (at most 15%). The kindest choice may be best by `choiceNet` in at most half of the stories where karma differs. `tests/choices.test.ts` checks stories and templates. Pin `mood` and `intensity` on a story if a change to its effects would move its label.
- Discipline, karma and stress are hidden: never show their numbers (cards, previews, objectives, goal details, help text). Use `statWord()` from `src/data/statWords.ts`, and only `visibleStats` in `changes()`.
- When editing the file with a script, keep its format: 1-space indentation and real Unicode characters (Python: `json.dump(..., indent=1, ensure_ascii=False)`).

## Interface rules

- The interface is phone-only. Every screen uses the phone layout, centered in a column `--phone` wide (`src/styles/base.css`). Don't add desktop layouts or wide-screen breakpoints. The only width rule, `max-width: 360px`, shrinks details on very small phones.
- Styles live in three files: `base.css` (elements and shared parts), `game.css` (layout), `panels.css` (avatars, school panels, event cards, Back button). On pages, action lists and headings run edge to edge (`.system-content .action-section`).
- Keep pages short. Put lists of people, rosters and interactions on their own page behind a button (`NavSection` → a `SubPage` in `src/app/navigation.ts` and `src/ui/pages/SubPages.tsx`), not inline and not in a dialog.
- Every action ends with a result card: `show(outcome, true)` with `changes(before, after)` from `src/ui/outcome.ts`. Closing it goes to the journal, and the floating Back button returns to the previous page. Yearly stories use the same `EventCard`.
- A full-width row's right edge says what it does (`Icon` names): `right` (chevron) opens a page, `more` ("…") acts or opens options, `check` is done for the year, `lock` isn't open yet. Long lists get section bands (`NavSection`/`PeopleList` titles). Show options the player can't use yet greyed out with their reason (`locked` on an action spec or `NavItem`), not hidden.
- Corners are square: no `border-radius` except on popups (`.modal`, the event card and its tag, change chips and choice buttons) and true circles (`50%`: avatars, dock icons, the Age up orb). Keep text readable: secondary text uses `--muted` (#4a554d) at weight 500 or darker, and greyed-out rows use solid colors, not opacity, on their text. Cards, boxes, buttons and filter chips are outlined with `--edge` (2px, #b8c3b1); rows inside a list keep thin 1px dividers.
- Show 0–100 values (bonds, stats, fame, popularity, grades) with `Meter` from `components.tsx`, not as a bare percentage; add `number` where the exact value matters and `inButton` inside a row button. Money, energy and points stay numbers.
- Everything gets an emoji: every action and interaction spec sets `emoji`, and headings, page and dialog titles, metric labels and menu items get theirs from `labelEmoji` in `src/ui/theme.ts`, drawn by `Label` from `components.tsx` (`aria-hidden`, so accessible names don't change). `tests/emoji.test.ts` checks actions and groups. Only controls use lucide icons from `src/ui/Icon.tsx`: row ends (`right`, `more`, `check`, `lock`), Back, close, the menu button, Age up and milestone markers. Write interface text in sentence case and plain words.

## Checking changes in a browser

- The in-app browser shares local storage with the dev server, which holds the owner's saved lives. Don't play through, age up or clear those lives to test something.
- To look at a screen, use a fresh browser profile instead. Write a temporary Playwright spec in `tests/browser/` that saves screenshots outside the project, run it with `npx playwright test <file> --project=mobile`, then delete it.
- If you change a flow the browser test covers (`tests/browser/play.spec.ts`), update the test in the same change. The emojis in buttons are `aria-hidden`, so they aren't part of a button's accessible name.

## Docs to keep current

After each feature batch, update README.md:
- **Play:** describe what changed for the player.
- **Adding content:** any new kind of content or field.
- **Architecture:** counts such as the number of stories and stores.
- **Saving:** the save version.
- **Development log:** add one numbered entry.

DESIGN.md and PRODUCT.md describe the look and the product. Update them when the layout or core loop changes. They are currently out of date (they describe free moments and a desktop layout), so where they disagree with this file or the code, follow this file and the code.
