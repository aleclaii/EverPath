import {achievements} from '../data/achievements.ts'
import type {Life, Save} from './types.ts'

/** Record any newly unlocked achievements on this life. */
export function discover(l: Life) {
  for (const a of achievements) if (!l.achievements.includes(a.id) && a.unlocked(l)) l.achievements.push(a.id)
}

/**
 * Add the active life's achievements to the shared collection. Ones the collection didn't have
 * yet are "new" for this life (Life.newAchievements), so a later life earning the same one again isn't.
 */
export function mergeEarned(save: Save) {
  const l = save.lives.find(life => life.id === save.active)
  if (l) for (const id of l.achievements) if (!save.earned.includes(id) && !l.newAchievements.includes(id)) l.newAchievements.push(id)
  save.earned = [...new Set([...save.earned, ...save.lives.flatMap(life => life.achievements)])]
}
