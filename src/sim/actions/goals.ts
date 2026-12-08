import {findGoal, goals} from '../../data/goals.ts'
import {chooseGoal} from '../goals.ts'
import {isAdult} from '../queries.ts'
import type {Life} from '../types.ts'
import {bind, inGroup, unlimited, type Action, type ActionSource} from './action.ts'

const goal = inGroup('Life goal')

/** The button that opens the goal picker, for adults. */
export const goalActions: ActionSource = l => {
  if (!isAdult(l)) return []
  const current = l.goal && findGoal(l.goal.id)
  return [goal({
    id: 'pick-goal', name: current ? 'Change your life goal' : 'Choose a life goal', icon: 'target', emoji: '🎯', limit: unlimited, opens: 'goals',
    description: current ? `Now: ${current.name}. A new goal counts from where you stand.` : 'Decide what this life is for.',
    run: () => '',
  })]
}

/** Every goal, as actions for the goal picker. */
export function goalChoices(l: Life): Action[] {
  if (!isAdult(l)) return []
  return goals.map(g => bind(l, goal({
    id: 'goal-' + g.id, name: g.name, icon: 'target', emoji: g.emoji, limit: unlimited,
    description: g.description,
    locked: l.goal?.id === g.id ? 'This is already your goal.' : undefined,
    run: () => {
      chooseGoal(l, g.id)
      return `You set your heart on a new goal: ${g.name.toLowerCase()}. ${g.description}`
    },
  })))
}
