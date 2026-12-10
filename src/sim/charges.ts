import {charges, type ChargeId} from '../data/charges.ts'
import type {Life} from './types.ts'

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
