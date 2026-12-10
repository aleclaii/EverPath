// The shape of one thing the player can do with a person. Entries are data: the rules that score
// and apply them live in src/sim/interact.ts, and longer effects in src/sim/actions/people.ts.
import type {Effects, Life, Person, Role} from '../../sim/types.ts'

export type Tone = 'warm' | 'hostile'
export type Band = 'low' | 'middle' | 'high'
export type Group = 'Work' | 'Love life' | 'Romance' | 'Family' | 'School' | 'Relationships' | 'Their dream' | 'Conflict'
export type PerPerson<T> = T | ((l: Life, p: Person) => T)

/** What moves the bar. Stats and bond are the most they add at 100 (and take away at 0); the rest are flat amounts. */
export interface Weights {
  looks?: number; smarts?: number; karma?: number; discipline?: number; stress?: number; health?: number // the player's
  bond?: number   // the person's bond with the player
  mood?: number   // the person's happiness
  traits?: Partial<Record<string, number>> // by the person's personality
  taken?: number  // when taken(l, p)
  memories?: Partial<Record<string, number>> // when the person remembers it
  extra?: (l: Life, p: Person) => number
  spread?: number // ± random spread, default 20
}

export interface Ctx {l: Life; p: Person; score: number | null; band: Band | null; strength: number; cost: number}

export interface InteractionEntry {
  id: string
  emoji: string
  name: PerPerson<string>
  description: PerPerson<string>
  group: Group
  roles?: readonly Role[]                  // every role when missing
  playerAge?: readonly [number, number]    // inclusive
  personAge?: readonly [number, number]
  when?: (l: Life, p: Person) => boolean
  lostContact?: true                       // offered only while contact is lost (Reconnect); every other entry needs contact
  tone?: Tone                              // missing: a fixed effect and no bar
  score?: Weights
  bond: PerPerson<number>                  // at full strength (a score of 75), or the fixed change
  effects?: Effects                        // the player's changes (see scaling rules)
  cost?: PerPerson<number>
  locked?: (l: Life, p: Person) => string  // why it can't be used now, or ''
  limit?: number
  key?: PerPerson<string>                  // default `${p.id}:${id}`
  opens?: 'gift'
  texts?: Record<Band, string>
  /** Extra consequences. A returned string is the card's whole text; otherwise the band text (or the fixed default) is used. */
  run?: (c: Ctx) => string | void
}
