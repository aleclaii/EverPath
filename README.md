# Everpath

Everpath is an original life simulator for desktop and mobile. Every screen uses the phone layout: on wider screens the game sits in a phone-width column over the valley artwork, set by `--phone` in `src/styles/base.css`. Its first screen opens Alex Morgan's journal at age 16. Choose **New life** to customize a newborn, or **Age up** to keep playing Alex. Open **Saved lives** to switch between characters.

It is a static site: HTML, JavaScript, CSS, fonts and artwork, with no server code. Games save in the browser.

## Run locally

Use Node.js 24 or newer.

```sh
npm ci
npm run dev
```

| Command | What it does | Address |
| --- | --- | --- |
| `npm run dev` | Development server with live reload | http://127.0.0.1:5173 |
| `npm run dev:lan` | Same, reachable from other devices on your network (for testing on a phone) | The network URL Vite prints |
| `npm start` | Builds, then serves the production build locally | http://127.0.0.1:4173 |
| `npm run build` | Type-checks and writes the static site to `dist/` | |
| `npm run preview` | Serves an existing `dist/` | http://127.0.0.1:4173 |

Ports are fixed in `vite.config.ts`. A command fails instead of switching ports when its port is busy. Games save to the browser's local storage, separately for each address, so lives saved on port 5173 don't appear on port 4173. Clear site data only if you intend to erase those lives.

## Play

- Use any action as often as you like. Most actions only take effect three times a year; after that they do nothing and cost nothing until you age up. Each action shows how many effective uses it has left.
- Each stage of childhood has its own activities: babies play peekaboo, young kids build blanket forts, preteens run lemonade stands, and teens cram for tests. Some last only for that stage; others, like chess, cooking and hiking, stay available for life.
- Grow up through childhood firsts, school stages with a class and teacher, report cards, and subject grades. Learn to ride a bike and swim, ask for a pet, do chores, and negotiate your allowance.
- Join clubs and teams from the 20 your school offers each year, out of 200. Clubs, school, sleep, and part-time work all take hours from a 168-hour week. A full week blocks new commitments and raises stress.
- Build skills, popularity, and a record that counts toward college applications. Earn a driving license, go to dances and camp, and deal with detention.
- Families change: parents may separate, stepfamilies form, and new siblings and half-siblings arrive.
- Age up to settle the year's income, taxes, expenses, education, promotions, family changes, and health. Resolve the new story to continue.
- Every action, story choice and age up ends with a result card. It shows what happened, the year's other events, and which stats, grades, money and achievements changed. Stories and results share one card, in `src/ui/EventCard.tsx`.
- Your class, each club, each kind of relationship, and each person and pet have their own page, opened from a button. After an action you land on the journal to read what happened; **Back**, above the Activities button, returns to where you were.
- Read the journal to revisit choices. It runs from birth at the top to the latest year at the bottom, and opens scrolled to the newest entry. Tap a stat or character portrait to inspect all seven attributes.
- Earn money in ways that fit your age, from a baby food audition to washing cars, DJing parties or driving for a ride-share app. Find them under Assets → Earn money.
- Shop in the marketplace (Assets → Visit the marketplace): 18 stores, from a candy shop and toy store to a mall, bike shop, car and boat dealers, an aircraft dealer and a real estate agency. Each store has its own stock and age limits. Vehicle dealers need the matching license, earned under Activities → Licenses. Kept purchases join your assets and can be sold later; everyday items resell for 75% of the price.
- Choose from 44 careers on the job board (Career → Job board), grouped by field: business and money, creative arts, media, health and care, emergency services, public service, science and technology, research, skilled trades, food, the outdoors, sports, travel, and a few jobs off the books. Some need a degree, a clean record, enough smarts or a pilot license. Earn qualifications, build a business, buy a home, or move to another country. All economic values are fictional.
- Every job has a current project, named the way that career would: a dish in a kitchen, a case at a law firm, a lesson plan at a school, a job for the Underworld. Each has an emoji, 2 to 5 milestones and a deadline of 1 to 3 years, and sometimes a bonus objective. Projects are generated, so no two are quite alike, and they grow with your rank.
- Move the project along from Career with "Work on the …", your career's own action (such as "Taste-test with the team" or "Prepare a witness"), and by collaborating with coworkers. Finishing earns promotion points and a cash bonus. Your boss's and your team's opinion of you raise the points, and a bonus objective adds half again.
- Fill the points bar to be promoted at your next birthday. Miss a deadline and you keep only some points, and your boss thinks less of you. Keep missing with an unhappy boss and you get a final warning, then may be let go, unless a coworker who really likes you covers for you.
- Your team (Career → Your team) is a boss and 4 to 6 coworkers. Help them, collaborate, grab a coffee or take credit for their work; give the boss updates or pitch ideas. Coworkers get promoted, leave, and sometimes turn into rivals. When you leave a job, coworkers you were close to stay on as friends.
- After death, read the life summary and continue as a surviving child. The original life stays available with its journal and achievements.

