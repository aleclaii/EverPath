// What the player can do with anyone: everyday time together, the talk that depends on what is
// happening in their life (comfort, plans, loans, favors, secrets, gossip, squabbles), stepping back,
// and reconnecting once contact is lost.
import {fillPerson} from '../../sim/agenda.ts'
import {forget, remember} from '../../sim/cast.ts'
import {physicalChance, squabble} from '../../sim/fights.ts'
import {owed} from '../../sim/loans.ts'
import {givenOf} from '../../sim/naming.ts'
import {partnerRoles} from '../../sim/people.ts'
import {formatMoney} from '../../sim/queries.ts'
import {clamp} from '../../sim/random.ts'
import {unlimited} from '../../sim/actions/action.ts'
import {
  askAboutPlans, askFavor, closestOther, confide, gossip, introduce, introductionFor, loanAmount, parentFigure, proudDream,
} from '../../sim/actions/people.ts'
import {tierBond} from '../gifts.ts'
import type {InteractionEntry} from './types.ts'

/** From this age up. */
export const from = (age: number) => [age, Infinity] as const

export const everyday: InteractionEntry[] = [
  {id: 'visit', emoji: '🕰️', name: (_, p) => partnerRoles.includes(p.role) ? 'Spend the evening together' : 'Spend time together',
    description: (_, p) => partnerRoles.includes(p.role) ? 'Just the two of you, and nowhere to be.' : 'Share a little of your day.', group: 'Relationships', tone: 'warm', bond: 9,
    texts: {
      low: 'You and {first} were out of step today. The time together felt a little forced.',
      middle: 'You spent a quiet while with {first}. Nothing special, but it was good to be near each other.',
      high: 'You and {first} lost track of the hours. It was the kind of day you both will remember.',
    }},
  // The row opens the gift picker (src/sim/gifts.ts builds one action per gift from this entry, with its tier's bond).
  // Its own run gives the free gift, worth the free tier's bond.
  {id: 'gift', emoji: '🎁', name: 'Give a gift', description: 'Choose something thoughtful.', group: 'Relationships', tone: 'warm', bond: tierBond.free,
    score: {traits: {Generous: 8}}, opens: 'gift',
    texts: {
      low: 'You gave {first} a small gift. {They} thanked you, but it did not seem to be quite right.',
      middle: 'You gave {first} a small gift. {first} was glad you thought of {them}.',
      high: 'You gave {first} a small gift, and {their} face lit up. It was exactly right.',
    }},
  {id: 'compliment', emoji: '😊', name: 'Compliment', description: 'Say something kind and true.', group: 'Relationships', playerAge: from(4),
    personAge: from(3), tone: 'warm', bond: 6, score: {smarts: 5, traits: {Outgoing: 8, Introverted: -4}},
    texts: {
      low: 'You paid {first} a compliment, but it came out awkward. {first} gave a small, polite smile.',
      middle: 'You told {first} something kind, and {they} brightened a little.',
      high: 'You told {first} just what {they} needed to hear. {first} beamed for the rest of the day.',
    }},
  {id: 'argue', emoji: '🗯️', name: 'Argue', description: 'Get it off your chest. You’ll feel lighter; they’ll feel hurt.', group: 'Conflict',
    playerAge: from(5), tone: 'hostile', bond: -12, effects: {stress: -6},
    texts: {
      low: 'You grumbled at {first}, and it fizzled. You feel a little lighter; {first} barely reacted.',
      middle: 'You told {first} what was bothering you. You feel lighter, and {first} is hurt.',
      high: 'You let {first} have it. You feel a lot lighter, and {first} will not forget it soon.',
    }},
  {id: 'brush-off', emoji: '🙄', name: 'Brush them off', description: (_, p) => fillPerson('Wave {first} away. It stings, a little.', p), group: 'Conflict',
    playerAge: from(8), personAge: from(5), tone: 'hostile', bond: -5, effects: {stress: -2},
    texts: {
      low: 'You waved {first} off and {they} hardly noticed. You feel a touch lighter.',
      middle: 'You brushed {first} off. You feel a little lighter, and {first} is a little hurt.',
      high: 'You brushed {first} off, hard. You feel lighter, and {first} walked away stung.',
    }},
  {id: 'insult', emoji: '🤬', name: 'Insult', description: 'Say something cruel. You’ll feel lighter; they won’t.', group: 'Conflict',
    playerAge: from(8), personAge: from(5), tone: 'hostile', bond: -14, effects: {stress: -8}, score: {traits: {Compassionate: 10, Patient: -10}},
    texts: {
      low: 'You threw an insult at {first}, and it bounced off. You feel a little lighter.',
      middle: 'You insulted {first}. You feel lighter, and {first} will remember it.',
      high: 'You said something cruel to {first}. You feel much lighter, and {first} was badly hurt.',
    }},
  {id: 'apologize', emoji: '🙏', name: 'Apologize', description: 'Acknowledge a past disagreement.', group: 'Relationships', playerAge: from(5),
    tone: 'warm', bond: 6, score: {traits: {Compassionate: 8}},
    texts: {
      low: 'You said sorry, but it came out stiff. {first} nodded and said little.',
      middle: 'You said sorry and meant it. {first} listened, and the air between you cleared a little.',
      high: 'You said sorry, and {first} forgave you at once. Whatever stood between you is behind you now.',
    },
    run: ({p, band}) => {
      if (band === 'high') forget(p, 'fought')
    }},
]

export const cutContact: InteractionEntry[] = [
  {id: 'distance', emoji: '🚫', name: 'Cut contact', description: 'Step back from this relationship.', group: 'Conflict',
    playerAge: from(13), bond: -10, limit: unlimited,
    run: ({p}) => {
      p.contact = false
      return `You chose to cut contact with ${p.name}.`
    }},
]

