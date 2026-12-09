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
- From 18, each year also has an energy budget, shown as ⚡ beside your age. Every effective use of a limited action costs 1 energy, including time with people and work on your project; purchases and one-off choices such as taking a job or moving are free. Energy comes from your free time: about 15 with no job and 9 with a full-time job. Poor health, high stress, young children and old age lower it, and an Ambitious personality raises it by 1. It never drops below 4. When it runs out, limited actions wait until your next birthday, so work, family, friends and health compete for the same year.
- Every stat does something, and the character profile says what. Happiness of 80 or more gives an adult an extra unit of energy, and below 30 costs one. Karma of 75 or more makes people warm to you faster. Stress burns you out at work. Improvements count for less once a stat is high (half above 70, a quarter above 85), happiness and stress drift back toward ordinary each year, and karma fades unless you keep earning it, so stats don't settle at 100. An activity's details show the stats it changes before you spend energy on it.
- Choices cost something. Arguing relieves your stress but hurts the bond; an affair is a thrill with an even chance of being found out. A mystery box is worth a little less than its price on average and counts three times a year. A kept item's effects count once a year, so reselling can't farm stats. A shop's staff each add less than the last, so profit peaks at about 14; budget prices are steady and premium prices a gamble; expanding adds only part of its cost to the shop's value. Bankruptcy also takes retirement savings.
- Each life has a story tone, chosen when it starts and changeable from the game menu: Standard, Gentle (fewer setbacks, more hopeful moments), Harsh (setbacks are common and hit harder), Eventful (more happens, sometimes two stories a year) or Quiet (fewer upheavals, more about your people). The tone sets how often career setbacks come and which stories you see; it never changes illness or death.
- The year's story reacts to your life. Stories about what you've been doing lately come up more, the same kind of story rarely comes twice in a row, and tension builds through calm years until something big happens, then eases off.
- Careers can stall. Recessions come and go, and in one, jobs are cut (tech and business most, public services least) and bonuses shrink. A boss who rates you poorly may give your promotion to a coworker, who becomes a rival. The upper ranks need your career's skill, rising to 80 at the top. A year with nothing finished and a cold boss brings a poor review, and a second gets you let go. The work panel says which of these you face, and stories follow each setback.
- At 18 you choose a life goal (Activities → Choose a life goal): a fortune, a close family, a household name, climbing to the top, mastering a craft, a circle of friends, a kind heart, a life of learning, or living to 100. Each goal has three stages. Reaching one lifts your happiness and is written in the journal, the last unlocks the "A dream come true" achievement, and the life summary says how far you got. You can change your goal; the new one counts from where you stand, with no reward for stages you already passed.
- Each stage of childhood has its own activities: babies play peekaboo, young kids build blanket forts, preteens run lemonade stands, and teens cram for tests. Some last only for that stage; others, like chess, cooking and hiking, stay available for life.
- Grow up through childhood firsts, school stages with a class and teacher, report cards, and subject grades. Learn to ride a bike and swim, ask for a pet, do chores, and negotiate your allowance.
- Join clubs and teams from the 20 your school offers each year, out of 200. Clubs, school, sleep, and part-time work all take hours from a 168-hour week. A full week blocks new commitments and raises stress.
- Build skills, popularity, and a record that counts toward college applications. Earn a driving license, go to dances and camp, and deal with detention.
- Families change: parents may separate, stepfamilies form, and new siblings and half-siblings arrive.
- Age up to settle the year's income, taxes, expenses, education, promotions, family changes, and health. Resolve the new story to continue.
- Every action, story choice and age up ends with a result card. It shows what happened, the year's other events, and which stats, grades, money and achievements changed. Stories and results share one card, in `src/ui/EventCard.tsx`.
- Your class, each club, each kind of relationship, and each person and pet have their own page, opened from a button. After an action you land on the journal to read what happened; **Back**, above the Activities button, returns to where you were.
- Lists are built to scan. The right edge of a row says what it does: a chevron opens a page, "…" does something or opens options, a check means it's done for the year, and a lock means it isn't open yet. Long lists are split into bands: Relationships into family (with pets), love, friends, work and those who have died, each of whom says how long ago, and big groups such as extended family or classmates and teachers by role. Options you can't use yet stay in the list, greyed out with the reason ("Opens at age 9.", "Requires a driving license."), including activities that open within the next three years (two per group) and moving abroad from 15.
- Values out of 100 show as bars rather than percentages: how each person, pet, boss and team feels about you (on their rows and pages), fame, popularity, grades and the report card, and each stat in the character profile. Where the exact value matters, as on a person's page, in the profile and in the stat bars at the bottom, a small number sits beside the bar. Screen readers hear every value.
- Emoji run through the whole interface: every action, interaction, part-time job and achievement has its own, and page titles, section headings, metric labels, dialog titles, the game menu and the stat cards carry one too. The small arrows, "…", ticks and locks at the end of rows stay as plain icons, so they still read as controls.
- Read the journal to revisit choices. It runs from birth at the top to the latest year at the bottom, and opens scrolled to the newest entry. Tap a stat or character portrait to inspect all seven attributes.
- Earn money in ways that fit your age, from a baby food audition to washing cars, DJing parties or driving for a ride-share app. Find them under Assets → Earn money.
- Shop in the marketplace (Assets → Visit the marketplace): 18 stores, from a candy shop and toy store to a mall, bike shop, car and boat dealers, an aircraft dealer and a real estate agency. Each store has its own stock and age limits. Vehicle dealers need the matching license, earned under Activities → Licenses. Kept purchases join your assets and can be sold later; everyday items resell for 75% of the price.
- Choose from 44 careers on the job board (Career → Job board), grouped by field: business and money, creative arts, media, health and care, emergency services, public service, science and technology, research, skilled trades, food, the outdoors, sports, travel, and a few jobs off the books. Some need a degree, a clean record, enough smarts or a pilot license. Earn qualifications, build a business, buy a home, or move to another country. All economic values are fictional.
- Be born in, or move to, any of 197 countries on six continents. 64 are detailed, with hand-set taxes and doctor fees and five or more cities (US states have one to three cities each, and Canada, the UK, Japan, Australia, Germany, India, China, Brazil and Mexico group cities by region). The rest are scaffolds: playable, with five to ten cities and an economy estimated from income. Wages and living costs follow the country, so moving is a real decision. Adults move from Activities → Move abroad, which lists the countries of each continent with their wages, costs and tax.
- Careers that are alike pay alike: doctors and lawyers, the three tech careers, police and firefighters, the trades. Each job lists its pay range on the job board, from the first rank to the top. Star careers (acting, music, sports, content creation, writing, fashion) start poorly paid and are hard to climb: each rank past the second also needs 25 more fame. Fame multiplies their pay, so a famous star can earn many times what an unknown one does. Politics is hard to climb too. Dangerous jobs (firefighting, policing, the military, sports, paramedics, trades, farming) can injure you, public service pays a stronger pension, and the Underworld pays well but brings court summonses.
- Every job uses a skill, such as technology for developers or crafts for chefs. Working trains it, and at 60 each press of work does an extra unit, so hobbies that build the skill pay off at work. Stress of 80 or more burns you out and costs a unit per press. In a public career, fame creeps up slowly and slumps more often the higher it gets; breakout years, likelier with real skill, are the main way to the top. Outside a public career, fame fades by 2 a year. The promotion panel shows all of this.
- Some stories are about a particular person in your life, by name: a rival at work, the coworker who covered for you, someone whose work you took credit for, a boss who has given up on you or wants to mentor you, an old coworker starting a company, a close friend moving away, a friend you've drifted from, an ex, a partner who feels like a stranger, an aging parent, a grown or distant child, a grandchild, a sibling. People remember what happened: what you choose can turn a rival into an ally, and some choices bring that person back in a later year.
- Every job has a current project, named the way that career would: a dish in a kitchen, a case at a law firm, a lesson plan at a school, a job for the Underworld. Each has an emoji, 2 to 5 milestones and a deadline of 1 to 3 years, and sometimes a bonus objective. Projects are generated, so no two are quite alike, and they grow with your rank.
- Move the project along from Career with "Work on the …", your career's own action (such as "Taste-test with the team" or "Prepare a witness"), and by collaborating with coworkers. Finishing earns promotion points and a cash bonus. Your boss's and your team's opinion of you raise the points, and a bonus objective adds half again.
- Fill the points bar to be promoted at your next birthday. Miss a deadline and you keep only some points, and your boss thinks less of you. Keep missing with an unhappy boss and you get a final warning, then may be let go, unless a coworker who really likes you covers for you.
- Your team (Career → Your team) is a boss and 4 to 6 coworkers. Help them, collaborate, grab a coffee or take credit for their work; give the boss updates or pitch ideas. Coworkers get promoted, leave, and sometimes turn into rivals. When you leave a job, coworkers you were close to stay on as friends.
- After death, read the life summary and continue as a surviving child. The original life stays available with its journal and achievements.

