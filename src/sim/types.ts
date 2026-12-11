import type {ChargeId} from '../data/charges.ts'
import type {Tone} from '../data/tones.ts'
export const statNames = ['happiness', 'health', 'smarts', 'looks', 'discipline', 'karma', 'stress'] as const
export type Stat = (typeof statNames)[number]
/** The stats whose numbers the player sees; the rest show as words (data/statWords.ts). */
export const visibleStats = ['happiness', 'health', 'smarts', 'looks'] as const satisfies readonly Stat[]
export const hiddenStats = ['discipline', 'karma', 'stress'] as const satisfies readonly Stat[]
export type Stats = Record<Stat, number>

export const skillNames = ['athletics', 'performance', 'art', 'music', 'science', 'technology', 'languages', 'writing', 'leadership', 'crafts'] as const
export type Skill = (typeof skillNames)[number]

/** Changes made by story choices and activities. Stats, fame and popularity are clamped to 0–100; performance adds promotion points. */
export type Effects = Partial<Record<Stat | 'money' | 'bond' | 'performance' | 'fame' | 'popularity', number>>

export type Role =
  | 'Mother' | 'Father' | 'Parent' | 'Grandparent' | 'Great-grandparent' | 'Aunt' | 'Cousin'
  | 'Sibling' | 'Niece or nephew' | 'Partner' | 'Spouse' | 'Former partner'
  | 'Child' | 'Grandchild' | 'Friend' | 'Colleague' | 'Boss'
  | 'Stepparent' | 'Stepsibling' | 'Half-sibling' | 'Uncle' | 'Classmate' | 'Clubmate' | 'Teacher'

export interface Choice {
  text: string
  outcome: string
  effects: Effects
  /** Id of a follow-up story (which must require "followup") queued for a later year. */
  next?: string
  /** A memory to give, or take from, the person the story is about (see sim/cast.ts). */
  remember?: string
  forget?: string
  /** Changes to the person the story is about: their drive toward their aim and their wealth level (added), a clue about their aim, and their bond with the player. */
  person?: PersonChange
}

export interface PersonChange {drive?: number; wealth?: number; clue?: boolean; bond?: number}

export type Intensity = 'everyday' | 'notable' | 'dramatic'
export type Mood = 'hopeful' | 'mixed' | 'hard'

export interface Story {
  id: string
  title: string
  description: string
  category: string
  minAge: number
  maxAge?: number
  weight?: number
  /** Conditions that must all hold; see storyConditions in stories.ts. */
  requires?: string[]
  /** Who a "bond" effect applies to, in order of preference. Inferred when omitted. */
  bondWith?: Role[]
  /** Who the story is about, from `cast` in sim/cast.ts. It happens only if that person exists; {name} and {first} name them. */
  about?: string
  /** Overrides for the director's labels (sim/director.ts), when the guess from category and effects is wrong. */
  theme?: string
  intensity?: Intensity
  mood?: Mood
  /** A pure good moment: every choice may be all upside. At most 15% of stories (tests/choices.test.ts). */
  gift?: boolean
  choices: Choice[]
}

export interface Entry {id: string; age: number; category: string; title: string; text: string}

export interface Person {
  id: string
  name: string
  role: Role
  /** 'Female' or 'Male'; used for the person's avatar. */
  gender?: string
  age: number
  bond: number
  trait: string
  occupation: string
  alive: boolean
  contact: boolean
  /** For grandchildren: the id of the child who is their parent. */
  parentId?: string
  /** Player age at the wedding, for spouses. */
  marriedAt?: number
  /** Groups shared with the player: 'class' or 'club:<club id>'. */
  groups?: string[]
  /** What happened between this person and the player, such as 'covered' or 'rival' (see sim/cast.ts). */
  memories?: string[]
  /** The naming region that named them (src/data/naming/). */
  naming?: string
  /** The family name their region's rule passes on ('' when none); the male form for gendered names. */
  familyName?: string
  stats: Stats
  skills: Partial<Record<Skill, number>>
  /** '' or a school stage from `schools` in data/careers.ts, like Life.degree. */
  degree: string
  /** The school stage they are enrolled in now, '' if none. */
  studying: string
  career: {track: string; level: number} | null
  status: PersonStatus
  /** 0 broke … 5 rich. */
  wealth: number
  love: {status: LoveStatus; partner?: string}
  /** Names; real people only when they enter the player's life. */
  children: string[]
  /** Null under 14. */
  agenda: Agenda | null
  /** Aim ids hinted before 14. */
  interests: string[]
  /** Clues found, 0–3. */
  known: number
  confirmed: boolean
  timeline: TimelineEntry[]
  /** Calendar year of their latest good news, 0 if none. */
  news: number
  /** Calendar year they died; missing for the living, and for deaths an older save didn't record. */
  died?: number
}

