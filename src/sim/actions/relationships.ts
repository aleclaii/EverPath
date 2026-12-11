import {adoptionFee, meetCandidate, meetFriend, offerAdoption} from '../dating.ts'
import {catalogActions} from '../interact.ts'
import {partnerOf} from '../people.ts'
import {formatMoney, isAdult} from '../queries.ts'
import type {Life, Person} from '../types.ts'
import {inGroup, type Action, type ActionSource, type ActionSpec} from './action.ts'

const meetPeople = inGroup('Meet people', 'Relationships')

export const relationshipActions: ActionSource = l => {
  const out: ActionSpec[] = []
  const partner = partnerOf(l)
  if (l.age >= 3) out.push(meetPeople({
    id: 'meet', emoji: '👋', name: 'Meet a new friend', description: 'Get to know someone nearby.', icon: 'people',
    run: () => `You got talking with ${meetFriend(l).name}.`,
  }))
  // Everyone the player meets here is shown first (sim/dating.ts); the player answers in a popup.
  if (l.age >= 16 && !partner) out.push(meetPeople({
    id: 'date', emoji: '🌹', name: 'Go on a date', description: 'Meet someone and see how you get along.', icon: 'heart',
    run: () => `You went on a date with ${meetCandidate(l, 'date').name}.`,
  }))
  if (isAdult(l)) out.push(meetPeople({
    id: 'hookup', emoji: '🔥', name: 'Find a hookup', description: 'A night with someone new. You’ll see their age and looks, nothing more.', icon: 'heart',
    run: () => `${meetCandidate(l, 'hookup').name} caught your eye on a night out.`,
  }))
  if (isAdult(l)) out.push(meetPeople({
    id: 'adopt', emoji: '👶', name: 'Adopt a child', icon: 'sprout', limit: 1,
    description: `Meet children waiting for a family. Adopting one costs ${formatMoney(l, adoptionFee)}.`,
    locked: l.money < adoptionFee ? `You need ${formatMoney(l, adoptionFee)} to adopt.` : undefined,
    run: () => `You met ${offerAdoption(l).length} children waiting for a family.`,
  }))
  return out
}

export {warmth} from '../interact.ts'

/** Things the player can do with one person (the catalog in src/data/interactions/). */
export function interactions(l: Life, p: Person): Action[] {
  return catalogActions(l, p)
}
