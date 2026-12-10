import {meetCandidate} from '../dating.ts'
import {applyEffects} from '../effects.ts'
import {catalogActions} from '../interact.ts'
import {asParent, kin, partnerOf, newcomer} from '../people.ts'
import {isAdult} from '../queries.ts'
import {roll} from '../random.ts'
import type {Life, Person} from '../types.ts'
import {inGroup, type Action, type ActionSource, type ActionSpec} from './action.ts'

const meetPeople = inGroup('Meet people', 'Relationships')

export const relationshipActions: ActionSource = l => {
  const out: ActionSpec[] = []
  const partner = partnerOf(l)
  if (l.age >= 3) out.push(meetPeople({
    id: 'meet', emoji: '👋', name: 'Meet a new friend', description: 'Get to know someone nearby.', icon: 'people',
    run: () => {
      const friend = newcomer(l, 'Friend', Math.max(3, l.age + roll(-2, 2)))
      friend.bond = l.trait === friend.trait ? 75 : 55
      l.family.push(friend)
      return `You met ${friend.name} and started a friendship.`
    },
  }))
  // A date or a hookup shows the person first (sim/dating.ts); the player answers in a popup.
  if (l.age >= 16 && !partner) out.push(meetPeople({
    id: 'date', emoji: '🌹', name: 'Go on a date', description: 'Meet someone and see how you get along.', icon: 'heart',
    run: () => `You went on a date with ${meetCandidate(l, 'date').name}.`,
  }))
  if (isAdult(l)) out.push(meetPeople({
    id: 'hookup', emoji: '🔥', name: 'Find a hookup', description: 'A night with someone new. All you’ll know is their looks.', icon: 'heart',
    run: () => `${meetCandidate(l, 'hookup').name} caught your eye on a night out.`,
  }))
  if (isAdult(l)) out.push(meetPeople({
    id: 'adopt', emoji: '👶', name: 'Adopt a child', description: 'Welcome a child into your family.', icon: 'sprout', cost: 1200, limit: 1,
    run: () => {
      const child = kin(l, 'Child', roll(0, 4), [asParent(l)])
      l.family.push(child)
      return `You welcomed ${child.name} into your family.`
    },
  }))
  if (isAdult(l) && partner) out.push(meetPeople({
    id: 'baby', emoji: '🍼', name: 'Plan for a child', description: `Grow your family with ${partner.name}.`, icon: 'sprout', cost: 200, limit: 1,
    run: () => {
      const baby = kin(l, 'Child', 0, [asParent(l), partner])
      l.family.push(baby)
      applyEffects(l, {happiness: 9, stress: 5})
      return `You and ${partner.name} welcomed ${baby.name} into the family.`
    },
  }))
  return out
}

export {warmth} from '../interact.ts'

/** Things the player can do with one person (the catalog in src/data/interactions/). */
export function interactions(l: Life, p: Person): Action[] {
  return catalogActions(l, p)
}
