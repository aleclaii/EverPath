// Loans between the player and the people around them. A loan is a memory on the person,
// `owes:<amount>`. They get a chance to repay it each year in their own year (personYear),
// so a loan can be repaid late, or never; nothing else touches it.
import {log, transfer} from './effects.ts'
import {givenOf} from './naming.ts'
import {formatMoney} from './queries.ts'
import {chance, clamp} from './random.ts'
import type {Life, Person} from './types.ts'

const prefix = 'owes:'

/** What they owe the player, 0 if nothing. */
export function owed(p: Person): number {
  const memory = p.memories?.find(m => m.startsWith(prefix))
  return memory ? Number(memory.slice(prefix.length)) || 0 : 0
}

/** How likely they are to pay back in a given year: by trait and by how well off they are. */
export function repayChance(p: Person): number {
  const byTrait: Record<string, number> = {Patient: 0.45, Generous: 0.35, Compassionate: 0.3, Ambitious: 0.25, Curious: 0.2, Outgoing: 0.2, Introverted: 0.2, Impulsive: 0.08}
  return clamp(((byTrait[p.trait] ?? 0.2) + p.wealth * 0.08) * 100, 0, 95) / 100
}

/** Once a year they may pay a loan back in full. */
export function repayLoan(l: Life, p: Person) {
  const amount = owed(p)
  if (!amount || !chance(repayChance(p))) return
  p.memories = p.memories!.filter(m => !m.startsWith(prefix))
  transfer(l, amount, `Loan repaid by ${givenOf(p)}`)
  log(l, 'Relationships', `${givenOf(p)} paid you back`, `${p.name} paid back the ${formatMoney(l, amount)} you lent.`)
}