## Architecture

| Path | Responsibility |
| --- | --- |
| `src/data/` | Game content: `events.json` (224 stories), `clubs.ts` (200 clubs in 10 categories), `school.ts` (stages, subjects, the week, colleges), activities, part-time jobs, pets, childhood firsts, countries, careers, `stores.ts` (18 stores), `hustles.ts` (ways to earn), `workProjects.ts` with `work/` (project kits for 44 careers in `work/kits/`, 14 shared field pools in `work/fields.ts`), achievements, names |
| `src/sim/` | Rules, independent of React: `life.ts` (new lives, inheritance), `year.ts` (aging up), `school.ts` (grades, class, clubs), `schedule.ts` (the weekly hours budget), `growingUp.ts` (firsts, family changes, pets, popularity), `work.ts` (projects, points, deadlines, the team), `stories.ts`, `queries.ts`, `effects.ts`, `validation.ts`, `migrate.ts` (upgrading old saves) |
| `src/sim/actions/` | Everything the player can do, one file per area, combined in `index.ts` |
| `src/app/` | `App.tsx`, the `useGame()` context, page and dialog types, and save storage |
| `src/ui/` | Header, dock, journal, shared components, `pages/` and `dialogs/` |
| `src/styles/` | `base.css` (elements and shared components), `game.css` (game layout), `panels.css` (avatars, school panels, event cards, the Back button) |
| `tests/` | Unit tests (simulation, storage) and Playwright browser tests at desktop and phone sizes |

Simulation functions change a `Life` object directly. The UI never changes React state in place: `update()` from `useGame()` copies the save, applies the change and stores the result.

## Adding content

