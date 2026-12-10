// What the player can do with a partner or spouse.
import {cheatOn} from '../../sim/dating.ts'
import {intimacy} from '../../sim/intimacy.ts'
import {givenOf} from '../../sim/naming.ts'
import {partnerOf, partnerRoles} from '../../sim/people.ts'
import {formatMoney} from '../../sim/queries.ts'
import {togetherSince} from '../../sim/romance.ts'
import {unlimited} from '../../sim/actions/action.ts'
import {airCleared, babyCost, elope, propose, snoop, talkBabies, weddingCost, winBack} from '../../sim/actions/people.ts'
import {from} from './everyone.ts'
import type {InteractionEntry} from './types.ts'

export const partner: InteractionEntry[] = [
  {id: 'long-talk', emoji: '🗨️', name: 'Have a long talk', description: 'Sit down and say what is on your minds.', group: 'Love life',
    roles: partnerRoles, playerAge: from(13), tone: 'warm', bond: 7, score: {traits: {Introverted: 8}}, effects: {stress: -2},
    texts: {
      low: 'You and {first} talked for a long while, but kept missing each other. It ended without much said.',
      middle: 'You and {first} talked until the tea went cold. It cleared a few things up.',
      high: 'You and {first} talked deep into the night, and said things you had both been carrying. You felt lighter after.',
    }},
  {id: 'movie-night', emoji: '🎬', name: 'Movie night', description: 'A film, a blanket and snacks.', group: 'Love life',
    roles: partnerRoles, tone: 'warm', bond: 6, cost: 15, effects: {happiness: 2},
    texts: {
      low: 'You and {first} picked a film neither of you liked, and talked through most of it.',
      middle: 'You and {first} watched a film curled up together, and enjoyed it.',
      high: 'You and {first} watched a film you will both quote for months, laughing in all the right places.',
    }},
  {id: 'anniversary', emoji: '🥂', name: 'Mark your anniversary', description: 'Celebrate the time you have had together.', group: 'Love life',
    roles: partnerRoles, when: (l, p) => (togetherSince(l, p) ?? 1) >= 1, limit: 1, tone: 'warm', bond: 10, cost: 60, effects: {happiness: 4},
    texts: {
      low: 'You marked the day with {first}, but the dinner was rushed and the mood was flat.',
      middle: 'You and {first} marked the day with a nice dinner and a toast to another year.',
      high: 'You and {first} marked the day beautifully, and it felt like the first year all over again.',
    }},
  {id: 'counseling', emoji: '🛋️', name: 'See a counselor together', description: 'Work through what has been hard, with a guide.', group: 'Love life',
    roles: partnerRoles, playerAge: from(18), limit: 1, tone: 'warm', bond: 12, cost: 150, score: {bond: -15},
    texts: {
      low: 'You and {first} sat through the session, but neither of you opened up much.',
      middle: 'You and {first} learned a little about how the other one listens.',
      high: 'You and {first} finally said the hard things, and left the session closer than you came.',
    },
    run: airCleared},
  {id: 'baby', emoji: '🍼', name: 'Talk about having children', description: 'Find out whether you want the same future.', group: 'Love life',
    roles: partnerRoles, playerAge: from(18), limit: 1, tone: 'warm', bond: 0, score: {bond: 25},
    locked: l => l.money < babyCost ? `You need ${formatMoney(l, babyCost)} to start a family.` : '',
    run: talkBabies},
  {id: 'give-money', emoji: '💵', name: 'Give money', description: 'Help out with what you can spare.', group: 'Love life',
    roles: partnerRoles, playerAge: from(18), limit: 1, bond: 6, cost: l => Math.max(50, Math.round(l.money * 0.05)),
    run: ({p, cost, l}) => `You gave ${givenOf(p)} ${formatMoney(l, cost)} to ease things. ${givenOf(p)} was grateful. Your bond is now ${p.bond}%.`},
  {id: 'snoop', emoji: '📱', name: 'Check their phone', description: 'Find out what they are keeping to themselves. It could go wrong.', group: 'Love life',
    roles: partnerRoles, playerAge: from(13), limit: 1, tone: 'warm', bond: 0, score: {smarts: 10, traits: {Curious: -8}},
    run: snoop},
  {id: 'marry', emoji: '💍', name: 'Propose', description: 'Ask to build a life together.', group: 'Love life',
    roles: ['Partner'], playerAge: from(18), tone: 'warm', bond: 0, score: {bond: 40, memories: {turnedDown: -10}},
    locked: l => l.money < weddingCost ? `You need ${formatMoney(l, weddingCost)} for the wedding.` : '',
    run: propose},
  {id: 'elope', emoji: '🏃', name: 'Run off and marry', description: 'No guests, no bill. Just the two of you.', group: 'Love life',
    roles: ['Partner'], playerAge: from(18), tone: 'warm', bond: 0, score: {bond: 30, traits: {Impulsive: 15, Patient: -10}},
    run: elope},
  {id: 'split', emoji: '💔', name: (_, p) => p.role === 'Spouse' ? 'Divorce' : 'Break up', description: 'Go your separate ways.',
    group: 'Love life', roles: partnerRoles, bond: -23, limit: unlimited,
    run: ({p}) => {
      p.role = 'Former partner'
      return `You and ${p.name} ended your relationship.`
    }},
  {id: 'win-back', emoji: '🌹', name: 'Try to win them back', description: 'See whether there is still something there.', group: 'Love life',
    roles: ['Former partner'], playerAge: from(16), when: l => !partnerOf(l), limit: 1, tone: 'warm', bond: 0,
    score: {bond: 30, memories: {rebuffed: -10}}, run: winBack},
  {id: 'clear-air', emoji: '🕊️', name: 'Clear the air', description: 'Settle what is left between you.', group: 'Love life',
    roles: ['Former partner'], playerAge: from(13), tone: 'warm', bond: 8, effects: {stress: -3},
    texts: {
      low: 'You tried to clear the air with {first}, but old feelings got in the way.',
      middle: 'You and {first} talked it out. It is a little easier between you now.',
      high: 'You and {first} said what needed saying, and parted as friends.',
    },
    run: airCleared},
  {id: 'affair', emoji: '🤫', name: 'Have an affair', description: 'A thrill now, and an even chance that it comes out.', group: 'Love life',
    roles: partnerRoles, playerAge: from(18), bond: 0,
    run: ({l, p}) => cheatOn(l, p) ? `${p.name} found out about your affair. Your bond is now ${p.bond}%.` : `You kept your affair secret from ${p.name}. For now.`},
  {id: 'make-love', emoji: '💞', name: 'Make love', description: 'A quiet, close night together.', group: 'Love life',
    roles: partnerRoles, playerAge: from(18), personAge: from(18), bond: 0,
    run: ({l, p}) => intimacy(l, p, 'partner')},
]
