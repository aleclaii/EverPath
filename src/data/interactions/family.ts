// What the player can do with siblings and with the relatives who raise them.
import {transfer} from '../../sim/effects.ts'
import {formatMoney} from '../../sim/queries.ts'
import {roll} from '../../sim/random.ts'
import {from} from './everyone.ts'
import type {InteractionEntry} from './types.ts'

const siblings = ['Sibling', 'Half-sibling', 'Stepsibling'] as const

export const family: InteractionEntry[] = [
  {id: 'play-sibling', emoji: '🧸', name: 'Play together', description: 'Build a fort, invent a game.', group: 'Relationships',
    roles: siblings, playerAge: from(3), bond: 8},
  {id: 'prank', emoji: '😜', name: 'Prank them', description: 'Harmless. Probably.', group: 'Relationships',
    roles: siblings, playerAge: from(3), bond: -4, effects: {happiness: 4},
    run: ({p}) => `You hid a rubber spider in ${p.name}'s cereal. The scream was worth it.`},
  {id: 'ask', emoji: '💸', name: 'Ask for money', description: 'A close relative may help.', group: 'Relationships',
    roles: ['Mother', 'Father', 'Grandparent', 'Stepparent'], playerAge: from(5), bond: -3,
    run: ({l, p}) => {
      const gift = p.bond > 45 ? roll(10, 60) : 0
      if (!gift) return `${p.name} declined this time.`
      transfer(l, gift, 'Family gift')
      return `${p.name} gave you ${formatMoney(l, gift)}.`
    }},
]
