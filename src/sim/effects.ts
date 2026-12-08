import {clamp, uid} from './random.ts'
import {statNames, type Effects, type Life, type Person, type Skill} from './types.ts'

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

/** Apply effects to the player. A "bond" effect only applies when `bondWith` is given. */
export function applyEffects(l: Life, effects: Effects, bondWith?: Person) {
  for (const stat of statNames) l.stats[stat] = clamp(l.stats[stat] + (effects[stat] || 0))
  if (effects.money) transfer(l, effects.money, 'Story decision')
  if (effects.performance && l.job) l.job.performance = clamp(l.job.performance + effects.performance)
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
