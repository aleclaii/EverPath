import {charges, type ChargeId} from '../data/charges.ts'
import {log} from './effects.ts'
import {catchUp} from './growingUp.ts'
import {leaveSchoolLife, schoolStage} from './school.ts'
import type {Life} from './types.ts'
import {leaveJob} from './work.ts'

/**
 * Ways to answer a charge in court. A better defense lowers the most years the court can give
 * (the charge's `maxYears` × `factor`, rounded); restitution settles only charges that allow it.
 */
const defenses = [
  {id: 'legal-aid', emoji: '🧑‍⚖️', name: 'Request legal aid', cost: 0, factor: 1},
  {id: 'counsel', emoji: '💼', name: 'Hire counsel', cost: 500, factor: 0.5},
  {id: 'restitution', emoji: '🤝', name: 'Offer restitution', cost: 1200, factor: 0},
]

/**
 * Charge the player with a crime; the year can't move on until the hearing. A charge that is already
 * pending stays when the new one carries no more years: one hearing answers the heavier crime.
 */
export function bringCharge(l: Life, crime: ChargeId) {
  if (l.charge && charges[l.charge].maxYears >= charges[crime].maxYears) return
  l.charge = crime
}

/** The defenses open for the pending charge, each with the most years in custody it can bring. */
export function hearingOptions(l: Life) {
  const charge = l.charge ? charges[l.charge] : undefined
  if (!charge) return []
  return defenses.filter(d => d.id !== 'restitution' || charge.settles)
    .map(d => ({...d, charge: charge.name, maxYears: Math.round(charge.maxYears * d.factor)}))
}

/**
 * A sentence of `years` in custody starts (none for 0). Everything outside ends: the job and its
 * team, studies, a part-time job, and school life (clubs, class and subjects). While it lasts there
 * is no pay, no allowance and no school year (year.ts); leaveCustody picks school back up.
 */
export function enterCustody(l: Life, years: number) {
  l.sentence = years
  if (!years) return
  leaveJob(l)
  Object.assign(l, {enrolled: '', yearsLeft: 0, partTime: null})
  leaveSchoolLife(l, 'Custody meant leaving your clubs and classmates behind.')
}

/** The sentence is over. A player still of school age goes back to school with a new class; an adult starts from the adult path. */
export function leaveCustody(l: Life) {
  const stage = schoolStage(l)
  if (!stage) return
  catchUp(l)
  log(l, 'Education', 'Back to school', `You returned to ${stage.name.toLowerCase()} and joined a new class.`)
}
