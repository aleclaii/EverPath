# Naming regions, world events and regional stories

Status: draft for the owner's review, 2026-12-08.

## Why

Everpath now has 197 countries, but everyone in them has a name from one shared list of 18 first names and 14 surnames, and the world outside the player's own life never changes. The owner wants the world to feel alive and local:

- People should have names that fit where they come from.
- Things should happen in the world each year, and show up in the journal as news. Sometimes that news is random and absurd ("Fiji declares war on Iceland"), which is intended.
- When the news reaches the player's own country, it should change their life, for better or worse.
- Each region should have stories of its own: some hand-written, some built by a generator with local flavor.

## Goals

1. **Naming regions.** About 30 clearly labelled groups of countries that share a naming tradition. Each country belongs to exactly one. Each group has its own male and female first names, family names, name order and rule for passing names to children.
2. **World events.** A live world that runs at every age up: events start, last for years and end, each with a headline in the journal. Events between real countries are picked at random, and absurd pairings are allowed. Events are matched one for one: every negative kind has a positive kind of the same scope and opposite effect of the same size.
3. **Light effects.** Events that touch the player's country nudge systems that already exist: stress, happiness, prices and the recession.
4. **Heavy stories.** Hand-written stories that only happen when an event touches the player's country. Positive and negative are equal in number and weight.
5. **Regional stories.** Hand-written stories for each naming region, plus a story generator that fills templates from each region's flavor pack.
6. **Karma tilt.** High karma makes hopeful stories likelier, and low karma makes hard ones likelier. Neither kind ever goes away.

## Non-goals

- Names at the level of a city or a sub-national area. Naming works at the level of a group of countries.
- A world map, a news page or diplomacy the player takes part in. The journal is the only window for now. A "World news" page may come later.
- Wars that move borders, remove countries or change the country list.
- World events decided by karma. Karma tilts only the stories that happen to the player, never what nations do.

## Anti-goals (a failure even if it works)

- **Too many headlines:** more than 3 world entries in one year, or a journal that reads like a news ticker.
- **Rare events that never reach the player:** if events touching the player's country almost never happen, heavy stories never fire. Every life should see some.
- **Lopsided events:** negative events outnumbering positive ones, or being stronger.
- **Death by world event:** heavy stories can cost health, money and people's presence, but a world event never kills the player directly.
- **Borrowed content:** text, names of fictional people or event wording copied from any other game. Real first names, surnames, places and festivals are public facts and are fine.

## Constraints (from CLAUDE.md)

- Static site, rules in `src/sim/`, content in `src/data/`, no React in either. Erasable TypeScript only.
- Money goes through `transfer`. Stories go through `tell()`. People are made with `newcomer()`.
- Any change to the shape of `Life` or `Person` follows the full save checklist. Saves go from version 9 to 10.
- The interface is phone-only, and every action ends with a result card.
- Stories in `events.json` keep its format, and every `requires` condition must exist in `storyConditions()`.

## Approaches considered

1. **A live world engine (chosen by the owner).** Naming regions, flavor packs and event kinds are data. A new `src/sim/world.ts` keeps the active events, writes headlines and applies effects at every age up. Generated stories are built at age up and kept in the save while they wait. Hand-written regional and heavy stories go in `events.json`. This is the most random, and it handles wars that last years. It costs a save upgrade and a place in the save for generated stories.
2. **Generate everything ahead of time.** A script would expand templates for every region into thousands of fixed entries in `events.json`. Rejected: the file balloons, every playthrough draws from the same fixed set, and wars would still need live state.
3. **Write everything by hand.** Rejected: too much writing for 28 regions, and it gives up the randomness the owner asked for.

## The design

### 1. Naming regions (`src/data/naming/`)

There is one file per naming region. Each starts with a header comment naming the region and its countries, so it's easy to find. An index lists them all.

```ts
interface NamingRegion {
  id: string            // 'east-slavic'
  label: string         // 'East Slavic', shown nowhere yet but used in data and tests
  order: 'given-first' | 'family-first'
  /** How a child's family name is formed. */
  surnames: 'inherited' | 'double' | 'patronymic' | 'gendered' | 'given-only'
  male: string[]        // first names
  female: string[]
  family: string[]      // family names (male form for 'gendered')
  /** 'gendered': turns a male family name into the female form. 'patronymic': builds the name from a father's name. */
  feminine?: (family: string) => string
  patronym?: (father: string, gender: string) => string
}
```

The groups below are a starting point. The builder may merge or split a group when the countries clearly don't fit, and records each change as a ruling.