- **Story:** add an object to `src/data/events.json`. `requires` takes conditions from `storyConditions()` in `src/sim/stories.ts`, such as `student`, `club`, `sports`, `pet`, `teenJob`, `stepfamily`, `divorced`, `popular` or `license`, or a country tag such as `"japan"`. A choice's `next` queues a follow-up story, which must require `"followup"`. A `bond` effect goes to the person the story is about, worked out from its conditions and category. Set `"bondWith": ["Grandparent"]` to choose the person yourself.
- **Story condition:** add a line to `storyConditions()`.
- **Activity:** add an entry to `src/data/activities.ts`, in its age section. It appears in Activities automatically. Set `maxAge` for activities that end with a stage of childhood (leave it out to keep them available for life), `skills` to train skills, `needs` to require a childhood first such as `"bike"`, `pay` for earnings and `grades` to move school grades.
- **Club:** add a name to its category in `src/data/clubs.ts`, optionally with a minimum age, such as `['Rowing', 12]`. The category sets weekly hours, the skill trained, and yearly effects.
- **Store or store item:** add it to `src/data/stores.ts`. Items with a `kind` are kept as assets; items without one are used up. Set `license` or `minAge` on a store to restrict it, and add a yearly rate for a new kind to `appreciation`.
- **Way to earn money:** add an entry to `src/data/hustles.ts` with an age range, a pay range and any requirements.
- **Part-time job, pet species or childhood first:** add an entry to `src/data/jobs.ts`, `src/data/pets.ts` or `src/data/milestones.ts`.
- **Other action:** write an `ActionSource` in `src/sim/actions/` (copy a nearby one) and list it under its section in `src/sim/actions/index.ts`. An action takes effect three times a year by default. Set `limit` to change that, or `limit: unlimited` for choices such as buying, quitting or moving. Actions that share a `key` share one yearly limit.
- **Country, career or school:** add an entry to the matching file in `src/data/`. Careers can require a qualification, a minimum of smarts, or a clean record, and can carry a yearly legal risk. A new career also needs a project kit (below); a test checks every career has one.
- **Work projects:** each career has a kit in `src/data/work/kits/` (listed in `src/data/workProjects.ts`): what it calls a project (`noun`), emoji, name templates, employer templates, word pools, milestone sets, yearly `events`, bonus `objectives` and a special work action. Templates fill each `{slot}` from the kit's `words`, its fields' words or `sharedWords` (`{surname}`, `{season}`, `{bright}`), so `'{style} {dish} for {occasion}'` needs `style`, `dish` and `occasion` lists. Milestone sets list at least 5 steps in order; each project keeps the first and last and picks some between. To add variety, add a template, more words, an event or an objective; no code changes.
- **Work fields:** `fields` on a kit names pools in `src/data/work/fields.ts` that related careers share (for example `care` for doctors, nurses, vets and paramedics). About a third of a career's projects, milestones and events come from its fields. Field templates may use only the field's own words and the shared words. Each field is also a story condition, `field_<id>`, for decision stories about that line of work. The first field places the career on the job board.
- **Work event:** `{title, text, effects, work, boss, coworker, team, points, pay}`, every change optional. `{boss}`, `{coworker}`, `{project}` and `{company}` in the text are filled in. `pay` is a share of a year's salary. One may happen each year (65%).
- **Bonus objective:** `{kind, text, …}`. Kinds: `team` (with `count` coworkers), `solo`, `early`, `boss` (`min`), `stat` (`stat` with `min` or `max`) and `skill` (`skill` with `min`). Checks live in `objectiveMet()` in `src/sim/work.ts`.
- **Achievement:** add `{id, name, description, unlocked}` to `src/data/achievements.ts`.
- **Icon:** register it in `src/ui/Icon.tsx`. Unknown icon names render as a leaf.
- **Save shape:** when `Life` or `Save` gains fields, bump `version`, add an upgrade step to `src/sim/migrate.ts`, and extend `src/sim/validation.ts`.
- **Dialog:** add a component in `src/ui/dialogs/`, a `kind` in `src/app/navigation.ts`, and a case in `src/ui/dialogs/index.tsx`.
- **Page:** add a `SubPage` kind in `src/app/navigation.ts` and a case in `src/ui/pages/SubPages.tsx`, wrapped in `PageFrame` for the title and Back. Open it with `go(page)`, for example from a `NavSection` button.

The tests check that every story condition is known and that follow-up stories exist.

## Verify

```sh
npm test
npm run build
npm run test:browser
```

Browser tests target an installed Google Chrome and start or reuse the development server.

## Deploy

Upload the contents of `dist/` to any static host, such as Cloudflare Pages, Netlify, GitHub Pages or an S3 bucket. Asset paths are relative, so the site also works from a subfolder. The site doesn't need SPA rewrites or any server configuration.

### Why there is no Worker

An earlier version served the site from a Cloudflare-style Worker. It also offered account backups through a D1 database. Its build packed every file in `dist/` into the Worker script as base64 text. That approach had five problems:

- **Size:** base64 adds a third to every file. The 574 KB valley artwork alone became about 765 KB, and the script reached 1.36 MB (826 KB gzipped). That is close to the 1 MB compressed limit on free Worker plans.
- **CPU:** every request decoded the file again from base64.
- **Cold starts:** the runtime parsed the whole script before it could answer any request.
- **Caching:** every image or CSS change produced a new Worker. Static files missed edge caching and conditional requests.
- **Duplication:** Vite also copied `public/` into `dist/server/`.

The game itself never needed a server, so the site now builds as plain static files. If account backups return, keep the static files on the host's static asset serving, such as Workers Static Assets or Pages. Then have a small Worker handle only `/api/*`, so asset requests never run code. The old backend is in `backups/pre-refactor-2026-12-07.tar.gz`, under `backend/` and `drizzle/`.

