import {applyEffects, transfer} from '../effects.ts'
import {isAdult} from '../queries.ts'
import {chance, roll} from '../random.ts'
import {inGroup, unlimited, type ActionSource} from './action.ts'
import {leaveJob} from '../work.ts'

const legal = inGroup('Legal')

/** The only action available while serving a sentence. */
export const custodyActions: ActionSource = l => [legal({
  id: 'rehab', emoji: '📘', name: 'Join a rehabilitation class', description: 'Work toward an earlier release.', icon: 'book', limit: 1,
  run: () => {
    l.sentence = Math.max(0, l.sentence - 1)
    applyEffects(l, {discipline: 5, karma: 5})
    return l.sentence ? 'You finished a class and earned a shorter sentence.' : 'Your sentence ended after rehabilitation.'
  },
})]

const hearingOptions = [
  {id: 'legal-aid', emoji: '🧑‍⚖️', name: 'Request legal aid', cost: 0, maxYears: 2},
  {id: 'counsel', emoji: '💼', name: 'Hire counsel', cost: 500, maxYears: 1},
  {id: 'restitution', emoji: '🤝', name: 'Offer restitution', cost: 1200, maxYears: 0},
]

/** Ways to resolve a pending court hearing. They don't use a free moment. */
export const hearingActions: ActionSource = l => !l.trial ? [] : hearingOptions.map(option => legal({
  id: option.id, emoji: option.emoji, name: option.name, icon: 'scale', cost: option.cost, limit: unlimited,
  description: 'Resolve the hearing. ' + (option.maxYears
    ? `The court may impose up to ${option.maxYears} years in custody.`
    : 'Accept a fine and a record.'),
  run: () => {
    l.trial = false
    l.record++
    l.sentence = roll(0, option.maxYears)
    if (l.sentence) {
      leaveJob(l)
      Object.assign(l, {enrolled: '', yearsLeft: 0})
    }
    return l.sentence ? `The court imposed a ${l.sentence}-year sentence.` : 'The court accepted the resolution. You are free to go.'
  },
}))

export const offerActions: ActionSource = l => !isAdult(l) || l.trial ? [] : [legal({
  id: 'parcel', emoji: '📦', name: 'Accept a dubious offer', description: 'A fictional courier job carries a risk of a court summons.', icon: 'scale', limit: 1,
  run: () => {
    transfer(l, 350, 'Courier fee')
    applyEffects(l, {karma: -7, stress: 6})
    l.trial = chance(0.55)
    return l.trial
      ? 'You received the fee, followed by a summons. Choose representation in Activities.'
      : 'The parcel job paid, but left you uneasy.'
  },
})]
