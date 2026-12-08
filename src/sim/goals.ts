import {findGoal} from '../data/goals.ts'
import {discover} from './achievements.ts'
import {applyEffects, log} from './effects.ts'
import type {Life} from './types.ts'

/** Stages of the player's goal reached right now (0 without a goal). */
export const goalStage = (l: Life) => l.goal ? findGoal(l.goal.id)?.stage(l) ?? 0 : 0

/** Set the life goal. Progress starts from where the player already is, without a reward. */
export function chooseGoal(l: Life, id: string) {
  l.goal = {id, since: l.age, best: 0}
  l.goal.best = goalStage(l)
}

/** Record any new stage reached: a journal entry and a lift in happiness for each. */
export function checkGoal(l: Life) {
  const goal = l.goal && findGoal(l.goal.id)
  if (!l.goal || !goal) return
  const stage = goal.stage(l)
  while (l.goal.best < stage) {
    l.goal.best++
    applyEffects(l, {happiness: 6})
    const done = l.goal.best === 3
    log(l, 'Life goal', done ? 'A dream come true' : 'A step toward your dream',
      `${goal.emoji} ${goal.name}: ${goal.stages[l.goal.best - 1]}. ${done ? 'You did it.' : `Stage ${l.goal.best} of 3.`}`)
  }
  discover(l)
}
