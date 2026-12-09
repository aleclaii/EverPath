// The kinds of world event (sim/world.ts runs them). Every negative kind has a positive opposite
// with the same scope, length and weight, and light effects of the same size.
//
// Headlines are "Title|Flavor text". Slots: {a} and {b} (the countries), {place} (a naming
// region's place phrase, or a country), {disaster} ("the floods"), {city} (a city in the place).
import type {DisasterKind} from './naming/types.ts'

export type WorldKind =
  | 'war' | 'alliance' | 'disaster' | 'bumper' | 'recession' | 'boom' | 'unrest' | 'celebration'
  | 'crisis' | 'strong-currency' | 'pandemic' | 'breakthrough' | 'news'

export interface WorldKindData {
  kind: WorldKind
  /** -1 harms the countries it touches, +1 helps them, 0 is only news. */
  sign: -1 | 0 | 1
  opposite?: WorldKind
  /** pair: two countries; place: a naming region or one country; country: one country; world: everyone. */
  scope: 'pair' | 'place' | 'country' | 'world'
  /** How many years it lasts, from and to. News lasts no time at all. */
  years: [number, number]
  /** Relative chance of starting each year. */
  weight: number
  /** The story condition it sets while it touches the player (storyConditions in sim/stories.ts). */
  condition?: string
  start: string[]
  end: string[]
}

/** The size of the light effects of one touching event, the same for good and bad. */
export const lightEffect = {stress: 5, happiness: 4, cost: 0.1, costCap: 0.2, boomBonus: 1.25}

/** Of new events, the share that involve the player's country or region (tuned so a life sees about 3 to 6). */
export const homeShare = 0.05

/** Disaster headlines by kind. */
export const disasterTitles: Record<DisasterKind, string> = {
  floods: 'Floods sweep through {place}',
  earthquake: 'An earthquake shakes {place}',
  drought: 'Drought grips {place}',
  storm: 'A great storm batters {place}',
  wildfire: 'Wildfires spread across {place}',
  blizzard: 'A blizzard buries {place}',
  heatwave: 'A record heatwave scorches {place}',
}

export const disasterNouns: Record<DisasterKind, string> = {
  floods: 'the floods', earthquake: 'the earthquake', drought: 'the drought', storm: 'the storm',
  wildfire: 'the fires', blizzard: 'the blizzard', heatwave: 'the heat',
}

