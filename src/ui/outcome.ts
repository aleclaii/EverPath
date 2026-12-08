import {achievements} from '../data/achievements.ts'
import {formatMoney} from '../sim/queries.ts'
import {statNames, type Life} from '../sim/types.ts'
import {capitalize, categoryTheme, statEmoji} from './theme.ts'

/** What a result card shows after an action, a decision or a year. */
export interface Outcome {
  /** Small label above the title, such as "Wellbeing" or "Age 17". */
  tag: string
  emoji: string
  title: string
  /** A line without a title is the lead text; titled lines are listed below it. */
  lines: {emoji?: string; title?: string; text: string}[]
  changes: Change[]
}

export interface Change {emoji: string; label: string; amount: string; good: boolean}

const signed = (n: number) => (n > 0 ? '+' : '−') + Math.abs(n)

/** Stats, grades, popularity, money and achievements that changed between two copies of a life. */
export function changes(before: Life, after: Life): Change[] {
  const out: Change[] = []
  const add = (emoji: string, label: string, delta: number, good = delta > 0) => {
    delta = Math.round(delta)
    if (delta) out.push({emoji, label, amount: signed(delta), good})
  }
  for (const s of statNames) add(statEmoji[s], capitalize(s), after.stats[s] - before.stats[s], s === 'stress' ? after.stats[s] < before.stats[s] : undefined)
  add('📝', 'Grades', after.grade - before.grade)
  add('⭐', 'Popularity', after.popularity - before.popularity)
  const money = Math.round(after.money - before.money)
  if (money) out.push({emoji: '💵', label: 'Money', amount: (money > 0 ? '+' : '−') + formatMoney(after, Math.abs(money)), good: money > 0})
  for (const a of achievements) if (after.achievements.includes(a.id) && !before.achievements.includes(a.id)) out.push({emoji: '🏆', label: a.name, amount: 'Unlocked', good: true})
  return out
}

/** Journal entries in `after` that `before` doesn't have, oldest first, as titled lines. */
export function newLines(before: Life, after: Life): Outcome['lines'] {
  const seen = new Set(before.entries.map(e => e.id))
  return after.entries.filter(e => !seen.has(e.id)).reverse()
    .map(e => ({emoji: categoryTheme(e.category).emoji, title: e.title, text: e.text}))
}
