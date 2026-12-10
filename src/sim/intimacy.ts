// A night together, scored on two bars: how much the player enjoyed it and how much the other
// person did. The player's mood follows their own bar; a person they know moves with theirs.
import {intimacyLines} from '../data/intimacy.ts'
import {fillPerson} from './agenda.ts'
import {putBars} from './bars.ts'
import {applyEffects} from './effects.ts'
import {givenOf} from './naming.ts'
import {clamp, pick, roll} from './random.ts'
import type {Life, Person} from './types.ts'

export type Closeness = 'stranger' | 'known' | 'partner'

/** Their trait's pull on the night: bold and outgoing help, shyness hurts with a stranger and helps with a partner. */
function traitBonus(p: Person, closeness: Closeness) {
  if (closeness !== 'partner') {
    if (p.trait === 'Impulsive') return 8
    if (p.trait === 'Outgoing') return 6
    if (p.trait === 'Introverted' && closeness === 'stranger') return -10
    return 0
  }
  return p.trait === 'Introverted' ? 8 : 0
}

/** Scores the night, applies its effects, leaves two bars for the card and returns the card text. */
export function intimacy(l: Life, p: Person, closeness: Closeness): string {
  const bond = closeness === 'stranger' ? 0 : 0.2 * (p.bond - 50)
  const you = clamp(50 + 0.2 * (l.stats.health - 50) - 0.2 * (l.stats.stress - 50) + 0.3 * (p.stats.looks - 50) + bond + roll(-20, 20))
  const them = clamp(50 + 0.3 * (l.stats.looks - 50) + 0.15 * (p.stats.happiness - 50) + bond + traitBonus(p, closeness) + roll(-20, 20))
  applyEffects(l, {happiness: Math.round(you / 12), stress: -Math.round(you / 15)})
  if (closeness !== 'stranger') p.bond = clamp(p.bond + Math.round((them - 40) / 6))
  putBars({label: 'You', value: you, tone: 'good'}, {label: givenOf(p), value: them, tone: 'good'})
  const pool = you >= 50 ? (them >= 50 ? 'both' : 'you') : them >= 50 ? 'them' : 'neither'
  return fillPerson(pick(intimacyLines[pool]), p)
}
