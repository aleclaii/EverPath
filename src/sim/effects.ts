import {clamp, uid} from './random.ts'
import {statNames, type Effects, type Life, type Person, type Skill, type Stat} from './types.ts'

/** Add a journal entry. Stored newest first; the journal displays them oldest first. */
export function log(l: Life, category: string, title: string, text: string) {
  l.entries.unshift({id: uid(), age: l.age, category, title, text})
}

/** Change the bank balance and record it in the ledger. */
export function transfer(l: Life, amount: number, label: string) {
  amount = Math.round(amount)
  l.money += amount
  l.ledger.unshift({age: l.age, label, amount})
}

/**
 * Diminishing returns: an improvement to a stat that is already high counts for half above 70 and
 * a quarter above 85 (for stress, a reduction below 30 and 15), rounded down, so small gains stop
 * counting near the top. Setbacks always count in full.
 * This keeps stats from settling at 100, so what you do with your time keeps mattering.
 */
export function statChange(stat: Stat, value: number, delta: number) {
  const better = stat === 'stress' ? delta < 0 : delta > 0
  if (!better) return delta
  const height = stat === 'stress' ? 100 - value : value
  return Math.trunc(delta * (height >= 85 ? 0.25 : height >= 70 ? 0.5 : 1))
}

/** Apply effects to the player. A "bond" effect only applies when `bondWith` is given. */
export function applyEffects(l: Life, effects: Effects, bondWith?: Person) {
  for (const stat of statNames) if (effects[stat]) l.stats[stat] = clamp(l.stats[stat] + statChange(stat, l.stats[stat], effects[stat]))
  if (effects.money) transfer(l, effects.money, 'Story decision')
  if (effects.performance && l.job) l.job.points = Math.max(0, l.job.points + effects.performance)
  if (effects.fame) l.fame = clamp(l.fame + effects.fame)
  if (effects.popularity) l.popularity = clamp(l.popularity + effects.popularity)
  if (effects.bond && bondWith) bondWith.bond = clamp(bondWith.bond + effects.bond)
}

/** Raise (or lower) a skill, from 0 to 100. */
export function train(l: Life, skill: Skill, amount: number) {
  l.skills[skill] = clamp((l.skills[skill] ?? 0) + amount)
}

/** Skill gains from a map such as {music: 5}. */
export function trainAll(l: Life, skills: Partial<Record<Skill, number>> = {}) {
  for (const [skill, amount] of Object.entries(skills)) train(l, skill as Skill, amount)
}