## Saving

Saves are at version 6. Older saves are upgraded on load; version 5 saves turn a project's bonus name into the matching objective; version 4 saves with a job get a company, a boss and coworkers, a first project, and promotion points carried over from their old performance; version 3 saves keep their driving license in the new license list. Version 1 saves from before the early-game update also get subjects, a class, and the childhood firsts their age implies.

Device saves include the active character, pending decision, family members, transactions, achievement collection, and past lives. If a stored save can't be read, the game copies it to `everpath.lives.v1.unreadable` in local storage, starts a new game, and keeps saving. If the copy can't be made, the session stays temporary so the old data is never overwritten. Saves from other tabs sync automatically. Browser-local simulation is player-controlled. Competitive leaderboards are outside this release.

## Development log

1. Built the character model and local save slots, then tested generated families, stat bounds, serialization, and inheritance.
2. Added the event catalog and annual settlement. Simulation tests exercise complete lifetimes, pending choices, and follow-up eligibility.
3. Connected school, twelve career tracks, relationships, health, debt, businesses, relocation, fame, and legal consequences. Added regression tests for these interactions.
4. Adapted the interface to the supplied mobile layout. Desktop adds shortcuts beside the journal. Both sizes keep the action dock, Age up, and status bars in reach.
5. Added account backups, tested ownership and revision handling against SQLite, and exercised the main browser flows at desktop and phone sizes.
6. Restructured the code into data, simulation, action and UI modules. Removed the Worker and account backups to make the site fully static. Fixed story bond effects, which went to the first relative listed instead of the person in the story. Fixed unreadable saves, which used to stop all saving for the session.
7. Expanded ages 0–18: 15 new activities, 200 clubs with yearly offers, classes and teachers, subject grades and report cards, a weekly hours budget, skills, popularity, pets, part-time jobs, chores and allowance, driving, college applications, detention, family changes with stepfamilies, childhood firsts, 22 new stories, 7 new achievements, categorized relationships, and emoji portraits.
8. Replaced the three free moments a year with per-action limits. Actions can be pressed freely, and each one only takes effect a set number of times a year, three by default.
9. Dropped the separate desktop layout and its sidebar of quick actions. Wider screens now show the phone layout in a centred column, and dialogs fit that column.
10. Replaced the disappearing notification with result cards after every action, decision and age up. Yearly stories use the same card, and the journal reads oldest first.
11. Moved class and club rosters, relationship groups, and people and pets onto their own pages with Back history. Actions now end on the journal. Generated people no longer share the player's full name.
12. Added 33 activities across four childhood stages (0–3, 4–8, 9–13, 14–17). 17 of them end with their stage and 16 stay available for life, and every activity now has an emoji.
13. Added 48 stories (12 for ages 0–3, 10 each for 4–8, 9–13 and 14–17, and 6 about money and possessions), 22 ways to earn money across every stage, an 18-store marketplace, and motorcycle, boating and pilot licenses.
14. Made work project-based. Every job has a generated project with milestones, a deadline and sometimes a bonus objective, a boss and 4 to 6 coworkers with work interactions, a points bar for promotion, project bonuses, warnings and firing, and yearly office changes. Project kits for all 12 careers live in `src/data/workProjects.ts`. Saves moved to version 5.
15. Added 32 careers (44 in all) and a job board grouped by field. Careers in the same field share projects, milestones, yearly work events and bonus objectives through 14 field pools, and each career adds its own. Added stat, skill, solo and team-size objectives, yearly work events, 28 decision stories about each field, a pilot license requirement for flying, and bosses who move up with you and retire. Saves moved to version 6.

## Artwork

The original valley is stored in `public/art/valley.webp`. It was generated with the built-in ImageGen tool from the following direction.

> A panoramic, detailed pixel-art river valley at golden hour. A turquoise river winds toward a village of warm-roofed cottages beneath layered sage mountains. A backpacked explorer watches from the flower-covered right foreground. Shaded trees frame the left side for interface lettering. Edge-to-edge artwork without text or interface elements.
