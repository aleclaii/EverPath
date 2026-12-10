// Gifts: what a person likes, which six the picker offers, and the actions that give them.
import {gifts, tierBond, type Gift, type GiftTier} from '../data/gifts.ts'
import {catalog} from '../data/interactions/index.ts'
import type {InteractionEntry} from '../data/interactions/types.ts'
import {findAim} from '../data/agendas/index.ts'
import {bindEntry} from './interact.ts'
import {formatMoney} from './queries.ts'
import {seeded, sample} from './random.ts'
import {skillNames, type Life, type Person} from './types.ts'
import type {Action} from './actions/action.ts'

/** What fits them: the family, id and skills of their aim and interests, their personality, and every skill at 50 or more. */
export function likesOf(p: Person): Set<string> {
  const likes = new Set<string>([p.trait])
  for (const id of [p.agenda?.aim, ...p.interests]) {
    const aim = id ? findAim(id) : undefined
    if (!aim) continue
    likes.add(aim.family)
    likes.add(aim.id)
    for (const skill of aim.steer.skills ?? []) likes.add(skill)
  }
  for (const skill of skillNames) if ((p.skills[skill] ?? 0) >= 50) likes.add(skill)
  return likes
}

/** How many of each tier the picker offers. */
const spread: Record<GiftTier, number> = {free: 1, small: 1, medium: 2, big: 1, splurge: 1}

/** Six gifts from free to costly that fit the person's age. The same all year; they change at age-up. */
export function giftChoices(l: Life, p: Person): Gift[] {
  const random = seeded(`${l.id}:${l.age}:${p.id}:gift`)
  const fits = gifts.filter(g => p.age >= (g.minAge ?? 0) && p.age <= (g.maxAge ?? Infinity))
  const picked = (Object.keys(spread) as GiftTier[]).flatMap(tier => sample(fits.filter(g => g.tier === tier), spread[tier], random))
  return picked.sort((a, b) => a.price - b.price)
}

const lower = (name: string) => name[0].toLowerCase() + name.slice(1)

/**
 * One gift as an action, built from the catalog's gift entry: a costlier tier is worth more bond, and a
 * liked gift (and, a little, a costly one) lands better.
 */
export function giftAction(l: Life, p: Person, g: Gift): Action {
  const base = catalog.find(e => e.id === 'gift')!
  const fond = g.likes.some(x => likesOf(p).has(x))
  const what = lower(g.name)
  const entry: InteractionEntry = {
    ...base, id: 'gift:' + g.id, name: g.name, emoji: g.emoji, opens: undefined, bond: tierBond[g.tier],
    description: g.price ? formatMoney(l, g.price) : 'Free', cost: g.price || undefined, key: `${p.id}:gift`,
    score: {...base.score, extra: () => (fond ? 15 : 0) + Math.min(10, Math.round(g.price / 100))},
    texts: {
      low: `You gave {first} ${what}. {They} said thanks, but it did not seem to be quite right.`,
      middle: `You gave {first} ${what}. {first} was glad you thought of {them}.`,
      high: `You gave {first} ${what}, and {their} face lit up. It was exactly right.`,
    },
  }
  return bindEntry(l, p, entry)
}

export const giftActions = (l: Life, p: Person): Action[] => giftChoices(l, p).map(g => giftAction(l, p, g))