// Little ones can't hold most of these: talk from about 5, rumours and secrets from 10, favors and loans from 16.
export const lifeTalk: InteractionEntry[] = [
  {id: 'comfort', emoji: '🫂', name: 'Comfort them', description: (_, p) => fillPerson('{first} seems down. Sit with {them}.', p), group: 'Relationships',
    personAge: from(5), when: (_, p) => p.stats.happiness <= 40, tone: 'warm', bond: 9, score: {traits: {Compassionate: 6}}, limit: 1,
    texts: {
      low: 'You sat with {first}, but the right words would not come. {They} thanked you for trying.',
      middle: 'You sat with {first} through a rough patch. {They} looked a little lighter after.',
      high: 'You sat with {first} and said just what was needed. {They} left the talk visibly lighter.',
    },
    run: ({p, strength}) => {
      p.stats.happiness = clamp(p.stats.happiness + Math.max(0, Math.round(8 * strength)))
    }},
  {id: 'celebrate', emoji: '🎉', name: 'Celebrate with them', description: (_, p) => fillPerson('{first} has good news. Share it.', p), group: 'Relationships',
    personAge: from(5), when: (l, p) => p.news === l.birthYear + l.age, tone: 'warm', bond: 9, limit: 1,
    texts: {
      low: 'You congratulated {first}, but your mind was elsewhere. It was a short celebration.',
      middle: "You celebrated {first}'s good news together.",
      high: "You threw yourself into celebrating {first}'s good news. It was a proper party for two.",
    },
    run: ({p, strength}) => {
      p.stats.happiness = clamp(p.stats.happiness + Math.max(0, Math.round(4 * strength)))
    }},
  {id: 'plans', emoji: '🗺️', name: 'Ask about their plans', description: (_, p) => fillPerson('Find out what {first} wants out of life.', p),
    group: 'Relationships', personAge: from(5), when: (_, p) => p.age < 14 || (!!p.agenda && !p.confirmed), tone: 'warm', bond: 2, limit: 2,
    run: ({l, p, band}) => askAboutPlans(l, p, band!)},
  {id: 'advice', emoji: '🧭', name: 'Give advice', description: 'Share what you have learned.', group: 'Relationships',
    personAge: from(5), tone: 'warm', bond: 5, limit: 1,
    score: {traits: {Patient: 12, Ambitious: 6}, extra: (_, p) => parentFigure(p) && proudDream(p) ? -30 : 0},
    texts: {
      low: '{first} bristled. Your advice sounded like pressure.',
      middle: '{first} nodded politely and took some of it in.',
      high: '{first} listened carefully and thanked you for it.',
    }},
  {id: 'lend', emoji: '🤝', name: 'Lend money', description: (l, p) => `Lend ${formatMoney(l, loanAmount(l))}. ${givenOf(p)} may pay it back, in time.`,
    group: 'Relationships', playerAge: from(18), personAge: from(18), when: (_, p) => !owed(p), bond: 4, cost: l => loanAmount(l), limit: 1,
    run: ({l, p, cost}) => {
      // bind() charges the cost, labelled with the action's name, as the loan.
      remember(p, `owes:${cost}`)
      return `You lent ${givenOf(p)} ${formatMoney(l, cost)}.`
    }},
  {id: 'favor', emoji: '🙏', name: 'Ask for a favor', description: (_, p) => fillPerson('{first} may help with money, a lead on work, or a hand.', p),
    group: 'Relationships', playerAge: from(14), personAge: from(16), tone: 'warm', bond: 0, limit: 1, run: ({l, p, band}) => askFavor(l, p, band!)},
  {id: 'introduce', emoji: '🔗', name: 'Introduce them to someone',
    description: (l, p) => `Bring ${givenOf(p)} and ${givenOf(introductionFor(l, p)!)} together.`, group: 'Relationships',
    playerAge: from(5), personAge: from(5), when: (l, p) => !!introductionFor(l, p), bond: 3, limit: 1, run: ({l, p}) => introduce(l, p)},
  {id: 'invite', emoji: '🍽️', name: (_, p) => parentFigure(p) ? 'Take them out' : 'Invite them out', description: 'A meal or an outing together.', group: 'Relationships',
    tone: 'warm', bond: 8, cost: 40, effects: {happiness: 2, stress: -2},
    texts: {
      low: 'You took {first} out, but the afternoon dragged. You both were glad to head home.',
      middle: 'You took {first} out for the afternoon. You both left in a better mood.',
      high: 'You took {first} out and it was perfect: good food, easy talk and no one watching the clock.',
    }},
  {id: 'confide', emoji: '🤫', name: 'Confide in them', description: (_, p) => fillPerson('Share something private with {first}.', p),
    group: 'Relationships', playerAge: from(8), personAge: from(10), tone: 'warm', bond: 7, limit: 1, run: ({l, p, band}) => confide(l, p, band!)},
  {id: 'gossip', emoji: '🗣️', name: 'Gossip', group: 'Relationships',
    description: (l, p) => {
      const target = closestOther(l, p)
      return `Trade talk about ${target ? givenOf(target) : 'others'}. Not your proudest habit.`
    },
    playerAge: from(13), personAge: from(10), tone: 'warm', bond: 6, effects: {karma: -2}, limit: 1, run: ({l, p, band}) => gossip(l, p, band!)},
  // Picking a fight is harsher on the bond than Argue and may turn physical (fights.ts). Two a year, whoever with.
  {id: 'squabble', emoji: '🥊', name: 'Squabble', group: 'Conflict',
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
