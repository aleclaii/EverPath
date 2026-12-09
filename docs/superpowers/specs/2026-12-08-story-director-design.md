# Story tone, story director and career setbacks

## Intent

Lives in Everpath should read like stories, not like a stack of random cards. Today every year shows one story drawn by a fixed weight, careers always climb to the top in 5 to 17 years, and nobody is let go who keeps pressing work. This change makes the yearly story respond to what the player has been doing and to how dramatic recent years were, adds setbacks that careers can recover from, and lets the player choose the overall feel of a life with a **story tone**.

The idea comes from games whose "storytellers" pace events, but Everpath presents it as the tone of the story, never as a character or narrator. All names, wording and numbers are Everpath's own.

## Goals

- The yearly story reacts to recent actions, avoids repeating the same kind of story, and paces drama: calm stretches build toward a big moment, and a crisis is followed by room to breathe.
- Careers can stall, slip and recover: downturns with layoffs, being passed over, skill ceilings and performance reviews. Each is visible and has something the player can do about it.
- The player picks a tone for each life (Standard, Gentle, Harsh, Eventful, Quiet) and can change it at any time.
- Setbacks feed the director and unlock stories, so systems and stories form one loop.

## Non-goals

- No machine-learned model, no telemetry, no server. Everything runs on the device from hand-written rules.
- No learning of the player's preferences (deferred; see Approaches).
- No new careers, countries or save-wide settings.

## Anti-goals

- Optimising for time played. The director aims for a life that reads well, never for compulsion (see the "value over compulsion" design principle).
- A storyteller character, portrait or voice. Tones are plain labels with one-line descriptions.
- Setbacks that are pure punishment: each must have a visible cause or a way to soften or recover from it.
- Any name, text or number copied from another game.

## Constraints

- Static site; React stays out of `src/data/` and `src/sim/`; erasable TypeScript only; phone layout only (CLAUDE.md).
- The save changes shape, so: bump `version` to 9 in `types.ts` and `starter()`, add a migrate step, update `validation.ts`, add an upgrade test and update README's Saving section.
- Tests that assert exact story picks or stat changes must pin randomness and the stats the rules read.
- Story JSON keeps its format (1-space indent, real Unicode) and passes the existing story tests.

## Approaches considered

1. **A gradient-boosted model** trained to pick stories. Rejected: it needs play data from many players (a backend and telemetry), a single life is far too little data to train on-device, and the usual target (retention) conflicts with the design principles.
2. **A hand-written director with tones** (chosen). A scoring function over recent actions, variety, tension, mood and consequences, with each tone setting a few knobs. Transparent, tunable, testable, and with about 250 stories the hand-written weighting does what a model would learn.
3. **The director plus on-device preference learning** (deferred). A small per-life weight that leans toward the kinds of choices the player makes. Worth revisiting once the director is in and tuned.

## Design

### Story tone

`Life.tone` is one of five tones, chosen in the new-life dialog (default Standard) and changeable from the game menu through a small dialog. Changing it writes a journal entry. The profile shows the current tone.

Each tone sets four knobs (starting values; tune with the simulation):

| Tone | Description shown | setbacks | mood | swing | second story |
| --- | --- | --- | --- | --- | --- |
| Standard | Ups and downs in fair measure | 1 | 1 | 1 | 0.1 |
| Gentle | Fewer setbacks, more hopeful moments | 0.5 | 1.6 | 0.8 | 0.1 |
| Harsh | Setbacks are common and hit harder | 1.6 | 0.6 | 1.2 | 0.1 |
| Eventful | More happens, with big swings | 1.2 | 1 | 1.6 | 0.45 |
| Quiet | Fewer upheavals, more about your people | 0.6 | 1.2 | 0.5 | 0 |

