import {discover} from '../achievements.ts'
import {log, transfer} from '../effects.ts'
import {energyKey, energyLeft} from '../energy.ts'
import {checkGoal} from '../goals.ts'
import {formatMoney} from '../queries.ts'
import type {Effects, Life} from '../types.ts'

/** How an action is described by the modules in this folder. */
export interface ActionSpec {
  id: string
  name: string
  description: string
  icon: string
  /** Shown instead of the icon when set. */
  emoji?: string
  /** Heading the action is listed under. */
  group: string
  /** Journal category; defaults to the group. */
  category?: string
  cost?: number
  /** Why the action is unavailable, if it is. */
  locked?: string
  /**
   * How many times a year the action has an effect (default 3). The player can keep using it,
   * but further uses change nothing and cost nothing until they age up. For adults, each
   * effective use also costs one energy (see energy.ts). Use `unlimited` for purchases,
   * applications and one-off decisions, which are free.
   */
  limit?: number
  /** What counts toward the limit; defaults to the id. Interactions count per person. */
  key?: string
  /** Opens a picker dialog instead of being performed directly. */
  opens?: 'clubs' | 'earn' | 'market' | 'goals' | 'world'
  /** The stat changes the action makes, when they are fixed, shown before the player commits. */
  preview?: Effects
  /** Changes the life and returns the journal text. */
  run: () => string
}

/** An action ready for the UI: `reason` explains why it can't be taken right now. */
export interface Action {
  id: string
  name: string
  description: string
  icon: string
  emoji?: string
  group: string
  cost: number
  reason: string
  opens?: 'clubs' | 'earn' | 'market' | 'goals' | 'world'
  preview?: Effects
  /** Uses left this year that still have an effect (Infinity when unlimited). */
  remaining: number
  /** Performs the action and returns the message to show. */
  perform: () => string
}

export const unlimited = Infinity
export const defaultLimit = 3

/** How many times the life has used a limited action (or other yearly counter) this year. */
export const usesThisYear = (l: Life, key: string) => l.thisYear.filter(k => k === key).length

/** Returns the actions one part of the game offers for a life. */
export type ActionSource = (l: Life) => ActionSpec[]

/** Spec helper for actions sharing a group and journal category. */
export const inGroup = (group: string, category = group) =>
  (spec: Omit<ActionSpec, 'group' | 'category'>): ActionSpec => ({...spec, group, category})

export function bind(l: Life, spec: ActionSpec): Action {
  const cost = spec.cost || 0
  const limit = spec.limit ?? defaultLimit
  const key = spec.key ?? spec.id
  const remaining = () => Math.max(0, limit - usesThisYear(l, key))
  const blocker = () => {
    if (!l.alive) return 'This life has ended.'
    if (l.pending) return 'Resolve your yearly decision first.'
    if (spec.locked) return spec.locked
    if (remaining() > 0 && limit !== unlimited && energyLeft(l) === 0) return 'You’re out of energy this year. Age up to recharge.'
    if (remaining() > 0 && cost > 0 && l.money < cost) return `You need ${formatMoney(l, cost)} for this.`
    return ''
  }
  return {
    id: spec.id,
    name: spec.name,
    description: spec.description,
    icon: spec.icon,
    emoji: spec.emoji,
    group: spec.group,
    opens: spec.opens,
    preview: spec.preview,
    cost,
    reason: blocker(),
    remaining: remaining(),
    perform() {
      const reason = blocker()
      if (reason) throw Error(reason)
      if (!remaining()) return `${spec.name} won't make any more difference this year. Age up to make progress again.`
      if (cost) transfer(l, -cost, spec.name)
      if (limit !== unlimited) {
        l.thisYear.push(key)
        if (energyLeft(l) !== null) l.thisYear.push(energyKey)
      }
      const text = spec.run()
      log(l, spec.category || spec.group, spec.name, text)
      discover(l)
      checkGoal(l)
      return text
    },
  }
}
