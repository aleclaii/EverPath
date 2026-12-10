// What the player can do with anyone: everyday time together, the talk that depends on what is
// happening in their life (comfort, plans, loans, favors, secrets, gossip, squabbles), stepping back,
// and reconnecting once contact is lost.
import {fillPerson} from '../../sim/agenda.ts'
import {remember} from '../../sim/cast.ts'
import {physicalChance, squabble} from '../../sim/fights.ts'
import {owed} from '../../sim/loans.ts'
import {givenOf} from '../../sim/naming.ts'
import {formatMoney} from '../../sim/queries.ts'
import {clamp} from '../../sim/random.ts'
import {unlimited} from '../../sim/actions/action.ts'
import {
  adviceBond, adviceText, askAboutPlans, askFavor, closestOther, confide, gossip, introduce, introductionFor, loanAmount, trusted,
} from '../../sim/actions/people.ts'
import type {InteractionEntry} from './types.ts'

/** From this age up. */
export const from = (age: number) => [age, Infinity] as const

export const everyday: InteractionEntry[] = [
  {id: 'visit', emoji: '🕰️', name: 'Spend time together', description: 'Share a little of your day.', group: 'Relationships', bond: 9},
  {id: 'gift', emoji: '🎁', name: 'Give a gift', description: 'Choose something thoughtful.', group: 'Relationships', bond: 12, cost: 25},
  {id: 'argue', emoji: '🗯️', name: 'Argue', description: 'Get it off your chest. You’ll feel lighter; they’ll feel hurt.', group: 'Relationships',
    playerAge: from(5), bond: -12, effects: {stress: -6},
    run: ({p}) => `You told ${p.name} what was bothering you. You feel lighter; they feel hurt. Your bond is now ${p.bond}%.`},
  {id: 'apologize', emoji: '🙏', name: 'Apologize', description: 'Acknowledge a past disagreement.', group: 'Relationships', playerAge: from(5), bond: 6},
]

export const cutContact: InteractionEntry[] = [
  {id: 'distance', emoji: '🚫', name: 'Cut contact', description: 'Step back from this relationship.', group: 'Relationships',
    playerAge: from(13), bond: -10, limit: unlimited,
    run: ({p}) => {
      p.contact = false
      return `You chose to cut contact with ${p.name}.`
    }},
]

// Little ones can't hold most of these: talk from about 5, rumours and secrets from 10, favors and loans from 16.
export const lifeTalk: InteractionEntry[] = [
  {id: 'comfort', emoji: '🫂', name: 'Comfort them', description: (_, p) => fillPerson('{first} seems down. Sit with {them}.', p), group: 'Relationships',
    personAge: from(5), when: (_, p) => p.stats.happiness <= 40, bond: 9, limit: 1,
    run: ({p}) => {
      p.stats.happiness = clamp(p.stats.happiness + 8)
      return fillPerson('You sat with {first} through a rough patch. {They} looked a little lighter after.', p)
    }},
  {id: 'celebrate', emoji: '🎉', name: 'Celebrate with them', description: (_, p) => fillPerson('{first} has good news. Share it.', p), group: 'Relationships',
    personAge: from(5), when: (l, p) => p.news === l.birthYear + l.age, bond: 9, limit: 1,
    run: ({p}) => {
      p.stats.happiness = clamp(p.stats.happiness + 4)
      return fillPerson("You celebrated {first}'s good news together.", p)
    }},
  {id: 'plans', emoji: '🗺️', name: 'Ask about their plans', description: (_, p) => fillPerson('Find out what {first} wants out of life.', p),
    group: 'Relationships', personAge: from(5), when: (_, p) => p.age < 14 || (!!p.agenda && !p.confirmed), bond: 2, limit: 2,
    run: ({l, p}) => askAboutPlans(l, p)},
  {id: 'advice', emoji: '🧭', name: 'Give advice', description: 'Share what you have learned.', group: 'Relationships',
    personAge: from(5), bond: (_, p) => adviceBond(p), limit: 1, run: ({p}) => adviceText(p)},
  {id: 'lend', emoji: '🤝', name: 'Lend money', description: (l, p) => `Lend ${formatMoney(l, loanAmount(l))}. ${givenOf(p)} may pay it back, in time.`,
    group: 'Relationships', playerAge: from(18), personAge: from(18), when: (_, p) => !owed(p), bond: 4, cost: l => loanAmount(l), limit: 1,
    run: ({l, p, cost}) => {
      // bind() charges the cost, labelled with the action's name, as the loan.
      remember(p, `owes:${cost}`)
      return `You lent ${givenOf(p)} ${formatMoney(l, cost)}.`
    }},
  {id: 'favor', emoji: '🙏', name: 'Ask for a favor', description: (_, p) => fillPerson('{first} may help with money, a lead on work, or a hand.', p),
    group: 'Relationships', playerAge: from(14), personAge: from(16), bond: 0, limit: 1, run: ({l, p}) => askFavor(l, p)},
  {id: 'introduce', emoji: '🔗', name: 'Introduce them to someone',
    description: (l, p) => `Bring ${givenOf(p)} and ${givenOf(introductionFor(l, p)!)} together.`, group: 'Relationships',
    playerAge: from(5), personAge: from(5), when: (l, p) => !!introductionFor(l, p), bond: 3, limit: 1, run: ({l, p}) => introduce(l, p)},
  {id: 'invite', emoji: '🍽️', name: 'Invite them out', description: 'A meal or an outing together.', group: 'Relationships',
    bond: 8, cost: 40, effects: {happiness: 2, stress: -2},
    run: ({p}) => fillPerson('You took {first} out for the afternoon. You both left in a better mood.', p)},
  {id: 'confide', emoji: '🤫', name: 'Confide in them', description: (_, p) => fillPerson('Share something private with {first}.', p),
    group: 'Relationships', playerAge: from(8), personAge: from(10), bond: (_, p) => trusted(p) ? 7 : 0, limit: 1, run: ({l, p}) => confide(l, p)},
  {id: 'gossip', emoji: '🗣️', name: 'Gossip', group: 'Relationships',
    description: (l, p) => {
      const target = closestOther(l, p)
      return `Trade talk about ${target ? givenOf(target) : 'others'}. Not your proudest habit.`
    },
    playerAge: from(13), personAge: from(10), bond: 6, effects: {karma: -2}, limit: 1, run: ({l, p}) => gossip(l, p)},
  // Picking a fight is harsher on the bond than Argue and may turn physical (fights.ts). Two a year, whoever with.
  {id: 'squabble', emoji: '🥊', name: 'Squabble', group: 'Relationships',
    description: (l, p) => `Pick a fight with ${givenOf(p)}. ${physicalChance(l, p) ? 'It could come to blows.' : 'It will stay a war of words.'}`,
    playerAge: from(5), personAge: from(5), bond: -18, limit: 2, key: 'squabble', run: ({l, p}) => squabble(l, p).text},
]

export const lostTouch: InteractionEntry[] = [
  {id: 'reconnect', emoji: '📞', name: 'Reconnect', description: 'Try to restore contact.', group: 'Relationships', lostContact: true, bond: 8,
    run: ({p}) => {
      p.contact = true
      return `You opened a conversation with ${p.name}.`
    }},
]
