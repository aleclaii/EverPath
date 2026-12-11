import {hustles} from '../../data/hustles.ts'
import {findPartTimeJob} from '../../data/jobs.ts'
import {applyEffects, transfer} from '../effects.ts'
import {formatMoney, hasLicense} from '../queries.ts'
import {chance, roll} from '../random.ts'
import type {Life} from '../types.ts'
import {bind, inGroup, unlimited, type Action, type ActionSource} from './action.ts'
import {licenseNames} from './market.ts'
import {partTimeActions} from './school.ts'

/** Freelance gigs for the player's age, from data/hustles.ts. Listed in the Earn money popup. */
const gigActions: ActionSource = l => hustles
  .filter(h => l.age >= h.minAge && l.age <= (h.maxAge ?? 150))
  .map(h => inGroup('Earn money', 'Finances')({
    id: 'earn-' + h.id, name: h.name, icon: 'coins', emoji: h.emoji, cost: h.cost, limit: h.limit,
    description: `${h.description} ${h.chance ? 'Pays' : 'Earns'} ${formatMoney(l, h.pay[0])}–${formatMoney(l, h.pay[1])}.`,
    locked: h.needsLicense && !hasLicense(l, h.needsLicense) ? `Requires a ${licenseNames[h.needsLicense]} license.`
      : h.needsAsset && !l.assets.some(a => a.kind === h.needsAsset) ? `You need your own ${h.needsAsset.toLowerCase()}.`
      : h.minSmarts && l.stats.smarts < h.minSmarts ? `Requires ${h.minSmarts}% smarts.` : '',
    run: () => {
      if (h.chance && !chance(h.chance)) {
        applyEffects(l, {stress: 2})
        return h.miss ?? 'It didn’t work out this time.'
      }
      const pay = roll(...h.pay) + (h.skill ? Math.floor((l.skills[h.skill] ?? 0) / 4) : 0)
      transfer(l, pay, h.name)
      applyEffects(l, h.effects ?? {})
      return h.outcome.replace('{pay}', formatMoney(l, pay))
    },
  }))

/** The Earn money popup's two lists: part-time jobs (or quitting the current one) and freelance gigs. */
export const partTimeChoices = (l: Life): Action[] => partTimeActions(l).map(spec => bind(l, spec))
export const gigChoices = (l: Life): Action[] => l.sentence ? [] : gigActions(l).map(spec => bind(l, spec))

/** The single "Earn money" tile on the Career page, which opens the popup. */
export const earnActions: ActionSource = l => {
  const jobs = partTimeActions(l).length
  const gigs = gigActions(l).length
  if (!jobs && !gigs) return []
  const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
  const lists = [l.partTime ? '' : jobs ? count(jobs, 'part-time job') : '', gigs ? count(gigs, 'freelance gig') : ''].filter(Boolean)
  const working = l.partTime ? `Your part-time job: ${findPartTimeJob(l.partTime.id).name.toLowerCase()}.` : ''
  return [inGroup('Earn money', 'Finances')({
    id: 'earn', emoji: '💵', name: 'Earn money', icon: 'coins', limit: unlimited, opens: 'earn',
    description: [working, lists.length ? lists.join(' and ') + ' to pick from.' : ''].filter(Boolean).join(' '),
    run: () => '',
  })]
}
