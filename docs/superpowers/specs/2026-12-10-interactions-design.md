# Interactions that land differently: design

Date: 2026-12-10. Builds on the people engine (branch `people-engine`): people with full sheets, hidden agendas, yearly lives, fights with a red damage bar, and the date/hookup popup.

This is the first of three projects the owner ordered: (1) interactions, (2) shopping and ownership, (3) crime.

## Why

The owner wants Everpath to "reflect the depth and breadth of life". Right now an interaction is one-and-done: pressing Compliment always moves the bond by the same amount. Real conversations land well or badly depending on who you are, who they are and what's between you. The owner also wants the right options for the right person, the way a teacher, a partner and a boss each call for different things.

The owner's words: flirt "is a success based on so there should be a green bar popup after flirt action that indicates success and improves relationship accordingly, range 90-100% flirt success may result in a hookup"; seduction "is similar to flirt"; gift giving "gives the popup" with items to pick; teachers get role-specific options like acting up and sucking up; a girlfriend gets an anniversary, relationship counseling "etc etc". On the bar's reach, the owner chose **every interaction where how it lands matters**, not just flirting.

## Goals

- Every interaction whose result depends on how it lands shows a **bar from 0 to 100** on its result card. Warm interactions show a **green** bar ("How it went"). Hostile ones show a **red** bar ("How hard it hit"). The fight card's red damage bar becomes one use of the same bar.
- The size of the effect follows the bar, so the same action goes differently each time, and a warm action that lands badly can cost bond.
- The bar comes from the player and the person: visible and hidden stats, bond, the person's personality and mood, whether they're taken, and a random spread. Hidden stats may feed the score, but their numbers never show (house rule).
- New interactions for almost everyone: compliment, make friends, give a gift (with a picker), brush them off (disrespect), insult.
- Flirt and seduce, offered only where romance could make sense, with follow-ups: a flirt at 90–100 brings an offer to hook up, and a seduce can bring a hookup or a date offer.
- Intimacy shows **two green bars**, one for how much the player enjoyed it and one for the other person (owner's request). This applies to every hookup (a stranger from "Find a hookup" or a known person after a flirt or seduce) and to **Make love**, a new option with the player's partner or spouse.
- Role sets: each role in a player's life gets two to six options of its own (catalog below).
- A gift picker: about six items from free to expensive, drawn from Everpath's own item lists. A gift that fits the person's interests or personality scores higher.
- All interactions, old and new, live in one data catalog with one shared scorer.

## Non-goals

- New yearly stories or person moments (the people engine has those).
- Shopping, ownership and crime (projects 2 and 3).
- People starting interactions with the player outside moments.
- Animations or sound.

## Anti-goals: a failure even if it works

- Copying another game's names, labels, item names, art or text. Screenshots only inform layout and mechanics (CLAUDE.md). Every label, gift and line is Everpath's own, and gift items never name real people, brands or products.
- Romance between an adult and a minor, romance with family, or a school teacher with a pupil. These are never offered, not merely unlikely.
- Explicit sexual content. The owner asked for intimacy text that is "not too suggestive, just the right amount": warm, a little playful, about mood and closeness, never describing bodies or acts. The existing affair and hookup lines set the tone.
- A single best interaction that is always worth pressing. Hostile options must give something (stress relief, a laugh, standing) and warm options must be able to backfire.
- Showing hidden-stat numbers anywhere.

## Constraints

- Static site, phone-only layout, square corners except popups (CLAUDE.md interface rules). The bar is the existing `Meter` with a new green tone next to the red `damage` tone; the gift picker and follow-up offers are `Modal` popups like the date popup.
- Every interaction has an emoji; new headings get `labelEmoji` entries; every action ends with a result card (`show(outcome, true)` with `changes(before, after)`).
- Existing interaction ids keep working: use limits are keyed by id, and tests and the browser test press some by name.
- Limits: an interaction takes effect 3 times a year per person by default; flirt and seduce once a year per person; adults spend 1 energy per effective use (src/sim/energy.ts).
- Erasable TypeScript only; data in `src/data/`, rules in `src/sim/`, no React in either.
- If `Life` or `Save` changes shape, follow CLAUDE.md's save steps (version bump, upgrade step, validation, test, README).

## Approaches considered

- **A. Interactions as data, with one shared scorer (chosen by the owner).** Each interaction is a catalog entry: id, emoji, name, description, the roles and ages it's for, its tone (warm or hostile), what raises or lowers its score, its effects at full strength, its limit, three outcome texts (low, middle, high) and an optional follow-up. One function computes the score, scales the effects, picks the text and puts the bar on the card. Adding an interaction is a data entry, and tests can check every entry. Careers and stores already work this way.
- **B. Each interaction as code with a shared scoring helper.** Quicker to start, but with 60-plus interactions written by hand the wording, scaling and limits drift apart, and tests only cover what someone remembers.
- **C. Interactions as small stories.** Each tap opens a story choice. Too slow for something pressed several times a year; the story system is built for one card a year.

## What's decided

### The catalog

`src/data/interactions/` holds the entries, one file per group (everyone, romance, partner, family, school, work, plus the existing people-engine ones). An entry says:

- `id`, `emoji`, `name`, `description`, and the `group` heading it is listed under on the person's Interactions page.
- Who it's for: roles, the player's age range, the person's age range, and an optional condition (for example "the person is single", "the player is at university", "the person has a confirmed dream").
- `tone`: `warm` (green bar) or `hostile` (red bar). A few interactions with no real uncertainty (for example "Visit their grave", "Cut contact") have no bar and keep a fixed effect.
- `score`: the inputs that move the bar and how much (see below).
- `effects` at full strength: bond, player stats, money, the person's stats or memories.
- `texts`: low, middle and high outcome lines, written with `{name}`/`{first}` and pronoun-safe phrasing.
- Optional `followUp`: what a high score can open (a hookup offer, a date offer, a confession of a secret, a clue to their dream).
- Optional `limit`, `key` and `cost`.

The existing people-engine interactions (comfort, celebrate, plans, advice, lend, favor, introduce, invite, confide, gossip, squabble, dream help) move into the catalog with their ids and side effects intact. Squabble keeps its own fight logic in `src/sim/fights.ts`; only its bar plumbing is shared.

Which existing interactions get a bar (my call, following the owner's "every interaction where how it lands matters"):

- **Scored, with a bar:** the conversations and favors whose reception can vary: comfort, celebrate, advice, confide, gossip, invite, plans, favor, apologize, argue (hostile), make friends, spend time together, play together, prank (hostile), study together, ask for extra help, the work conversations (help with their work, collaborate, grab a coffee, progress update, pitch an idea), take credit (hostile), and the asks (ask for money, propose, plan for a child).
- **Fixed, no bar:** transactions and plain facts: lend money, the dream-help actions (tuition, introductions, coaching and the rest keep their own odds), introduce them to someone, reconnect, cut contact, adopt, meet a new friend, go on a date, find a hookup, and squabble's verbal branch (its physical branch keeps the red damage bar).
- A scored interaction keeps its current fixed bond value as its "full strength" amount at a score of 75, so its average effect stays close to today's. Tests that assert exact bond changes pin the score (or `Math.random`) instead of the old fixed number.

### The scorer

`landing(l, p, entry): number` in `src/sim/interact.ts` returns 0–100:

- Starts at 50.
- Adds the entry's weighted inputs. Typical inputs: the player's looks (romance), smarts (talks, advice, sucking up), karma (kindness lands, cruelty lands harder on a kind person's conscience), stress (worse at everything warm), discipline (studying, work); the bond (warm things land better with people who like you); the person's happiness (an unhappy person takes things worse); personality fit (an Outgoing person enjoys a compliment, an Introverted one finds seduction too much, a Generous one appreciates gifts); age gap; whether the person is taken (romance only).
- Adds a random spread of about ±20 so the same action varies.
- Clamps to 0–100.

The person's mood is their `stats.happiness` (people have the same seven stats as the player). Personality fit covers all eight traits (my call on direction; the builder sets the sizes): Outgoing likes compliments, invitations and flirting; Introverted likes long talks and confiding, dislikes seduction and going out; Generous likes gifts and favors asked of them; Compassionate likes comfort and apologies and is hurt more by insults; Ambitious likes advice, pitches and talk of plans; Curious likes plans, ask about the old days and teaching; Impulsive likes seduction, pranks and running off to marry; Patient takes insults and arguments better and likes studying together.

Bands: low 0–39, middle 40–74, high 75–100. Effects scale with the score. For warm interactions the bond change runs from slightly negative at the bottom of the bar (an awkward compliment) to the full amount at 100. For hostile interactions the bar is how hard it hit: the bond loss and the player's stress relief both grow with it.

The player sees the bar and the text; the card's change chips show only visible changes (happiness, health, smarts, looks, money, bond), the same rule as stories.

### The bar on the card

`Outcome.damage` becomes `Outcome.bars: {label: string; value: number; tone: 'good' | 'harm'}[]`, one bar for most interactions and two for intimacy. Fights keep their single red "Damage" bar through it. `EventCard` draws the bars, stacked, above the change chips. The fight's `takeDamage()` side channel becomes a general one (`takeBars()`), read by `ActionDialog` right after an action, and it is cleared before every action so a stale bar can never show.

### Intimacy: two bars

Every hookup and every **Make love** ends with a card showing two green bars, labelled **You** and the other person's first name, for how much each enjoyed it.

- **Your bar** comes from your health and stress, the bond (for someone you know), how attractive you find them (their looks) and a random spread.
- **Their bar** comes from your looks, the bond, their personality (Impulsive and Outgoing people enjoy a hookup more; Introverted people enjoy one with a stranger less and with a long-term partner more), their happiness and a random spread.
- Your happiness and stress relief follow your bar. With someone you know, their bond with you follows their bar, so two low bars can cool things down. With a stranger, their bar is only for the story.
- The card's text comes from the two bands together (both high, both low, or one each), in the warm, light tone above: for example, both high, "Neither of you wanted the night to end"; one high and one low, "One of you had a better time than the other, and you both noticed"; both low, "You laughed about it afterwards. Some nights just don't click."
- A hookup while the player has a partner keeps the existing affair odds on top.
- **Make love** is offered to adult players with a living partner or spouse, three times a year like other interactions. It doesn't cause pregnancy; children come from "Talk about having children".

When a high score opens a follow-up offer (my call): the offer popup itself shows the bar at its top ("How it went 92"), then the person and the two buttons. The card shown after the answer carries the same bar, so the player sees how it went on both. `ActionDialog` passes the bar into the offer dialog the same way it passes the action's name today.

### Romance

- **Who:** flirt and seduce are offered only when both are adults within the dating age rules of the date popup, or both are teenagers aged 13–17 no more than 2 years apart; never with family (any blood or step relative, current or former in-law); never with a teacher unless the player is at university and the teacher is their professor. A past fight or a pending charge doesn't rule anyone out (see "After a fight" below).
- **Flirt** (warm): looks, bond and personality fit matter most; being taken lowers it. A score of 90–100 brings an offer to hook up, shown in the existing candidate popup as a known person (yes or no). The usual hookup rules apply, including the affair odds when the player has a partner.
- **Seduce** (warm, bolder): a wider random spread. 75 or more brings a hookup offer; if both are single and the bond is 60 or more, a date offer instead (accepting makes them the player's Partner, set up like an accepted date). Under 40, the bond drops and the person remembers it (`memory: rebuffed`), which lowers future romance scores with them.
- **Consequences:** flirting with or seducing a boss or coworker can bring a workplace complaint (a chance scaled by how badly it landed; it costs performance points). Flirting with someone who is taken can come back through their partner if that partner is in the player's life (their bond with the player drops).

Details settled (my calls):

- **Taken** means the person's `love.status` is dating or married and `love.partner` names someone other than the player. The partner "in the player's life" is a living person in `l.family` with that name; if there's none, there's no partner consequence.
- **A university professor** is a person with the Teacher role while the player is 18 or older and enrolled at university. A school teacher is never a romance option, at any age.
- **After a fight:** people can make up. A fight (memory `fought`) lowers romance and warm scores with that person, and its pull fades as the bond recovers. An **Apologize** that lands high clears the fight: they forgive you, the memory goes, and the next warm interactions land normally. A pending court charge doesn't stop romance with anyone.
- **An offer from someone the player already knows** uses the same candidate popup, showing their name, age, job and the four stat bars (as a date does, since the player knows them). The candidate records that this is a known person and which one. Accepting a **date** offer changes that person's role to Partner in place (never a second copy) and sets their love life to dating the player, as an accepted date does. Accepting a **hookup** offer changes no role; it leaves the memory `hookedUp` on them and applies the existing hookup rules (the affair odds if the player has a partner). Declining leaves the bond as it is, except after a seduce, where declining your own lead costs a little bond.

### The gift picker

Pressing "Give a gift" opens a `Modal` with about six items in price order: one free (made by hand or found), then cheap, middle and expensive ones up to about a month's typical wage, priced in the country's money. Items come from `src/data/gifts.ts`, tagged with interests (the person's `interests` from the people engine) and personality. A matching tag raises the score; an expensive gift raises it a little; a gift the player can't afford is shown greyed with its price. Choosing one spends the money through `transfer(l, -price, 'Gift')` and shows the result card with the bar. Each year's picker draws a fresh set.

### The role sets

Names below are the labels to use (sentence case). Ages and conditions follow the roles. Existing interactions not listed stay as they are.

- **Everyone the player knows (with age sense):** Compliment, Make friends (with non-family who aren't friends yet), Give a gift (picker), Brush them off (hostile, mild), Insult (hostile).
- **Romance (by the rules above):** Flirt, Seduce.
- **Partner or spouse:** Have a long talk, Spend the evening together, Movie night, Mark your anniversary (once a year, after the first year together), See a counselor together (costs money; helps most when the bond is low), Make love (two bars, see Intimacy), Talk about having children (replaces the plain "Plan for a child" choice with a conversation whose score decides whether they agree), Give money, Ask for money, Check their phone (hostile: can turn up a clue to their dream or a secret; if it lands badly they catch you), Propose (partner only; the bar decides the answer), Run off and marry (partner only, adults; skips the wedding cost), Break up.
- **Teacher (school or university):** Clown around in class (hostile: classmates' popularity up, the teacher's bond and your grade down), Butter them up (warm), Ask for extra help (existing), plus Flirt and Seduce only with a university professor.
- **Boss:** Give a progress update and Pitch an idea (existing), Flatter your boss, Ask for a raise (the bar decides; a high score raises pay by one step or a bonus), Complain about the workload (hostile toward the job; stress relief, bond risk).
- **Colleague:** the existing work interactions, plus Vent about the boss (warm with the colleague; can leak to the boss when it lands badly).
- **Parent (from the player's side):** Ask for pocket money (child) or Ask for money (adult; existing), Tell them about your day (child), Help around the house, Ask for advice.
- **Child (the player as parent):** Read a bedtime story (child under 8), Help with homework (school age), Teach them something (passes on a little of one of the player's skills), Set a rule (hostile in the moment; raises their discipline), Take them out.
- **Sibling:** Play together and Prank them (existing), Tease them (hostile), Share a secret.
- **Grandparent:** Ask about the old days (can reveal family history in their timeline), Help with chores.
- **Former partner:** Try to win them back (the bar decides; high can restart dating), Clear the air.
- **Classmate:** Study together (existing), Sit together at lunch, Copy their homework (hostile toward school; grade risk).
- **Friend:** Go out together, Ask for advice, plus the everyone set and romance where allowed.

Teenage players get the age-appropriate subset (no money asks of adults beyond pocket money, no intimacy). Children under 5 keep the simple set they have today.

What a low, middle or high score does for the asks the bar decides (my calls). Each keeps its existing id where one exists, so limits and tests carry over:

- **Propose** (id `marry`): high, they say yes and become a Spouse, and the wedding cost is paid then; middle, "not yet", with no cost; low, no, the bond drops and they remember it (`turnedDown`), which lowers the next proposal's score. Money is only spent on a yes.
- **Talk about having children** (id `baby`): high, a baby as today (the cost is paid then); middle, "not yet"; low, a disagreement that costs bond. Still once a year.
- **Run off and marry:** high, they agree and become a Spouse with no wedding cost; middle or low, they'd rather not, and low costs bond.
- **Ask for a raise:** high, a one-off bonus of about 5–10% of a year's pay, through `transfer`; middle, "let's revisit it" and a few performance points; low, the boss's bond and some performance points drop.
- **Try to win them back:** high, they're the player's Partner again (dating, set up like an accepted date); middle, the bond rises; low, the bond drops and they remember it (`rebuffed`).
- **Check their phone:** a green "How it went" bar from the player's side. High, the player finds something (a clue to their dream, or that they're hiding a secret) and isn't caught; middle, nothing found; low, caught, and the bond drops sharply.
- **Ask for money** (existing ids): the bar sets how much they give, from nothing to the full amount.

### Tests to have

- Every catalog entry has an emoji, a name, three texts for barred entries, valid roles and ages, and a unique id across all action sources.
- Romance is never offered between an adult and a minor, with any family role, or with a school teacher; it is offered for a university professor and for teenagers within 2 years.
- The scorer responds to its inputs: a flirt with looks 90 lands higher on average than with looks 20 by a clear margin; a warm action with bond 90 beats bond 10; a taken person scores lower for romance.
- Effects scale with the bar: a warm action at 0 can cost bond, at 100 gives the full amount; a hostile action's bond loss grows with the bar.
- A flirt at 90–100 opens the hookup offer for that known person; seduce follow-ups as described.
- Every hookup card and every Make love card shows exactly two green bars, labelled You and the person's first name; their bond follows their bar for a known person.
- Romance is offered after a fight and while a charge is pending; a fight lowers the score; an Apologize that lands high removes `fought`.
- The gift picker offers about six items in ascending price with one free; buying spends money through the ledger; an unaffordable item is greyed.
- No card shows a stale bar; the fight card still shows its red damage bar.
- Existing interaction ids still work, and the browser test's interactions still pass.

## Left to the builder

- Exact weights, spreads and effect sizes, within the shapes above, tuned so no interaction dominates and so `tests/choices.test.ts`-style balance holds in spirit.
- How the catalog files are split, and how conditions are expressed (functions in data are fine, as stores and goals already do).
- The gift item lists (original, at least 40 items across tiers and interests) and the exact price tiers.
- The exact shape of the known-person field on the candidate. If the save version 12 has already reached `main` when this is built, the field means a version 13 with the full CLAUDE.md save steps; if not, it extends version 12's upgrade step.
- Staging: the work can land in stages (the scorer and bar first, then the everyone set, romance and gifts, then the role sets), each ending in a working, tested state on one branch.
- Wording of every line, in Everpath's plain voice.
