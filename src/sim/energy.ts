import {isAdult} from './queries.ts'
import {clamp} from './random.ts'
import {freeHours} from './schedule.ts'
import type {Life} from './types.ts'

/** Pushed to `thisYear` once for each unit of energy spent, so energy refills when the year resets. */
export const energyKey = 'energy'

/**
 * How much an adult can do in a year: one unit for every six free hours a week (about 15 with
 * no job, 9 with a full-time job), less for poor health, high stress, small children and old age.
 * Every effective use of an action with a yearly limit costs one unit. Children have no budget;
 * their week of hours limits them instead. Returns null for children.
 */
export function energyMax(l: Life): number | null {
  if (!isAdult(l)) return null
  let energy = Math.round(freeHours(l) / 6)
  if (l.stats.health < 40) energy -= 2
  if (l.stats.stress > 70) energy -= 2
  energy -= Math.min(2, l.family.filter(p => p.alive && p.role === 'Child' && p.age < 6).length)
  if (l.age >= 75) energy -= 2
  if (l.trait === 'Ambitious') energy += 1
  return clamp(energy, 4, 16)
}

export const energyUsed = (l: Life) => l.thisYear.filter(k => k === energyKey).length

/** Energy left this year, or null for children. */
export function energyLeft(l: Life): number | null {
  const max = energyMax(l)
  return max === null ? null : Math.max(0, max - energyUsed(l))
}