| Group | Name order | Child's family name | Example countries |
| --- | --- | --- | --- |
| English-speaking | given-first | inherited | US, UK, Ireland, Canada, Australia, New Zealand, English-speaking Caribbean |
| Hispanic | given-first | double (father's first + mother's first) | Spain, Mexico, Spanish-speaking Central and South America, Cuba |
| Lusophone | given-first | inherited (the mother's name may come first in the display; inherited is the rule) | Portugal, Brazil, Angola, Mozambique, Cabo Verde |
| French | given-first | inherited | France, Belgium, Luxembourg, Monaco, Haiti |
| Germanic | given-first | inherited | Germany, Austria, Switzerland, Netherlands, Liechtenstein |
| Nordic | given-first | inherited | Sweden, Norway, Denmark, Finland |
| Icelandic | given-first | patronymic (-son / -dóttir) | Iceland |
| Italian | given-first | inherited | Italy, San Marino, Malta, Vatican City |
| Greek | given-first | gendered | Greece, Cyprus |
| East Slavic | given-first | gendered (-ov / -ova) | Russia, Ukraine, Belarus |
| West Slavic and Baltic | given-first | gendered | Poland, Czechia, Slovakia, Lithuania, Latvia |
| South Slavic | given-first | inherited | Serbia, Croatia, Bosnia, Slovenia, Montenegro, North Macedonia, Bulgaria |
| Hungarian | family-first | inherited | Hungary |
| Romanian | given-first | inherited | Romania, Moldova |
| Arabic | given-first | inherited | Arab League countries in North Africa and the Middle East |
| Turkic | given-first | inherited | Turkey, Azerbaijan, Kazakhstan, Uzbekistan, Turkmenistan, Kyrgyzstan |
| Persian | given-first | inherited | Iran, Afghanistan, Tajikistan |
| Hebrew | given-first | inherited | Israel |
| South Asian | given-first | inherited | India, Pakistan, Bangladesh, Nepal, Sri Lanka, Bhutan, Maldives |
| Chinese | family-first | inherited | China, Taiwan, Singapore, Hong Kong and Macau where present |
| Japanese | family-first | inherited | Japan |
| Korean | family-first | inherited | South Korea, North Korea |
| Vietnamese | family-first | inherited | Vietnam |
| Southeast Asian | given-first | inherited, or given-only for Indonesia and Myanmar via a per-country override | Thailand, Indonesia, Philippines, Malaysia, Cambodia, Laos, Myanmar, Brunei, Timor-Leste |
| West African | given-first | inherited | Nigeria, Ghana, Senegal, Côte d'Ivoire, Mali, and the rest of West and Central Africa |
| East African | given-first | inherited | Kenya, Tanzania, Uganda, Rwanda, Burundi, and nearby |
| Horn of Africa | given-first | patronymic (father's given name) | Ethiopia, Eritrea, Somalia, Djibouti |
| Southern African | given-first | inherited | South Africa, Zimbabwe, Botswana, Zambia, Namibia, and nearby |
| Pacific Islander | given-first | inherited | Fiji, Samoa, Tonga, Papua New Guinea, and the other Pacific nations |
| Caucasus and Mongolia | given-first | inherited (Mongolia overrides to patronymic) | Armenia, Georgia, Mongolia |

- Every country seed gains `naming: string`, the group id. A test checks that every one of the 197 countries names a group that exists.
- A country may override the child's family-name rule (`surnames`), as Indonesia does.
- An optional `diverse: true` marks countries with many immigrants (the US, Canada, Australia, the UK, New Zealand, Germany, the Gulf states; the builder decides the final list).

**Content floor per group:** at least 30 male names, 30 female names and 40 family names. Patronymic groups build their family names from first names, so they need no family list. No duplicates within a list. All names must be real names in common use.

**Who gets which names:**

- **The player.** A new life gets a random name from its country's group. A name the player types is split according to the group's name order.
- **Family** (parents, grandparents, siblings, aunts and uncles) gets names from the player's birth country's group. Family names follow the group's rule. For example, a Hispanic player's father has the player's first family name.
- **Children** the player has follow the player's birth group's rule, using the player and their partner as parents.
- **Newcomers** (friends, classmates, coworkers, partners, rivals) get names from the country the player lives in now. 15% of them, or 30% in a `diverse` country, come from a random other group.
- **After moving abroad,** family keeps the names they have, and new people get names from the new country.

**Model change:** `Person` and `Life` gain `naming` (the group id) and `family` (the family-name part the rules pass on). `name` stays the full display name, in the group's order. For `double`, `family` holds the first family name, the one passed on, while the display shows both. For `patronymic`, a child's name is built from the father's given name, read from his `name` by the group's order. `surname()` is replaced by a rule-aware helper wherever a name is passed on (`growingUp.ts`, `life.ts`, `year.ts`, `actions/relationships.ts`). `workProjects.ts` uses surnames for company names; it takes them from the player's current group.

### 2. World events (`src/data/worldEvents.ts`, `src/sim/world.ts`)

**Event kinds** come in matched pairs: the same scope and opposite light effects of equal size.

| Negative | Positive | Scope | Lasts |
| --- | --- | --- | --- |
| War: A declares war on B | Alliance: A and B sign a pact of friendship | two random countries | war 1 to 5 years; alliance 1 to 5 years |
| Disaster: floods, earthquake, drought, storm or wildfire (matched to the region's flavor pack) | Bumper season: record harvest, mild year, tourism surge | a naming region or one country | 1 to 2 years |
| Recession (sets `economy.downturn` in the player's country) | Boom (clears the downturn and makes bonuses bigger) | one country or a naming region | 1 to 3 years |
| Unrest: protests and strikes | Celebration: a jubilee, a national holiday year, hosting the games | one country | 1 year |
| Currency crisis | Strong currency | one country | 1 to 2 years |
| Pandemic (rare) | Medical breakthrough (rare, as rare as a pandemic) | the world | 2 years / 2 years |

- **Neutral flavor events** have no effect: elections, a new leader, record-breaking oddities, absurd treaties. They fill the news and carry no weight.
- **Endings get headlines.** A war ends in a ceasefire or a peace (a positive headline); an alliance ends quietly or falls apart.

**How picking works:**

- Every age up, ongoing events advance. Any that have ended write an ending headline. Then new events start until the year has 1 to 3 headlines.
- About 30% of new events involve the player's country or naming region. That gives an 80-year life roughly 3 to 6 events touching the player's country, half positive and half negative. The builder tunes the share with a simulation to land in that range.
- Countries for the two-country events are random among all 197, and absurd pairs are allowed. A country can't fight itself, and two wars can't share the same pair at once.

**Tones:** a new tone knob, `world`, scales how many events start: Eventful 1.4, Quiet 0.6, the others 1. Gentle also halves the chance that a negative event involves the player's country. Harsh doubles it.

**State:** `Life.world = {events: WorldEvent[]}`, each event `{id, kind, countries: string[], region?: string, started: number /* calendar year */, ends: number}`. An heir inherits the world, as they do the economy.

**Journal:**

- Headlines are logged with category `World` and theme 🌍 (`categoryThemes` in `src/ui/theme.ts`).
- Each headline has flavor text with the country names and the city filled in.
- An entry touching the player's country says so, for example "This is your country." The builder writes the exact wording.
- Headlines show in the age-up result card like the year's other entries.

**Light effects** apply at each age up while an event touches the player, meaning the player's country is among `countries`, is in `region`, or the event is worldwide.

| Effect | Negative event | Positive event |
| --- | --- | --- |
| Stress | +5 | −5 |
| Happiness | −4 | +4 |
| Living costs | +10% | −10% |
| Recession | war, disaster and recession can start one | boom and bumper season can end one |
| Bonuses | recession cut, as now | boom: bonuses ×1.25 |

Distant events have no effect. The cost multiplier combines across events and is capped at ±20%. A region-wide event touches every country in that naming region. World events do not change `tension`; heavy stories are labelled and paced by the director like any story.

**Look in the journal.** The journal shows each entry as a full card: icon, age, category, title and text. Up to three headlines a year would crowd it, so `World` entries show as a compact single line instead: 🌍 plus the headline, with the flavor text on a second, smaller line, and no card. An event touching the player's country gets a small "Your country" marker. The journal's existing category filter picks up `World` on its own, so news can be shown or hidden. This borrows a layout idea, short running lines, from a reference the owner shared. Per CLAUDE.md, only the layout is borrowed: Everpath's colors, wording and emoji stay.

### 3. Heavy stories (`events.json`)

These are hand-written and only possible while an event touches the player's country. They use new story conditions:

- `wartime` and `peacetime` (a war involving your country ended within the last 2 years)
- `disaster` and `bumper`
- `unrest` and `celebration`
- `pandemic` and `breakthrough`
- `boom` (the existing `downturn` covers recessions)

There are 8 negative and 8 positive to start, of equal intensity. Examples:

- **Negative:**
  - Called up to serve: serve, object or leave the country. Story choices only apply effects, so "leave" costs money and stress and says the way out is open; actually moving stays the player's own action on the world page (builder's call within this).
  - A sibling or child is called up.
  - Your home is damaged in the disaster.
  - Evacuating the city.
  - A family fleeing the fighting arrives on your street.
  - Rationing.
  - Your savings lose value in the currency crisis.
  - Lockdown.
- **Positive:**
  - A family member comes home safe.
  - The peace brings a new job.
  - Rebuilding brings paid work.
  - Your town hosts the games.
  - Festival volunteer.
  - The harvest party.
  - The breakthrough treatment helps someone you love.
  - The currency is strong, and a trip abroad suddenly feels affordable.

### 4. Regional stories

**Hand-written:** 2 per naming region to start (about 60), one hopeful and one hard or mixed. They use the condition `region_<id>`, for example `region_east_slavic`, true for the naming region of the country the player lives in now, and are labelled in their `id` with the group, for example `nordic_midsummer_bonfire`.

**Generated:**

- Each naming region has a flavor pack in its naming file: `festivals`, `foods`, `sports`, `holidays`, `landmarks` and `disasters`, at least 5 entries each. Disasters list only the kinds that fit the region.
- `src/data/storyTemplates.ts` holds templates: at least 20 to start, half positive and half negative. Each has slots, such as `{festival}`, `{food}`, `{sport}`, `{holiday}`, `{landmark}`, `{city}`, `{country}` and `{local}` (a person with a local name), plus choices and effects of the same kinds stories already use.
- At each age up, before `selectStory`, the engine builds one generated story for the player's current naming region and offers it to the pool like any other candidate. The director labels it from its effects like any story.
- The director's label cache works per story object, so generated stories need no entry in `events.json`. Generated ids never repeat within a life, so `thisYear` checks still work. A chosen generated story is kept in the save, `Life.generated: Story | null`, with id `gen:<template>:<n>`. `findStory` finds it there, and `decide` clears it.

### 5. Karma tilt (`src/sim/director.ts`)

With k = karma / 100, `directorWeight` multiplies:

- hopeful stories by `0.6 + 0.8·k`
- hard stories by `1.4 − 0.8·k`
- mixed stories by 1

At karma 50, both factors are 1. At either extreme, the favoured kind is 2.33 times as likely as the other, and neither drops below 0.6. This applies to every story, existing ones included, on top of the tone's mood tilt. `statHelp` for karma in `src/ui/theme.ts` gains a line saying so.

### 6. Save version 10

Follow the full checklist.

**What the migration does:**

- Each life gets `world: {events: []}` and `generated: null`.
- The player and family get `naming` from the birth country's group.
- Newcomers get `naming` from the current country's group.
- Each person's `family` is their current last word, so existing names stay exactly as they are.
- If `pending` names a story that doesn't exist, it is cleared.

### Tests the builder must include

- Every country names an existing group; content floors are met, with no duplicates.
- The family-name rules:
  - An Icelandic child of Jón is Jónsson or Jónsdóttir.
  - A Hispanic child takes the father's first family name and the mother's first.
  - An East Slavic daughter of Ivanov is Ivanova.
  - A Japanese name displays family name first.
  - An Indonesian override gives one name.
- Family members use the birth group and newcomers the current country's group. Pin `Math.random` to check the foreign share.
- Events are matched: as many positive kinds as negative, with light effects of equal size and opposite sign.
- World:
  - Never more than 3 headlines a year.
  - Wars never pit a country against itself.
  - Ongoing events end and log their ending.
  - Heirs inherit the world.
- Light effects only apply to events touching the player's country, region or the world.
- Every heavy and regional story condition exists. Positive and negative heavy stories are equal in number.
- A generated story can be pending, survives a save round trip, resolves and clears.
- The karma tilt gives the exact factors at karma 0, 50 and 100.
- A save upgrade from version 9 to 10.

### Simulation targets (scratch script, as before)

- 1 to 3 headlines a year, an average of about 2.
- An 80-year life sees 3 to 6 events touching the player's country, with positive and negative within one of each other on average.
- Heavy stories fire 2 to 5 times per life on average.
- No single naming group's generated stories exceed 15% of a life's stories.

## Left to the builder

- The exact wording of headlines, flavor text, story text and the "This is your country" note.
- Final group membership for countries on the borders between groups, recorded as rulings.
- The exact event chances, tuned to the simulation targets.
- Whether `diverse` covers more countries than listed.
- The UI wiring for the 🌍 category and the compact headline line, and anything else a small change makes plain.

## Docs

README:
- Play: names, world news, karma tilt.
- Adding content: naming regions, flavor packs, story templates, world events, the new conditions.
- Architecture: counts.
- Saving: version 10.
- Development log: entry 22.

CLAUDE.md "Where things live": `src/data/naming/`, `src/sim/world.ts`, `src/data/storyTemplates.ts`.
