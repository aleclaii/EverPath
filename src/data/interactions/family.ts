// What the player can do with siblings and with the relatives who raise them.
import {transfer} from '../../sim/effects.ts'
import {formatMoney} from '../../sim/queries.ts'
import {from} from './everyone.ts'
import type {InteractionEntry} from './types.ts'

const siblings = ['Sibling', 'Half-sibling', 'Stepsibling'] as const

export const family: InteractionEntry[] = [
  {id: 'play-sibling', emoji: '🧸', name: 'Play together', description: 'Build a fort, invent a game.', group: 'Family',
    roles: siblings, playerAge: from(3), tone: 'warm', bond: 8,
    texts: {
      low: 'You and {first} could not agree on the rules, and the game fell apart.',
      middle: 'You and {first} built a lopsided fort and played in it until it fell down.',
      high: 'You and {first} invented a game so good you argued only about whose turn it was to play it again.',
    }},
  {id: 'prank', emoji: '😜', name: 'Prank them', description: 'Harmless. Probably.', group: 'Family',
    roles: siblings, playerAge: from(3), tone: 'hostile', bond: -4, effects: {happiness: 4},
    texts: {
      low: 'You hid a rubber spider in {first}\'s cereal. {They} spotted it at once and was not fooled.',
      middle: 'You hid a rubber spider in {first}\'s cereal. The scream was worth it.',
      high: 'You hid a rubber spider in {first}\'s cereal, then another in the shoes. The screaming went on for a week.',
    }},
  {id: 'ask', emoji: '💸', name: 'Ask for money', description: 'A close relative may help.', group: 'Family',
    roles: ['Mother', 'Father', 'Grandparent', 'Stepparent', 'Partner', 'Spouse'], playerAge: from(5), tone: 'warm', bond: -3,
    run: ({l, p, score}) => {
      // Nothing below a score of 40; up to 30 for each step of their wealth at 100.
      const gift = score! < 40 ? 0 : Math.round(30 * (p.wealth + 1) * (score! - 40) / 60)
      if (!gift) return `${p.name} declined this time.`
      transfer(l, gift, 'Family gift')
      return `${p.name} gave you ${formatMoney(l, gift)}.`
    }},
]
