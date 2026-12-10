import {achievements} from '../data/achievements.ts'
import type {Bar} from '../sim/bars.ts'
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
  /** 0–100 bars drawn above the change chips (sim/bars.ts): a fight's damage, how a conversation went. */
  bars?: Bar[]
}

export interface Change {emoji: string; label: string; amount: string; good: boolean}

const signed = (n: number) => (n > 0 ? '+' : '−') + Math.abs(n)

/** Visible stats, grades, popularity, money, energy and achievements that changed between two copies of a life. */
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
  for (const a of achievements) if (after.achievements.includes(a.id) && !before.achievements.includes(a.id)) out.push({emoji: a.emoji, label: a.name, amount: 'Unlocked', good: true})
  return out
}

/** A bond change with one person, or null when it didn't change or the person is the boss (workChanges already adds a Boss chip). */
export function bondChange(before: Life, after: Life, personId: string): Change | null {
  const was = before.family.find(p => p.id === personId)
  const now = after.family.find(p => p.id === personId)
  if (!was || !now || now.bond === was.bond) return null
  if (boss(after)?.id === personId) return null
  const delta = Math.round(now.bond - was.bond)
  return delta ? {emoji: '❤️', label: 'Bond', amount: signed(delta), good: delta > 0} : null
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