- **setbacks** multiplies the chance of every career setback below.
- **mood** multiplies the weight of hopeful stories and divides the weight of hard ones.
- **swing** scales how fast tension builds and how strongly it favours dramatic stories.
- **second story** is the yearly chance of a second story, shown after the first is decided and before the next age up. (Builder's call, no save field: when a decision resolves and no second story has run this year, roll the chance and, on success, set `pending` again; mark it in `thisYear`.)
- Quiet also doubles the weight of stories with `about` (on top of the existing bonus).

Tones live in a data file (`src/data/tones.ts`); the rules read only the knobs. Tones do not change illness, injuries, deaths or other existing chances; only career setbacks and story selection. (Builder's call, to keep the effect easy to explain.)

### Story metadata

Each story gets three properties, worked out from its data and overridable in `events.json`:

- **theme**: one of the story categories (Career, Family, Education, Relationships, Lifestyle, Community, Finances, Milestone, Health, Travel, Legal). Defaults to `category`.
- **intensity**: `everyday`, `notable` or `dramatic`, from the size of its choices' effects (largest total of absolute stat effects, with money counted per $1,000). Thresholds are the builder's, chosen so roughly 55% / 30% / 15% of stories fall in each.
- **mood**: `hopeful`, `mixed` or `hard`, from the average net effect of its choices. Override where the setup is plainly bad news but every choice looks positive.

Optional overrides in JSON: `"intensity"`, `"mood"`, `"theme"`. A test checks override values are valid and prints the distribution.

### The director

`selectStory` keeps its current order (queued follow-ups first, then unseen stories) and multiplies the current weight by:

- **Recent actions**: the journal entries from the last two years, mapped to themes (an action's journal category is already a story category; activity groups such as Learning map to Education, Community to Community, Creative to Lifestyle). Each matching entry adds 25% to a story of that theme, capped at double.
- **Variety**: half weight if the story shares a theme with either of the last two stories shown.
- **Pacing**: `Life.tension` (0 to 100). Everyday stories are unaffected; notable stories scale from 0.6 to 1.4 with tension; dramatic stories scale from 0.2 to 2.5, more steeply with a higher swing.
- **Mood**: the tone's mood knob, as above.
- **Consequences**: the existing follow-ups, memories and `about` bonus, plus new conditions for setbacks (below).

Tension rises each year by about 8 × swing, rises by 15 to 25 after a setback, and drops to about 15 after a dramatic story or a major life event (death of a close relative, divorce, being let go). Exact curves are the builder's; a test pins that tension rises over calm years, falls after a dramatic story, and that a dramatic story becomes several times likelier at high tension than at low.

### Career setbacks

All chances are multiplied by the tone's setbacks knob. Each setback writes a journal entry, raises tension and feeds story conditions.

- **Downturns.** `Life.economy.downturn` counts the years left in a recession. Each year with none, a new one starts with chance 0.08 and lasts 1 to 3 years. During a downturn: each employed year carries a layoff chance of 0.12 × the career's `layoff` factor (new optional field on tracks in `careers.ts`: high for business, technology and media; low for healthcare, emergency services and public service; 0 for work with no employer to lay you off, such as the underworld; default 1), halved if the boss bond is 70 or more. A layoff pays severance of a quarter of a year's salary (ledger "Severance") and ends the job like quitting, keeping coworkers' memories. Work bonuses are 40% smaller and shop profits 30% smaller. Journal entries mark the start and end.
- **Passed over.** When the points bar fills and the boss bond is under 40, there is a 50% chance the promotion goes to a coworker instead: the player keeps 60% of the points needed, and that coworker gains the 'rival' memory. The work panel warns when the boss bond is under 40.
- **Ceilings.** Ranks in the upper half of a career need the career's talent skill: zero at the halfway rank, rising to 80 at the top rank (linearly). The work panel shows "Needs <skill> N" when it blocks a promotion. Check with the simulation that diligent players still reach the top, later than today.
- **Performance reviews.** At age up, a job held all year with no project finished in that year (the builder tracks this, for example with a `thisYear` key when a project finishes) and a boss bond under 35 gets a warning (the existing `warned` flag); a second such year lets the player go.

New story conditions: `downturn` (a recession is on), `laidoff` (laid off in the last two years), `passedover` (passed over in the last two years), `jobless` (adult, no job, not retired or studying). Add about 12 original stories that use them, with a mix of moods.

### Save version 9

`Life` gains `tone` (default 'Standard'), `tension` (default 30) and `economy: {downturn: number}` (default 0). The migration has no older data to convert, so it adds these defaults; validation checks each.

## Verification

- Unit tests for: tone knobs, metadata derivation and overrides, each director factor, tension movement, a second story in Eventful, each setback and its condition, the save upgrade, and the work panel's new lines.
- Simulation (extend the scratch career script) over 30-year careers per tone. Targets for Standard: median years to the top rank roughly 10 to 25; about a quarter of careers see at least one layoff; Gentle well under that and Harsh well over. Story mix: no theme over 30% of a life's stories, and dramatic stories clustered after calm stretches.
- Browser test: choose a tone at new life, change it from the menu.
- All three checks, and README (Play, Adding content for the new story fields and tones, Saving v9, development log) and CLAUDE.md.

## Left to the builder

Exact curves and thresholds within the targets above, per-career `layoff` factors, the mapping table from journal categories to themes, the dialog layout, and the text of the new stories.
