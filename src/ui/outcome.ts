import {achievements} from '../data/achievements.ts'
import {findGoal} from '../data/goals.ts'
import {energyLeft} from '../sim/energy.ts'
import {currentTrack, formatMoney} from '../sim/queries.ts'
import {boss, progress} from '../sim/work.ts'
import {visibleStats, type Life} from '../sim/types.ts'
import {capitalize, categoryTheme, statEmoji} from './theme.ts'

/** What a result card shows after an action, a decision or a year. */
export interface Outcome {
  /** Small label above the title, such as "Wellbeing" or "Age 17". */
  tag: string
  emoji: string
  title: string
  /** A line without a title is the lead text; titled lines are listed below it. */
  /** `group` puts a small heading (such as "Why") above the first line of its group. */
  lines: {emoji?: string; title?: string; text: string; group?: string}[]
  changes: Change[]
  /** How badly a physical fight hurt the other person, 0–100 (sim/fights.ts), drawn as a red bar. */
  damage?: number
}

export interface Change {emoji: string; label: string; amount: string; good: boolean}

const signed = (n: number) => (n > 0 ? '+' : '−') + Math.abs(n)

/** Visible stats, grades, popularity, money, energy, goal progress and achievements that changed between two copies of a life. */
export function changes(before: Life, after: Life): Change[] {
  const out: Change[] = []
  const add = (emoji: string, label: string, delta: number, good = delta > 0) => {
    delta = Math.round(delta)
    if (delta) out.push({emoji, label, amount: signed(delta), good})
  }
  // Discipline, karma and stress change out of sight: the profile names them in words.
  for (const s of visibleStats) add(statEmoji[s], capitalize(s), after.stats[s] - before.stats[s])
  add('📝', 'Grades', after.grade - before.grade)
  add('⭐', 'Popularity', after.popularity - before.popularity)
  const money = Math.round(after.money - before.money)
  if (money) out.push({emoji: '💵', label: 'Money', amount: (money > 0 ? '+' : '−') + formatMoney(after, Math.abs(money)), good: money > 0})
  out.push(...workChanges(before, after))
  const energy = before.age === after.age ? (energyLeft(after) ?? 0) - (energyLeft(before) ?? 0) : 0
  add('⚡', 'Energy', energy)
  out.push(...goalChanges(before, after))
  for (const a of achievements) if (after.achievements.includes(a.id) && !before.achievements.includes(a.id)) out.push({emoji: a.emoji, label: a.name, amount: 'Unlocked', good: true})
  return out
}

/** A newly chosen life goal, or a new stage reached on the current one. */
function goalChanges(before: Life, after: Life): Change[] {
  const goal = after.goal && findGoal(after.goal.id)
  if (!after.goal || !goal) return []
  if (before.goal?.id !== after.goal.id) return [{emoji: goal.emoji, label: 'Life goal', amount: goal.name, good: true}]
  if (after.goal.best > (before.goal?.best ?? 0)) return [{emoji: goal.emoji, label: goal.name, amount: `Stage ${after.goal.best} of 3`, good: true}]
  return []
}

/** Promotion points, project progress, a finished project, the boss's opinion and promotions. */
function workChanges(before: Life, after: Life): Change[] {
  const was = before.job
  const now = after.job
  if (!was || !now || was.track !== now.track) return []
  const out: Change[] = []
  if (now.level > was.level) out.push({emoji: '🎉', label: 'Promotion', amount: currentTrack(after)!.ranks[now.level], good: true})
  else if (now.points !== was.points) out.push({emoji: '📈', label: 'Points', amount: signed(now.points - was.points), good: now.points > was.points})
  if (now.finished > was.finished) out.push({emoji: was.project.emoji, label: was.project.name, amount: 'Finished', good: true})
  else if (now.project.name === was.project.name) {
    const delta = progress(now.project).done - progress(was.project).done
    if (delta) out.push({emoji: now.project.emoji, label: now.project.name, amount: signed(delta) + ' work', good: delta > 0})
  }
  const oldBoss = boss(before)
  const newBoss = boss(after)
  if (oldBoss && newBoss && oldBoss.id === newBoss.id && newBoss.bond !== oldBoss.bond) {
    out.push({emoji: '👔', label: 'Boss', amount: signed(newBoss.bond - oldBoss.bond), good: newBoss.bond > oldBoss.bond})
  }
  return out
}

/** Journal entries in `after` that `before` doesn't have, oldest first, as titled lines. */
export function newLines(before: Life, after: Life): Outcome['lines'] {
  const seen = new Set(before.entries.map(e => e.id))
  return after.entries.filter(e => !seen.has(e.id)).reverse()
    .map(e => ({emoji: categoryTheme(e.category).emoji, title: e.title, text: e.text}))
}