export type PersonStatus = 'child' | 'student' | 'working' | 'looking' | 'homemaker' | 'retired'
export type LoveStatus = 'single' | 'dating' | 'married' | 'divorced' | 'widowed'
export interface TimelineEntry {age: number; emoji: string; text: string; milestone?: boolean}
/** deadline is an age; place is a country name for place aims; drive is commitment, 0–100. */
export interface Agenda {aim: string; motive: string; deadline?: number; second?: string; place?: string; progress: number; drive: number; since: number}

export interface ClubMembership {id: string; since: number; captain: boolean}
export interface Pet {id: string; name: string; species: string; age: number; bond: number; alive: boolean}

/**
 * A project's bonus objective, checked when it is finished: collaborate with `count` coworkers ('team'),
 * work alone ('solo'), finish with 2+ years left ('early'), have the boss at `min`% or more ('boss'),
 * or have a stat or skill at least `min` (or a stat at most `max`).
 */
export interface Objective {
  kind: 'team' | 'solo' | 'early' | 'boss' | 'stat' | 'skill'
  /** Shown on the project card, e.g. "Stay calm: stress 40% or less". */
  text: string
  count?: number
  stat?: Stat
  skill?: Skill
  min?: number
  max?: number
}

/** The player's current piece of work, generated from the career's project kit (data/workProjects.ts). */
export interface Project {
  name: string
  emoji: string
  /** Milestone names, in order. */
  steps: string[]
  /** Milestones finished so far. */
  step: number
  /** Units of work done on the current milestone. */
  work: number
  /** Units of work each milestone needs. */
  perStep: number
  /** Base points for finishing. */
  points: number
  /** Age-ups left before the deadline. */
  yearsLeft: number
  bonus: Objective | null
  /** Ids of coworkers who collaborated on it. */
  helpers: string[]
}

export interface Job {
  track: string
  level: number
  years: number
  /** Employer, generated from the project kit. */
  company: string
  /** Promotion points earned toward the next rank. */
  points: number
  project: Project
  /** Deadlines missed in a row. */
  misses: number
  /** Whether the boss has given a final warning. */
  warned: boolean
  /** Projects finished at this job. */
  finished: number
  /** Projects finished as of the last yearly review. */
  reviewed: number
}
export interface HomeDetails {address: string; type: string; beds: number; baths: number; sqft: number; built: number}
export interface VehicleDetails {make: string; model: string; year: number; mileage: number}
/** One thing for sale in a store's stock. `item` is the pool item, home type or model id. */
export interface Listing {id: string; item: string; name: string; emoji: string; kind: string; price: number; upkeep: number; condition?: number; home?: HomeDetails; vehicle?: VehicleDetails}
export interface Stock {name: string; listings: Listing[]}
/** Every store's stock, drawn at age-up, on a move abroad and in the save upgrade. */
export interface Market {city: string; age: number; stores: Record<string, Stock>}
/** Something the player owns. Homes and vehicles carry their details, a condition and where they are. */
export interface Holding {
  id: string; name: string; kind: string; value: number; upkeep: number
  item?: string; bought?: number; paid?: number; condition?: number; home?: HomeDetails; vehicle?: VehicleDetails
  country?: string; city?: string; mortgage?: {balance: number; payment: number}; use?: 'home' | 'rented' | 'empty'; issue?: {text: string; cost: number}
}
export interface Business {name: string; staff: number; price: number; capital: number}
export interface LedgerEntry {age: number; label: string; amount: number}