export const worldKinds: WorldKindData[] = [
  {kind: 'war', sign: -1, opposite: 'alliance', scope: 'pair', years: [1, 5], weight: 1, condition: 'wartime',
    start: [
      '{a} declares war on {b}|Talks broke down overnight. Crowds gathered outside the embassy in {city}.',
      'Fighting breaks out between {a} and {b}|An old border quarrel turned violent. Both sides say the other fired first.',
      '{a} and {b} go to war|Nobody saw it coming, least of all the two governments. Experts are still trying to find the cause.',
    ],
    end: [
      '{a} and {b} make peace|After {years} of fighting, a treaty was signed. People danced in the streets of {city}.',
      'A ceasefire holds between {a} and {b}|The guns have gone quiet. Families are starting to come home.',
    ]},
  {kind: 'alliance', sign: 1, opposite: 'war', scope: 'pair', years: [1, 5], weight: 1,
    start: [
      '{a} and {b} sign a pact of friendship|The two leaders shook hands in {city} and promised open borders, shared trade and a joint football match.',
      '{a} and {b} become allies|Trade between them is expected to double. Nobody is quite sure why, but everyone is pleased.',
      '{a} and {b} sign a trade deal|Shops in {city} are already stocking goods from the other side of the world.',
    ],
    end: [
      'The pact between {a} and {b} runs out|Neither side renewed it. The two countries part on polite terms.',
      'The alliance of {a} and {b} falls apart|An argument over fishing rights ended {years} of friendship.',
    ]},
  {kind: 'disaster', sign: -1, opposite: 'bumper', scope: 'place', years: [1, 2], weight: 1.2, condition: 'disaster',
    start: [
      '{title}|Homes near {city} were damaged by {disaster}, and aid is on its way.',
      '{title}|Roads around {city} are closed. Neighbours are taking each other in until {disaster} passes.',
    ],
    end: [
      '{place} recovers|The worst is over. Rebuilding is under way around {city}.',
      'Life returns to normal in {place}|Schools and shops near {city} have reopened.',
    ]},
  {kind: 'bumper', sign: 1, opposite: 'disaster', scope: 'place', years: [1, 2], weight: 1.2, condition: 'bumper',
    start: [
      'A record harvest in {place}|Fields around {city} produced more than anyone can remember. Prices at the market are falling.',
      'A golden season for {place}|Mild weather and full hotels in {city}. Tourists keep arriving.',
      'Tourism booms in {place}|Visitors are flooding into {city}, and every café has a queue.',
    ],
    end: [
      'The good season ends in {place}|Things are back to ordinary around {city}, which is fine too.',
    ]},
  {kind: 'recession', sign: -1, opposite: 'boom', scope: 'place', years: [1, 3], weight: 0.8,
    start: [
      'Recession hits {place}|Factories near {city} are cutting shifts, and people are holding on to their money.',
      'The economy shrinks in {place}|Banks in {city} are lending less. Economists say it will pass.',
    ],
    end: [
      '{place} climbs out of recession|Hiring is picking up around {city} again.',
    ]},
  {kind: 'boom', sign: 1, opposite: 'recession', scope: 'place', years: [1, 3], weight: 0.8, condition: 'boom',
    start: [
      'A boom in {place}|New businesses are opening across {city}, and bonuses are bigger than ever.',
      'The economy soars in {place}|Cranes fill the skyline of {city}. Everyone seems to be hiring.',
    ],
    end: [
      'The boom cools in {place}|Growth in {city} is slowing to a steadier pace.',
    ]},
  {kind: 'unrest', sign: -1, opposite: 'celebration', scope: 'country', years: [1, 1], weight: 1, condition: 'unrest',
    start: [
      'Protests sweep {a}|Thousands marched through {city}. Trains and buses stopped for a week.',
      'A general strike in {a}|Workers walked out across the country. The streets of {city} are quiet.',
    ],
    end: [
      'Calm returns to {a}|The government and the unions reached a deal. {city} is busy again.',
    ]},
  {kind: 'celebration', sign: 1, opposite: 'unrest', scope: 'country', years: [1, 1], weight: 1, condition: 'celebration',
    start: [
      '{a} hosts the games|Athletes from around the world arrived in {city}. Flags hang from every balcony.',
      'A jubilee year in {a}|Parades, fireworks and a long weekend. {city} has not slept in days.',
      '{a} declares a national holiday year|Street parties fill {city}. Even the trains run on time.',
    ],
    end: [
      'The celebrations end in {a}|The bunting comes down in {city}, and life goes back to normal.',
    ]},
  {kind: 'crisis', sign: -1, opposite: 'strong-currency', scope: 'country', years: [1, 2], weight: 0.8, condition: 'crisis',
    start: [
      'The currency of {a} crashes|Prices in {city} jumped overnight. People are queuing at the banks.',
      'A money crisis in {a}|Savings are worth less every week, and shops in {city} change their prices daily.',
    ],
    end: [
      'The currency of {a} steadies|Prices in {city} have stopped climbing.',
    ]},
  {kind: 'strong-currency', sign: 1, opposite: 'crisis', scope: 'country', years: [1, 2], weight: 0.8, condition: 'strongcurrency',
    start: [
      'The currency of {a} hits a record high|Imported goods are suddenly cheap in {city}, and trips abroad cost less.',
      'Money goes further in {a}|A strong currency means bargains in every shop in {city}.',
    ],
    end: [
      'The currency of {a} settles|The bargains in {city} are fading back to ordinary prices.',
    ]},
  {kind: 'pandemic', sign: -1, opposite: 'breakthrough', scope: 'world', years: [2, 2], weight: 0.02, condition: 'pandemic',
    start: [
      'A new illness spreads around the world|Doctors are asking everyone to stay home where they can. Masks are back.',
      'A pandemic is declared|Borders are closing and schools are moving online.',
    ],
    end: [
      'The pandemic is over|Hospitals are emptying, and people are hugging in the street again.',
    ]},
  {kind: 'breakthrough', sign: 1, opposite: 'pandemic', scope: 'world', years: [2, 2], weight: 0.02, condition: 'breakthrough',
    start: [
      'A medical breakthrough changes everything|A cheap new treatment works against an illness that has troubled the world for generations.',
      'Scientists announce a cure|Hospitals around the world are getting the new medicine first.',
    ],
    end: [
      'The new treatment reaches everyone|It is now an ordinary medicine, in every pharmacy.',
    ]},
  {kind: 'news', sign: 0, scope: 'pair', years: [0, 0], weight: 2,
    start: [
      '{a} elects a new leader|Results came in late at night. Celebrations in {city} went on until morning.',
      '{a} declares war on {b}, briefly|The declaration was withdrawn after twenty minutes. Officials blamed a typo.',
      '{a} and {b} sign a treaty about penguins|Neither country has any penguins. Both are very proud of the treaty.',
      'The world’s largest sandwich is built in {city}|It fed most of {a}. The record still stands, for now.',
      '{a} challenges {b} to a football match to settle an old argument|Nobody remembers what the argument was about. {a} lost 3 to 1.',
      '{a} names a national cat|The cat, found in {city}, has not commented.',
      '{a} and {b} swap national anthems for a day|Diplomats called it a gesture of goodwill. Musicians called it confusing.',
      'A new island appears off the coast of {a}|Volcanoes made it. {a} and {b} both claim it.',
      'A parade in {city} breaks a world record|Over a hundred thousand people marched through {a}’s streets in matching hats.',
      '{a} launches its first satellite|It is the size of a shoebox and sends back pictures of {city}.',
    ],
    end: []},
]

export const findWorldKind = (kind: string) => worldKinds.find(k => k.kind === kind)!
