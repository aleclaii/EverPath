import type {Life, Person, Skill} from '../../sim/types.ts'

export type AimFamily = 'career' | 'craft' | 'money' | 'family' | 'fame' | 'place' | 'cause' | 'learning' | 'lifestyle'
export type HelpId = 'encourage' | 'discourage' | 'tuition' | 'lend' | 'give' | 'introduce-boss' | 'introduce' | 'hire' | 'coach' | 'promote' | 'matchmake' | 'sabotage'

/** What an aim makes a person do each year (read by the yearly life in src/sim). */
export interface Steer {
  /** Career tracks that serve the aim. */
  tracks?: string[]
  /** The qualification the aim wants. */
  degree?: string
  skills?: Skill[]
  /** How much risk they take for it, 0–100. */
  risk?: number
  /** An age to be married by. */
  marryBy?: number
  /** How many children they want. */
  children?: number
  abroad?: boolean
  /** How freely they spend, 0–100. */
  spend?: number
}

export interface Aim {
  id: string
  family: AimFamily
  emoji: string
  /** What the player learns once it is confirmed, e.g. "Dreams of the stage". */
  confirmed: string
  /** Three or more hints, weakest first. Slots: {first}, {they}, {them}, {their}, {motive}, {place}. Never put a {they} before a verb that changes with the person (is, has, -s). */
  clues: string[]
  /** What each of the three stages is called. */
  stages: [string, string, string]
  /** How far along they are, 0–3. Reads the whole life, for aims about real people. */
  stage: (p: Person, l: Life) => number
  steer: Steer
  /** What the player can do to help or hinder. */
  help: HelpId[]
  /** How well it fits this person, 0 when it cannot be theirs. */
  weight: (p: Person) => number
}

/** Why someone wants it. The text follows the aim line: "Dreams of the stage, to prove her parents wrong". */
export interface Motive {id: string; text: string; traits?: string[]; proudOf?: boolean}