## Architecture

| Path | Responsibility |
| --- | --- |
| `src/data/` | Game content: `events.json` (262 stories), `clubs.ts` (200 clubs in 10 categories), `school.ts` (stages, subjects, the week, colleges), activities, part-time jobs, pets, childhood firsts, `countries.ts` with `world/` (197 countries, one file per continent), careers, `stores.ts` (18 stores), `hustles.ts` (ways to earn), `workProjects.ts` with `work/` (project kits for 44 careers in `work/kits/`, 14 shared field pools in `work/fields.ts`), `goals.ts` (9 life goals), `tones.ts` (5 story tones), achievements, names |
| `src/sim/` | Rules, independent of React: `life.ts` (new lives, inheritance), `year.ts` (aging up), `school.ts` (grades, class, clubs), `schedule.ts` (the weekly hours budget), `growingUp.ts` (firsts, family changes, pets, popularity), `work.ts` (projects, points, deadlines, the team), `cast.ts` (who a story is about, and memories), `director.ts` (story labels, tension and how the year's story is weighted), `setbacks.ts` (the economy, layoffs, being passed over and reviews), `tone.ts`, `energy.ts` (the adult energy budget), `goals.ts` (life goal progress), `stories.ts`, `queries.ts`, `effects.ts`, `validation.ts`, `migrate.ts` (upgrading old saves) |
| `src/sim/actions/` | Everything the player can do, one file per area, combined in `index.ts` |
| `src/app/` | `App.tsx`, the `useGame()` context, page and dialog types, and save storage |
| `src/ui/` | Header, dock, journal, shared components, `pages/` and `dialogs/` |
| `src/styles/` | `base.css` (elements and shared components), `game.css` (game layout), `panels.css` (avatars, school panels, event cards, the Back button) |
| `tests/` | Unit tests (simulation, storage) and Playwright browser tests at desktop and phone sizes |

Simulation functions change a `Life` object directly. The UI never changes React state in place: `update()` from `useGame()` copies the save, applies the change and stores the result.

## Adding content

- **Story:** add an object to `src/data/events.json`. `requires` takes conditions from `storyConditions()` in `src/sim/stories.ts`, such as `student`, `club`, `sports`, `pet`, `teenJob`, `stepfamily`, `divorced`, `popular` or `license`, a country tag such as `"japan"` or `"south_africa"` (the name in lower case with underscores), or a continent tag such as `"europe"` or `"north_america"`. A choice's `next` queues a follow-up story, which must require `"followup"`. A `bond` effect goes to the person the story is about, worked out from its conditions and category. Set `"bondWith": ["Grandparent"]` to choose the person yourself. The story director labels each story with a theme (its category), an intensity (`everyday`, `notable` or `dramatic`, from the size of its effects) and a mood (`hopeful`, `mixed` or `hard`, from their average); set `"theme"`, `"intensity"` or `"mood"` when the guess is wrong. Setback conditions: `downturn`, `laidoff`, `passedover` and `jobless`.
- **Story tone:** tones live in `src/data/tones.ts`. Each sets `setbacks`, `mood`, `swing`, `second` (the chance of a second story a year) and `personal`; the rules read only these.
- **Story about a person:** set `"about"` to a person type from `cast` in `src/sim/cast.ts`, such as `rival`, `covered`, `wronged`, `bossCold`, `bossFan`, `formerCoworker`, `closeFriend`, `fadingFriend`, `ex`, `strainedPartner`, `agingParent`, `grownChild`, `grandchild` or `sibling`. The story only happens when that person exists. Write `{name}` or `{first}` to name them; a `bond` effect goes to them. A choice's `"remember"` or `"forget"` gives or takes a memory (such as `ally` or `mended`), which other person types can look for. Systems add memories too: `covered`, `credit`, `rival` and `coworker` (see `src/sim/work.ts`).
- **Story condition:** add a line to `storyConditions()`.
- **Activity:** add an entry to `src/data/activities.ts`, in its age section. It appears in Activities automatically. Up to three years before `minAge` it shows greyed out with "Opens at age N." (at most two per group). Set `maxAge` for activities that end with a stage of childhood (leave it out to keep them available for life), `skills` to train skills, `needs` to require a childhood first such as `"bike"`, `pay` for earnings and `grades` to move school grades.
- **Club:** add a name to its category in `src/data/clubs.ts`, optionally with a minimum age, such as `['Rowing', 12]`. The category sets weekly hours, the skill trained, and yearly effects.
- **Store or store item:** add it to `src/data/stores.ts`. Items with a `kind` are kept as assets; items without one are used up. Set `license` or `minAge` on a store to restrict it, and add a yearly rate for a new kind to `appreciation`.
- **Way to earn money:** add an entry to `src/data/hustles.ts` with an age range, a pay range and any requirements.
- **Part-time job, pet species or childhood first:** add an entry to `src/data/jobs.ts`, `src/data/pets.ts` or `src/data/milestones.ts`. Each needs an `emoji` (a first only when it has a `practice` action).
- **Other action:** write an `ActionSource` in `src/sim/actions/` (copy a nearby one) and list it under its section in `src/sim/actions/index.ts`. An action takes effect three times a year by default. Give every action, and every interaction in `src/sim/actions/relationships.ts`, an `emoji`; a new action group or heading needs one in `labelEmoji` in `src/ui/theme.ts`. `tests/emoji.test.ts` checks both. Set `limit` to change that, or `limit: unlimited` for choices such as buying, quitting or moving. Actions that share a `key` share one yearly limit. To show an action the player can't take yet, give it `locked` with the reason instead of leaving it out: the row is greyed out with the reason, and its card explains.
- **Country:** countries live in `src/data/world/`, one file per continent. A scaffold needs `name`, `iso`, `currency`, `exchange` (per US dollar), `income` (thousands of dollars per person, adjusted for prices) and five to ten `cities`; wages, living costs, tax and doctor fees are estimated from income (`economy()` in `countries.ts`). To make a country detailed, set `tax` and `medical` and give it at least five cities, optionally grouped by region (`cities: {'Texas': ['Houston', 'Austin']}`). City names must be unique within a country; tests check this and every country's codes.
- **Career or school:** add an entry to the matching file in `src/data/`. Careers can require a qualification, a minimum of smarts, or a clean record, and can carry a yearly legal risk. `layoff` sets how exposed a career is in a downturn (default 1, 0 when no employer can let you go). A new career also needs a project kit (below); a test checks every career has one.
- **Career pay and risk:** each track in `src/data/careers.ts` has a starting `salary` and a `top` salary (ranks between rise by the same proportion), and a `talent` skill. Optional: `star` (fame multiplies pay by 1 + star × (fame/100)³), `climb` (promotion points multiplier), `danger` (yearly injury chance), `pension` (share of final salary, default 0.4), `fame`, `legalRisk`. Keep careers of the same standing within about 20% of each other; a test checks the main peer groups.
- **Work projects:** each career has a kit in `src/data/work/kits/` (listed in `src/data/workProjects.ts`): what it calls a project (`noun`), emoji, name templates, employer templates, word pools, milestone sets, yearly `events`, bonus `objectives` and a special work action. Templates fill each `{slot}` from the kit's `words`, its fields' words or `sharedWords` (`{surname}`, `{season}`, `{bright}`), so `'{style} {dish} for {occasion}'` needs `style`, `dish` and `occasion` lists. Milestone sets list at least 5 steps in order; each project keeps the first and last and picks some between. To add variety, add a template, more words, an event or an objective; no code changes.
- **Work fields:** `fields` on a kit names pools in `src/data/work/fields.ts` that related careers share (for example `care` for doctors, nurses, vets and paramedics). About a third of a career's projects, milestones and events come from its fields. Field templates may use only the field's own words and the shared words. Each field is also a story condition, `field_<id>`, for decision stories about that line of work. The first field places the career on the job board.
- **Work event:** `{title, text, effects, work, boss, coworker, team, points, pay}`, every change optional. `{boss}`, `{coworker}`, `{project}` and `{company}` in the text are filled in. `pay` is a share of a year's salary. One may happen each year (65%).
- **Bonus objective:** `{kind, text, …}`. Kinds: `team` (with `count` coworkers), `solo`, `early`, `boss` (`min`), `stat` (`stat` with `min` or `max`) and `skill` (`skill` with `min`). Checks live in `objectiveMet()` in `src/sim/work.ts`.
- **Stat rules:** when a rule starts reading a stat, update `statHelp` in `src/ui/theme.ts`, which the character profile shows. Give an action a `preview` when its stat changes are fixed, so its details show them.
- **Achievement:** add `{id, name, description, unlocked}` to `src/data/achievements.ts`.
- **Life goal:** add `{id, name, emoji, description, stages, stage, detail}` to `src/data/goals.ts`. `stages` names the three stages; `stage(l)` returns how many the life reaches right now (0 to 3), and `detail(l)` says where the player stands. Rules for recording progress live in `src/sim/goals.ts`.
- **Energy:** the yearly budget is worked out in `energyMax()` in `src/sim/energy.ts`. Every limited action and interaction spends 1 (in `bind()` in `src/sim/actions/action.ts`); `limit: unlimited` actions are free.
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

Saves are at version 9. Older saves are upgraded on load; version 8 lives get the Standard tone, calm tension, a calm economy, and their finished projects counted as already reviewed; version 7 lives get memories for rivals and coworkers who covered for them, recovered from the journal; version 6 lives start without a life goal; version 5 saves turn a project's bonus name into the matching objective; version 4 saves with a job get a company, a boss and coworkers, a first project, and promotion points carried over from their old performance; version 3 saves keep their driving license in the new license list. Version 1 saves from before the early-game update also get subjects, a class, and the childhood firsts their age implies.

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
16. Added a yearly energy budget for adults, shared by every limited action and interaction, and 9 life goals with three stages each, chosen at 18. Energy shows in the header, on Activities and in each action; goals have a card on Activities, journal entries, an achievement and a line in the life summary. Saves moved to version 7.
17. Rebalanced the 44 careers: a top salary for each, peers paid alike, star careers whose pay grows with fame and whose ladder is steep, injuries in dangerous jobs and stronger public pensions. Each job uses a skill that work trains and that speeds work up; stress burns you out; fame grows by luck and talent and fades outside public careers. Added 26 stories about the people in your life by name, with memories of what happened between you and follow-ups that depend on your choices. Saves moved to version 8.
18. Design and code review. Closed money and stat exploits (mystery boxes, reselling kept items, bankruptcy with retirement savings, free shop expansions, unlimited hiring, always-premium pricing). Connected happiness, karma and relatives' health to the rules, added diminishing returns and yearly drift so stats stay in play, gave arguing and affairs real tradeoffs, weighted stories about your own people higher, and showed what each stat does and what an activity changes. Bankruptcy and inheritance now write the ledger.
19. The whole world. 197 countries across six continents: 64 detailed (10 new per continent, plus cities for every US state and regions for the large countries) and the rest as playable scaffolds with economies estimated from income. Moving abroad became a world page with a list per continent, the new-life picker groups countries by continent and cities by region, and stories can target a continent.
20. Story tones, a story director and career setbacks. Each life picks a tone (Standard, Gentle, Harsh, Eventful or Quiet) that sets setback rates and story mood. The year's story now depends on recent actions, variety and tension that builds through calm years. Careers face recessions with layoffs, being passed over by a cold boss, skill ceilings on upper ranks and yearly reviews, each shown in the work panel and followed by 12 new stories. Saves moved to version 9.
21. More cities. Every scaffold country now has five to ten real cities (about 770 added, 1,495 in all), and the smallest detailed countries have at least five. Existing cities are kept, so old saves still load.
22. Quicker lists. Every full-width row ends with a chevron when it opens a page and "…" when it acts or opens options, including the game menu, story tones and saved lives. Relationships is split into bands (family, love, friends, work, in memory), people who have died say how long ago, and long groups band by role. Locked options stay visible, greyed out with their reason, and activities appear up to three years before they open.
23. Bars instead of percentages. Bonds, the boss and team, fame (with a mark for what the next rank needs), popularity, grades, the report card and the profile's stats are drawn as bars by one `Meter` component, which tells screen readers the number. Money, energy and points stay as numbers.
24. Emoji everywhere. About 90 actions, interactions and part-time jobs that showed a line icon now have their own emoji, as do the 23 achievements. Page titles, section headings, metric labels, panel headings, dialog titles, the game menu, the header buttons and the stat cards get theirs from one table (`labelEmoji` in `src/ui/theme.ts`, drawn by `Label`). Row-end controls stay as lucide icons.

## Artwork

The original valley is stored in `public/art/valley.webp`. It was generated with the built-in ImageGen tool from the following direction.

> A panoramic, detailed pixel-art river valley at golden hour. A turquoise river winds toward a village of warm-roofed cottages beneath layered sage mountains. A backpacked explorer watches from the flower-covered right foreground. Shaded trees frame the left side for interface lettering. Edge-to-edge artwork without text or interface elements.
