// Interactions with a person: which catalog entries a person is offered (src/data/interactions/),
// where a toned one lands on its 0–100 bar, and what it does once the player presses it.
import {catalog} from '../data/interactions/index.ts'
import type {Band, Group, InteractionEntry, PerPerson, Tone, Weights} from '../data/interactions/types.ts'
import {fillPerson} from './agenda.ts'
import {putBars} from './bars.ts'
import {applyEffects} from './effects.ts'
import {clamp, roll} from './random.ts'
import type {Effects, Life, Person} from './types.ts'
import {bind, type Action} from './actions/action.ts'

/** The headings on a person's page, top to bottom. */
export const groupOrder: Group[] = ['Work', 'Love life', 'Romance', 'Family', 'School', 'Relationships', 'Their dream', 'Conflict']

/** Whether they are with someone other than the player. */
export const taken = (l: Life, p: Person) => (p.love.status === 'dating' || p.love.status === 'married') && p.love.partner !== l.name

const defaults: Record<Tone, Weights> = {warm: {bond: 10, mood: 10, stress: -10}, hostile: {bond: 10, mood: -10}}
const statWeights = ['looks', 'smarts', 'karma', 'discipline', 'stress', 'health'] as const

/** Where a toned interaction lands on its bar, 0–100: 50, moved by the player, the person and a random spread. */
export function landing(l: Life, p: Person, e: InteractionEntry): number {
  const tone = e.tone ?? 'warm'
  const w: Weights = {...defaults[tone], ...e.score}
  let s = 50
  for (const stat of statWeights) s += (w[stat] ?? 0) * (l.stats[stat] - 50) / 50
  s += (w.bond ?? 0) * (p.bond - 50) / 50 + (w.mood ?? 0) * (p.stats.happiness - 50) / 50
  s += (w.traits?.[p.trait] ?? 0) + (w.taken && taken(l, p) ? w.taken : 0)
  for (const [memory, amount] of Object.entries(w.memories ?? {})) if (p.memories?.includes(memory)) s += amount ?? 0
  s += w.extra?.(l, p) ?? 0
  if (tone === 'warm') {
    if (p.trait === l.trait) s += 4
    // An old fight still stings, less as the bond recovers.
    if (p.memories?.includes('fought')) s -= Math.round(20 * (100 - p.bond) / 100)
  }
  const spread = w.spread ?? 20
  s += roll(-spread, spread)
  return clamp(Math.round(s))
}

/** How much of an entry's bond change a score delivers: full at 75. A warm gesture that lands below about 11 backfires. */
export function strength(score: number, tone: Tone): number {
  if (tone === 'hostile') return score / 75
  return score < 30 ? -0.3 + score * 0.8 / 30 : score < 75 ? 0.5 + (score - 30) / 90 : 1 + (score - 75) * 0.012
}

export function bandOf(score: number): Band {
  return score < 40 ? 'low' : score < 75 ? 'middle' : 'high'
}

/** Whether the person is offered this entry right now. */
export function offered(l: Life, p: Person, e: InteractionEntry): boolean {
  if (!!e.lostContact !== !p.contact) return false
  if (e.roles && !e.roles.includes(p.role)) return false
  if (e.playerAge && (l.age < e.playerAge[0] || l.age > e.playerAge[1])) return false
  if (e.personAge && (p.age < e.personAge[0] || p.age > e.personAge[1])) return false
  return !e.when || e.when(l, p)
}

const valueOf = <T extends string | number>(v: PerPerson<T>, l: Life, p: Person): T => typeof v === 'function' ? v(l, p) : v

const scaled = (effects: Effects, by: number): Effects =>
  Object.fromEntries(Object.entries(effects).map(([k, v]) => [k, Math.round((v ?? 0) * by)]))

/**
 * Extra bond from a kind gesture: 2 for a shared personality, 1 for a good reputation
 * (karma 75 or more), and 2 less for a bad one (25 or less).
 */
export function warmth(l: Life, p: Person) {
  return (p.trait === l.trait ? 2 : 0) + (l.stats.karma >= 75 ? 1 : l.stats.karma <= 25 ? -2 : 0)
}

/** An entry ready for the person's page. A toned entry is scored when pressed and scales its bond change by how it landed. */
export function bindEntry(l: Life, p: Person, e: InteractionEntry): Action {
  const name = valueOf(e.name, l, p)
  // Charged by bind() before run, so run reads this rather than working the cost out again.
  const cost = e.cost === undefined ? 0 : valueOf(e.cost, l, p)
  return bind(l, {
    id: e.id, name, description: valueOf(e.description, l, p), icon: 'people', emoji: e.emoji, group: e.group, category: 'Relationships',
    cost: e.cost === undefined ? undefined : cost, limit: e.limit, key: e.key === undefined ? `${p.id}:${e.id}` : valueOf(e.key, l, p),
    locked: e.locked?.(l, p) || undefined, opens: e.opens,
    run: () => {
      const full = valueOf(e.bond, l, p)
      const tone = e.tone
      const score = tone ? landing(l, p, e) : null
      const power = tone && score !== null ? strength(score, tone) : 1
      const change = !tone ? full + (full > 0 ? warmth(l, p) : 0) : tone === 'warm' && full <= 0 ? full : Math.round(full * power)
      p.bond = clamp(p.bond + change)
      applyEffects(l, {happiness: (tone ? change : full) >= 0 ? 2 : -3})
      if (e.effects) applyEffects(l, tone === 'hostile' ? scaled(e.effects, power) : e.effects)
      const band = score === null ? null : bandOf(score)
      if (tone && score !== null) {
        putBars(tone === 'warm' ? {label: 'How it went', value: score, tone: 'good'} : {label: 'How hard it hit', value: score, tone: 'harm'})
      }
      const text = e.run?.({l, p, score, band, strength: power, cost})
      if (typeof text === 'string') return text
      if (band && e.texts) return fillPerson(e.texts[band], p)
      return `${name} with ${p.name}. Your bond is now ${p.bond}%.`
    },
  })
}

/** Things the player can do with one person, in catalog order. */
export function catalogActions(l: Life, p: Person): Action[] {
  if (!p.alive || l.sentence) return []
  const order = (e: InteractionEntry) => groupOrder.indexOf(e.group)
  return catalog.filter(e => offered(l, p, e)).sort((a, b) => order(a) - order(b)).map(e => bindEntry(l, p, e))
}
