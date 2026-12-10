/** The crimes the court can hear. `maxYears` is the most custody the charge can bring; `settles` means restitution can end it. */
export type ChargeId = 'assault' | 'aggravated' | 'manslaughter' | 'fraud' | 'organized'

export const charges: Record<ChargeId, {name: string; maxYears: number; settles: boolean}> = {
  assault: {name: 'Assault', maxYears: 2, settles: true},
  aggravated: {name: 'Aggravated assault', maxYears: 5, settles: false},
  manslaughter: {name: 'Manslaughter', maxYears: 12, settles: false},
  fraud: {name: 'Fraud', maxYears: 2, settles: true},
  organized: {name: 'Organized crime', maxYears: 2, settles: false},
}
