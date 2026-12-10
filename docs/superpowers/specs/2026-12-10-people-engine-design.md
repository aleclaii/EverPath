# People with lives of their own

Date: 2026-12-10. Status: approach B (a compact life sheet, simulated each year) chosen by the owner.
Builds on branch `choices-and-causes` (save version 11, hidden stats as words, choice rules). Work
happens on branch `people-engine`, cut from it.

## Why

People in Everpath aren't alive. A person is a name, a role, an age, health and a bond. Each year
they age, their health drifts, the bond fades a little, and eventually they die. Adults are
"Exploring careers" at 18 and "Retired" at 66, with one of six placeholder jobs in between. There
are about 22 interactions, and most only move the bond.

The owner wants an NPC engine that makes people seem as sentient as the player and gives them the
same amount of stats, even where the simulation underneath is simpler. Each person has a hidden
agenda, their own life goal, and their life follows it. The player works it out, confirms it and
can help or hinder it. The engine should be deep, with many more ways to interact.

The player's own life goal moves to the people. The player instead earns achievements, collected
across lives as now, with each life keeping its own scorecard.

## Goals

1. **Every person has the player's sheet:** the seven stats, a personality, skills, schooling, a
   job with a rank, a level of wealth, a love life and a timeline. The four visible stats show as
   bars on their page; discipline, karma and stress show as words (the player's rule).
2. **Every person has a hidden agenda.** It is generated from parts, so there are thousands of
   combinations. Their life follows it: their schooling, jobs, spending, love life and setbacks.
3. **The agenda is discovered, then confirmed.** Clues come from interactions and from what
   happens in their life. Once enough is known, their page names it. From then on the player can
   help them reach it in ways that fit the aim, or talk them out of it, or sabotage it.
4. **Many more interactions, gated by the person's state and personality.** This includes a
   squabble that can turn into a fight, with a damage card, possible manslaughter and arrest.
5. **People come to the player.** A few times a year a person acts on their own (a loan request,
   a wedding, a dream that falls apart), in a slot of its own beside the yearly story.
6. **Dating shows the person first.** A date shows a candidate's sheet before you say yes; a
   hookup shows only their looks.
7. **The player's life goal is removed.** Its 27 stages become achievements, alongside new ones
   for helping people, and each life's summary lists what that life earned and what was new.

## Non-goals

- Activity pages and deeper activities (clubbing leading to dates and so on). That's the next
  project. This one only moves the ways of meeting people (below).
- The crime expansion (shoplifting, robbery, heists, murder). That's the project after next. This
  one builds the charges it will reuse, because fights need them.
- Full simulation of the people in a person's own life. A friend's spouse or children are names
  on the friend's timeline, not people of their own, until they enter the player's life.

## Anti-goals

- **People who look busy but aren't consistent.** A would-be actor who studies accounting and
  never goes near a stage, or a timeline that contradicts the person's job or stats.
- **Agendas that read as templates.** "Wants to be X" stamped on everyone. Motives, deadlines and
  competing wishes, plus clue text in each aim's own voice, are there to stop that.
- **Revealing hidden numbers.** No discipline, karma or stress number for anyone, anywhere.
- **A slow age-up.** The people step must stay cheap: lives peak at about 16 to 18 living people
  today, and with people having children and partners that may double.
- **Rewarding violence for its own sake.** Fights are a risky, costly outlet. No achievement for
  hurting or killing anyone.

## Constraints

- Static site, local storage only. Phone-only layout. Square corners except popups (CLAUDE.md).
- `src/data` holds content and `src/sim` holds rules; no React in either. Simulation changes a
  `Life` in place; the UI changes state only through `update()`.
- Save changes follow the five save steps in CLAUDE.md. This design moves the save to version 12.
- Stories follow the choice rules in CLAUDE.md (no dominated choices, gifts at most 15%, kindness
  best in at most half, mood and intensity pinned when effects move a label).
- Every action and interaction sets an emoji. Every action ends with a result card.
- Adult limited actions and interactions cost 1 energy each (`src/sim/energy.ts`).
- Everything original: names, wording, aims and motives are Everpath's own.

## Approaches considered

- **A. Full copies of the player.** Every person carries a whole `Life` and runs the player's
  rules. Most faithful, but saves grow to dozens of full lives, age-up slows with every person,
  and most of the detail is never seen.
- **B. A compact life sheet, simulated each year (chosen).** Each person stores a small sheet and
  a yearly people step moves it along their agenda with simple rules. The player's actions change
  the sheet directly. People look as alive as the player; saves and age-up stay light.
- **C. Lives worked out from a seed.** Each person stores a seed and their history is computed on
  view. Tiny saves, but every player intervention (a loan, a fight, an introduction) must be kept as
  an exception to the computed path, which is fragile exactly where depth is wanted.

The owner chose B.

## The design

### 1. The life sheet

`Person` gains these fields (names are the builder's call unless shown in code):

- `stats`: all seven stats, 0 to 100, like `Life.stats`. `health` moves into it (the old top-level
  `health` is migrated).
- `skills`: up to three skills with values, from `skillNames`.
- `school`: the furthest stage reached (none, school, college, university, graduate) and, after
  school, a field of study (a career field or "general").
- `career`: a career track from `src/data/careers.ts` and a rank index, or a status: student,
  looking for work, between jobs, homemaker, retired. `occupation` stays as the display string,
  derived from this (the rank title from the track's `ranks`, or the status).
- `wealth`: a level from 0 (broke) to 5 (rich). People don't keep a ledger. My call: a level,
  because loans, gifts and spending need only "can they afford it" and "how well off are they".
- `love`: single, dating, married, divorced or widowed, with the partner's name when there is one.
  If the partner is the player, the status follows the player's relationship.
- `children`: how many they have, with names on the timeline.
- `agenda`: see section 2.
- `known`: how much the player knows of the agenda (0 to 3 clues), and `confirmed`.
- `timeline`: dated entries (`{age, text, emoji}`) of what happened in their life. My call: keep
  the latest 15, plus the entries marked as milestones (graduation, marriage, the dream reached).

Trait stays one of today's 8 traits. My call: no new traits in this project; the agenda's motive
carries much of the personality.

A person's page shows the sheet: role, age, trait, occupation, relationship to the player as a
bar, the four visible stats as bars, the three hidden stats as words (`statWord`), love status,
wealth as a word ("Getting by", "Comfortable"…), and the agenda line once confirmed. Below it, two
rows open pages: **Their life** (the timeline) and **Interactions** (CLAUDE.md: interaction lists
go on their own page). Dead people keep their page with the timeline.

New people get a full sheet when created: `newcomer()` and `kin()` generate stats (spread like
`createLife`'s), skills from age and agenda, a school stage and career consistent with their age,
and an agenda from age 14. Children under 14 have interests (clue lines) but no agenda yet; at 14
the agenda is drawn, leaning on those interests.

### 2. Agendas, generated from parts

An agenda is an **aim**, a **motive**, and sometimes a **deadline** and a **second wish**.

- **Aims** live in `src/data/agendas/` as data. Each aim has: an id, a family (career, craft,
  money, family, fame, place, cause, learning, lifestyle), a confirmed line ("Dreams of the
  stage"), at least three clue lines in the aim's voice, three stages that test the person's sheet
  (like today's goal stages), how it steers the yearly step (preferred school field, career tracks,
  skills to train, risk taking, partner seeking, spending), the help options that fit it, and its
  weights by trait and age.
- **Careers:** one aim per career track (44), steering school, first job and job changes toward
  that track and its talent skill. Stages: get into the field, reach the middle ranks, reach the top.
- **Other aims** (at least 20 more): a fortune, a large family, an early marriage, fame, mastering
  one skill, owning a business, living abroad (in a named country), seeing the world, a degree, a
  home of their own, early retirement, a creative work (a novel, an album), a sports title, serving
  the community, a quiet life in the country, raising a champion child, beating a sibling, and so on.
- **Motives** (at least 25): "to prove their parents wrong", "for their children", "to escape
  their hometown", "because a teacher believed in them", "to never be poor again"… A motive is
  flavor: it colors clue lines, the confirmed line and the person's reactions (a person with
  "to prove their parents wrong" reacts badly to advice from a parent figure).
- **Deadline** (about a third of agendas): "before 30", "before their parents retire". Missing it
  lowers happiness and may make them give up or switch aims.
- **Second wish** (about a quarter): a smaller aim from another family that competes for the same
  years (a dream of the stage and a wish for a large family). The yearly step trades between them.

The draw is weighted by trait (Ambitious leans toward career, fame and money; Compassionate toward
cause and family), by the family (a doctor's child leans toward medicine), by smarts (high smarts
toward learning and the demanding careers), and by country (a home in another country is drawn from
real countries in `src/data/countries.ts`). Target variety: over 60 aims × 25 motives, plus
deadlines and second wishes, so two people rarely share an agenda.

**Aims that involve real people check real people.** Stage tests and steering read the whole
`Life`, not only the person's sheet (my call, from the anti-goal on consistency). A parent's "raise
a champion child" follows the player's and siblings' real fame, grades or titles. "A large family"
counts real children when the person is the player's partner. A partner's place aim ("live
abroad") can't move without the player: it shows up as pressure instead, through person moments
(asking to move, resentment if refused). A partner's love status always follows the player's
relationship.

People can change course: an aim that fails for years (or a deadline missed) may be replaced by a
new draw. The player's encouragement makes that less likely; discouragement makes it more likely.
A change writes a timeline entry ("Gave up on the stage") and the player's knowledge of the new aim
starts at zero.

### 3. The yearly people step

`familyYear()` in `src/sim/year.ts` becomes a people step that advances every living person once a
year, in constant time each. It keeps today's aging, health drift, deaths, inheritances and
grandchildren, and adds:

- **Stats drift.** Happiness drifts with how the agenda is going (progress lifts it, stalling and
  missed deadlines lower it) and with love and wealth. Stress follows their job and setbacks. Smarts
  grows with school; looks fades slowly with age. Karma follows what they did that year.
- **School** by age, toward the stage the agenda wants, limited by smarts and wealth.
- **Work.** Start a job at 18 to 24 depending on school, in a track the agenda prefers (or any
  track they qualify for when the dream track is out of reach). A yearly promotion chance from
  discipline, the talent skill and the track's `climb`. Layoffs from the economy (`setbacks.ts`)
  and world events at home. Job changes toward the dream. Retirement in the 60s.
- **Love.** Single adults may start dating, marry, have children, split up or be widowed, with
  chances shaped by the agenda (a family aim marries earlier) and the person's stats.
- **Life events.** Moving away (contact stays, but they live elsewhere), illness and recovery, a
  windfall or a loss, reaching an agenda stage.
- **The timeline and the journal.** Every change writes a timeline entry. Changes that matter to
  the player go to the player's journal too: anything for family and partners; for others, the big
  moments (marriage, a child, a death, the dream reached, a firing) when the bond is 60 or more.
  My call: at most three people-step journal entries a year, the most important first, so the
  journal doesn't flood.

Constraints between the player and people:

- A partner or spouse's love status follows the player's relationship. They don't date others,
  except through the existing affair and breakup stories.
- Coworkers in the player's company keep the player's track; the boss stays ahead
  (`keepBossAhead`). If a coworker's agenda points elsewhere, they may leave the company, and
  `hireCoworker` replaces them.
- The player's children follow the same rules: school by age, agenda at 14. The player's choices
  for them (tuition, encouragement) are the help options.

### 4. Discovering the agenda

- Clues come from the **Ask about their plans** interaction (succeeds more at higher bond and with
  open traits; Introverted people need a higher bond), from **Confide** (they open up in return),
  and from seeing their timeline move toward the aim (a new job in the field gives a clue once).
- Each clue reveals one of the aim's clue lines, in the motive's color, and adds to `known`.
- At three clues, or after a heart-to-heart at a bond of 70 or more, the agenda is **confirmed**:
  a journal entry ("Maya told you what she really wants") and the line on their page, with the
  motive ("🎭 Dreams of the stage, to prove her parents wrong"). Deadlines and second wishes show
  once confirmed.
- Unconfirmed agendas still drive the person's life. Nothing names them before confirmation.

### 5. Helping, hindering

Once an agenda is confirmed, the person's Interactions page gets a **Their dream** band with the
help options that fit the aim. The full set (each aim lists the ones that apply):

- **Encourage** or **Talk them out of it.** Raises or lowers their odds of sticking with it; talking
  them out of it may make them steadier and less happy.
- **Pay for their studies** (money) and **Lend** or **Give money**.
- **Introduce them to your boss** (a job at the player's company in the player's track, if it fits)
  or **to someone you know** (a person in the player's life whose career or agenda can help).
- **Hire them** at the player's business.
- **Coach them** in a skill the player is good at (60 or more), raising theirs.
- **Promote them** using the player's fame (30 or more).
- **Set them up with someone** (family aims): makes a date between two people the player knows.
- **Sabotage.** Lowers their progress; karma cost; they may find out (memory `betrayed`).

Each option changes the person's sheet (progress, stats, wealth), the bond and a memory (`helped`,
`hindered`), and some cost the player money or energy. When a person reaches the final stage of
their agenda, it goes to the journal, their happiness rises, and people the player helped remember
it (memory `madeIt`), which stories can read.

Personality shapes reactions: a proud (Ambitious) person may refuse money; an Impulsive one may
spend a loan on something else; a Patient one takes advice well.

### 6. Interactions

Today's interactions stay. These are added, each gated by the person's state where noted:

- **Comfort them** (their happiness is 40 or less).
- **Celebrate with them** (they had good news this year: a promotion, a wedding, a child, a stage).
- **Ask about their plans** (a clue, section 4).
- **Give advice** (on their job or love life; how it lands depends on trait and motive).
- **Lend money** (they ask, or the player offers; they may repay, late or never, by trait and
  wealth) and **Ask for a favor** (a loan, a job lead, help moving; depends on bond and wealth).
- **Introduce them to someone** (another person in the player's life; may start a friendship, a
  romance or a job lead between them, written to both timelines).
- **Invite them out** (a meal, a drink, an outing; costs money, raises bond and happiness).
- **Confide in them** (bond up if they're trustworthy, by karma; may come back as gossip).
- **Gossip about someone** (bond up with this person, down with the one gossiped about if word
  gets back; karma cost).
- **Squabble** (section 7).

Interactions cost energy like today. Results end with the usual result card.

### 7. Squabbles and fights

**Squabble** is picking a fight on purpose. It's available with anyone from age 5.

- First it's an argument: the bond drops and the player's stress eases (like today's Argue, but
  harsher on the bond).
- It may **turn physical**. The chance rises with the player's stress, an Impulsive trait, low
  karma and the other person's temper (trait and stress). My call: never physical before age 8.
- **Who it can turn physical with** (owner approved):
  - Never with a child under 14 when the player is an adult: the squabble stays an argument. Two
    children (both 8 or over) can scuffle, with damage capped at school-yard levels (my call: 40).
  - Family and frail elderly people can be fought, but it costs more: damage counts for more on
    someone over 75, and family members who hear of it cool toward the player.
  - A fight with a partner or spouse has its own consequences: a high chance they leave, double the
    arrest chance, and a memory (`fought`) that stories can bring back.
- A physical fight rolls **damage** from 0 to 100. It's weighted by the player's health and
  athletics against the other person's health, plus luck.
- The fight's result card shows a **red damage bar** in place of the usual green bars: a full bar
  is heavy damage, a short one light. The person's health falls with the damage. The player also
  takes some damage back (a normal health change on the card).
- **Manslaughter.** At maximum damage (owner: "at max damage there's a chance of manslaughter";
  my call: the top band, damage 95 or more) there is a chance the person dies. My call: 30% in that
  band, and never before age 16.
- **Arrest.** A small chance, proportional to the damage dealt (owner). My call: up to 20% at full
  damage, and 70% after a death, because a death is investigated. No arrests before age 14; a
  child's fight at school leads to a detention journal entry and lower grades instead.
- The fight is remembered (memory `fought`), and family and friends who hear of it may cool.

### 8. Charges (groundwork for crime)

`Life.trial: boolean` becomes a pending **charge**: the crime, the most years the court can give,
and a fine. Charges in this project:

- **Assault** (an arrest after a fight): up to 2 years.
- **Aggravated assault** (an arrest after damage of 70 or more): up to 5 years.
- **Manslaughter** (an arrest after a death): up to 12 years.
- **Fraud** (today's dubious courier offer) and **Organized crime** (the Underworld career's legal
  risk): today's weights, up to 2 years.

The hearing options stay (legal aid, counsel, restitution). Their effect scales with the charge: a
better defense lowers the most years, and restitution can only settle assault and fraud. The
`record` count stays. The crime project will add more charges to the same list.

### 9. People who come to you

**A slot of its own.** The owner approved "a few times a year", which today's single yearly story
can't carry (one pending story, rarely two, drawn from 342). So each age-up also draws **person
moments**: about 0.75 a year on average (owner: often enough to notice, never too often), at most
two in one year (my call), fewer in the Quiet tone (my call), each about a
specific person, chosen from stories with an `about` person type. They queue after the yearly
story and are decided the same way, one card at a time. The save keeps the queue (a list of story
ids with the person each is about). Age up stays blocked until the queue is empty, as it is today
for the pending story. Person moments don't count toward the director's yearly pick. A person who
needs something (a broke friend who wants a loan) reaches the player this way, which is how the
"they ask" half of **Lend money** works.

New person types in `cast` (`src/sim/cast.ts`) and new story conditions read the sheet, so stories
can find, for example, a friend who is broke, a sibling who just married, a friend whose dream just
fell apart, a friend who just reached their dream, someone the player helped, someone the player
fought, or a confirmed agenda of a given family. Add at least 20 stories built on them, following
the choice rules: a friend asks for a loan, a sibling's wedding, a friend's big audition night, a
coworker asks you to cover for them, an old friend who made it calls, someone you fought wants to
settle it. Story choices may change the person's sheet (new choice fields for progress, wealth or
a clue; names are the builder's call).

### 10. Dating and hookups

- **Go on a date** opens a **candidate** popup instead of adding a partner at once: name, age,
  occupation, trait, and the four visible stats as bars, with **Date them** and **Pass**. The
  candidate is a full person with their own hidden agenda. Date adds them as Partner; Pass lets
  them go. My call: either way it uses one of the action's three effective uses that year.
- **Hookup** (18 and over, single or not) opens a popup with only the person's looks as a bar and
  **Go for it** / **Not tonight**. It lifts happiness and eases stress. If the player has a partner,
  it counts as an affair (today's affair rules decide whether they find out). The person isn't
  added to Relationships unless the player later dates them. My call: no other consequences in this
  project.
- **Where:** Relationships gets a **Meet people** band at the top with Meet a new friend, Go on a
  date and Hookup, moved from Activities. Partners, exes and dates stay in the love band. Adopting
  and planning a child move with them.

### 11. Achievements replace the life goal

- Removed: the Life goal actions (`goal-*`, `pick-goal`), the goal card, the goal picker dialog,
  `checkGoal`, the "What do you want from life?" entry at 18, and the summary's life goal line. The
  goal tests and the browser test's goal flow change with it.
- **Goal stages become achievements:** 27 of them, named from today's stage names and grouped by
  goal ("A fortune: $1 million"). My call: no happiness lift on unlocking, unlike goal stages;
  achievements announce themselves as today.
- **New achievements for people:** confirm an agenda; confirm ten; help one person reach their
  dream; help three; help ten; introduce two people who marry; be at the wedding of a friend you
  helped. None for violence.
- **Per-life scorecard:** `Life.achievements` already lists a life's achievements and `Save.earned`
  collects them across lives. The life summary adds a section listing what this life earned and
  marking those no earlier life had. My call: record which were new when they unlock (the app
  already merges them into `earned` in `App.tsx`).

### 12. Continuing as a child

When the player continues the family as one of their children (`continueLife()` in
`src/sim/life.ts`), the child's sheet carries over, so the new player is the person they were
(my call, from the owner's "same stats as the player"):

- Stats and skills copy over. Their school stage becomes the player's degree.
- A career becomes a real job in that track and rank, with a new company, project and team
  (`startJob`, then set the level).
- Their wealth level becomes money: a fixed amount per level (the builder's numbers), on top of the
  inheritance rules as today.
- A spouse and children named on their timeline become real people in the new life.
- Their agenda is dropped, since the player has no life goal. If it was confirmed, the journal's
  first entry mentions it ("You always wanted the stage"), as flavor.
- The previous player becomes a person (the parent, deceased) with a sheet made from their life:
  stats, skills, school, last job, love status and a timeline from their journal's milestones.

### 13. Saving

Version 12. The upgrade step:

- Adds an empty person-moment queue.
- Gives every existing person a sheet consistent with their role, age and occupation: stats spread
  around their old health, a school stage and career from age (the six old occupations map to the
  nearest track: Teacher → Education, Nurse → Nursing, Baker → Pastry, Mechanic → Auto repair,
  Designer → Graphic design, Shopkeeper → Business), an agenda from 14, an empty timeline, nothing
  known. Bosses and coworkers keep the player's track.
- Removes `Life.goal`, and adds the achievements for the stages its `best` had reached.
- Turns `trial: true` into a pending Fraud charge with today's weights.

## What's left to the builder

- Field names, file layout inside `src/data/agendas/`, and how the people step is split.
- All tuning numbers not fixed above (drift rates, chances, damage weights), set by simulation:
  for example, people with a career aim should reach that field by 30 far more often than others;
  a fight should be physical in a minority of squabbles; manslaughter should be rare in a lifetime.
- The text: aims, motives, clue lines, timeline lines, interaction outcomes and stories, written in
  Everpath's voice.
- The exact look of the damage bar (a red `Meter` tone) and the candidate popup, within the
  interface rules.

## How we'll know it works

- Unit tests: every aim and motive fills every text slot; generated agendas cover every family;
  a person's sheet stays consistent (stats 0 to 100, one career or status, timeline matches
  career); agendas steer (over many generated lives, career-aim people reach their field by 30
  far more often than others); discovery confirms at three clues; each help option moves the sheet;
  squabble arrest chance rises with damage, and death only happens in the top band; charges set
  the court's range; version 11 saves upgrade with sheets, goal achievements and charges.
- The browser test: the goal flow is replaced by a date candidate popup (date or pass) and a
  person's page with four stat bars and the hidden stats as words.
- A timing check: aging up a life with 40 living people stays as fast as today, give or take.
