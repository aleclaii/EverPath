import {achievements} from '../data/achievements.ts'
import type {Life} from './types.ts'

/** Record any newly unlocked achievements on this life. */
export function discover(l: Life) {
  for (const a of achievements) if (!l.achievements.includes(a.id) && a.unlocked(l)) l.achievements.push(a.id)
}
