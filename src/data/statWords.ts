// Discipline, karma and stress are never shown as numbers: the profile, project objectives and the
// "A kind heart" goal name them with these words. Each band starts at `min`; the edges line up with
// the thresholds the rules read (statHelp in ui/theme.ts), so a new word means something changed.
import type {Stat} from '../sim/types.ts'

export type HiddenStat = 'discipline' | 'karma' | 'stress'

export const statBands: Record<HiddenStat, {min: number; word: string}[]> = {
  discipline: [{min: 0, word: 'Easily distracted'}, {min: 35, word: 'Scattered'}, {min: 50, word: 'Steady'}, {min: 66, word: 'Focused'}, {min: 85, word: 'Iron-willed'}],
  karma: [{min: 0, word: 'Cold-hearted'}, {min: 26, word: 'Self-serving'}, {min: 45, word: 'Decent'}, {min: 60, word: 'Kind'}, {min: 75, word: 'Well loved'}, {min: 90, word: 'Saintly'}],
  stress: [{min: 0, word: 'Calm'}, {min: 25, word: 'Steady'}, {min: 50, word: 'Tense'}, {min: 71, word: 'Frazzled'}, {min: 80, word: 'Burning out'}],
}

/** The word for a hidden stat's value, such as "Kind" for karma 72. */
export function statWord(stat: Stat, value: number): string {
  const bands = statBands[stat as HiddenStat]
  if (!bands) return ''
  return [...bands].reverse().find(b => value >= b.min)!.word
}
