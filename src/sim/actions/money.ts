import {hustles} from '../../data/hustles.ts'
import {applyEffects, transfer} from '../effects.ts'
import {formatMoney, hasLicense} from '../queries.ts'
import {chance, roll} from '../random.ts'
import {inGroup, type ActionSource} from './action.ts'
import {licenseNames} from './market.ts'

/** Ways to earn money for the player's age, from data/hustles.ts. */
export const earningActions: ActionSource = l => hustles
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