export interface Life {
  // Identity
  id: string
  name: string
  gender: string
  trait: string
  wealth: string
  country: string
  city: string
  birthCountry: string
  birthday: string
  birthYear: number
  age: number
  generation: number
  parentLife?: string
  alive: boolean
  ending: string
  inherited: boolean
  stats: Stats

  // Money (all amounts in game dollars)
  money: number
  debt: number
  retirement: number
  pension: number
  lastIncome: number
  lastExpense: number
  assets: Holding[]
  market: Market
  business: Business | null
  ledger: LedgerEntry[]

  // People
  family: Person[]

  // Work and school
  job: Job | null
  careers: string[]
  retired: boolean
  degree: string
  major: string
  enrolled: string
  yearsLeft: number
  grade: number
  scholarship: boolean
  dropped: boolean

  // School life
  /** Grade per subject while in school; `grade` is their average. */
  subjects: Record<string, number>
  clubs: ClubMembership[]
  popularity: number
  detentions: number
  /** Best college acceptance ('' until the player applies). */
  college: string

  // Growing up
  skills: Partial<Record<Skill, number>>
  /** Childhood firsts reached (ids from data/milestones.ts). */
  firsts: string[]
  pets: Pet[]
  partTime: {id: string; since: number} | null
  /** Yearly pocket money from parents while under 18. */
  allowance: number
  /** Licenses earned: driving ('car'), 'motorcycle', 'boat' and 'pilot'. */
  licenses: License[]
  drivingLessons: number
  parentsTogether: boolean
  /** Keys of limited actions (and other yearly counters) used this year, once per use. */
  thisYear: string[]

  // Health, fame and legal
  illness: string
  fame: number
  record: number
  sentence: number
  /** A pending court charge (data/charges.ts): the year can't move on until the hearing. */
  charge: ChargeId | null

  // Turn state and history
  entries: Entry[]
  pending: string | null
  /** The feel of the story (data/tones.ts). */
  tone: Tone
  /** How long since the last big moment, 0 to 100: high tension makes a dramatic story likelier. */
  tension: number
  /** Years left in a recession; 0 when the economy is calm. */
  economy: {downturn: number}
  /** The naming region of the player's birth country; family and children follow its rules. */
  naming: string
  /** The family name the player passes on ('' when none). */
  familyName: string
  /** Events happening in the world (sim/world.ts). An heir inherits them. */
  world: {events: WorldEvent[]}
  /** A generated story waiting for the player's choice (its id starts with 'gen:'). */
  generated: Story | null
  /** People coming to the player this year (sim/moments.ts), waiting after the year's story. */
  moments: Moment[]
  /** Who the waiting moment is about, while it waits; null otherwise. */
  momentPerson: string | null
  /** Someone met on a date or a hookup, waiting for the player's answer (sim/dating.ts); null otherwise. Not in `family` until dated. */
  candidate: Candidate | null
  followups: string[]
  seen: string[]
  achievements: string[]
  /** Achievements this life earned that no earlier life had (shown as "New" in its summary). */
  newAchievements: string[]
}

/** A story about one person, queued for the player: the story id and the person's id. */
export interface Moment {story: string; person: string}

/** `via` is set only for someone the player already knows: `person` is then a copy, and the real one is in `family` by id. */
/**
 * Someone the player sees before saying yes: a date, a hookup, a new friend, or children waiting to be
 * adopted (`person` and `others`, one of whom the player may choose). `via` marks an offer from someone known.
 */
export interface Candidate {kind: 'date' | 'hookup' | 'friend' | 'adopt'; person: Person; via?: 'flirt' | 'seduce'; others?: Person[]}

export type License = 'car' | 'motorcycle' | 'boat' | 'pilot'

/** Something happening in the world: a war, a boom, a disaster (data/worldEvents.ts). */
export interface WorldEvent {
  id: string
  kind: string
  /** The countries involved; empty for a region-wide or worldwide event. */
  countries: string[]
  /** A naming region, for a region-wide event. */
  region?: string
  /** Calendar years. */
  started: number
  ends: number
}

export interface Save {version: 13; active: string; lives: Life[]; earned: string[]}
