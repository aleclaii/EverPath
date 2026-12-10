import {remember} from '../cast.ts'
import {cheatOn, meetCandidate} from '../dating.ts'
import {applyEffects, transfer} from '../effects.ts'
import {asParent, kin, partnerOf, partnerRoles, newcomer} from '../people.ts'
import {formatMoney, isAdult} from '../queries.ts'
import {chance, clamp, roll} from '../random.ts'
import {findKit} from '../../data/workProjects.ts'
import {workOn} from '../work.ts'
import {shiftGrades, weakestSubject} from '../school.ts'
import type {Life, Person} from '../types.ts'
import {dreamInteractions, personInteractions} from './people.ts'
import {bind, inGroup, unlimited, type Action, type ActionSource, type ActionSpec} from './action.ts'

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

export interface Interaction {
  id: string
  name: string
  emoji?: string
  /** Heading it is listed under; defaults to Relationships. */
  group?: string
  description: string
  /** Bond change; positive changes get `warmth()` added. */
  bond: number
  cost?: number
  limit?: number
  /** What counts toward the limit; defaults to this interaction with this person. */
  key?: string
  /** Extra consequences; returns the journal text. Defaults to a bond summary. */
  run?: () => string
}

function interactionList(l: Life, p: Person): Interaction[] {
  if (!p.contact) return [{
    id: 'reconnect', emoji: '📞', name: 'Reconnect', description: 'Try to restore contact.', bond: 8,
    run: () => {
      p.contact = true
      return `You opened a conversation with ${p.name}.`
    },
  }]
  const list: Interaction[] = [
    {id: 'visit', emoji: '🕰️', name: 'Spend time together', description: 'Share a little of your day.', bond: 9},
    {id: 'gift', emoji: '🎁', name: 'Give a gift', description: 'Choose something thoughtful.', bond: 12, cost: 25},
  ]
  if (l.age >= 5) list.push(
    {id: 'argue', emoji: '🗯️', name: 'Argue', description: 'Get it off your chest. You’ll feel lighter; they’ll feel hurt.', bond: -12,
      run: () => {
        applyEffects(l, {stress: -6})
        return `You told ${p.name} what was bothering you. You feel lighter; they feel hurt. Your bond is now ${p.bond}%.`
      }},
    {id: 'apologize', emoji: '🙏', name: 'Apologize', description: 'Acknowledge a past disagreement.', bond: 6},
  )
  if (['Classmate', 'Clubmate'].includes(p.role)) list.push({
    id: 'befriend', emoji: '🍪', name: 'Make friends', description: 'Sit together, talk, trade snacks.', bond: 7,
    run: () => {
      if (p.bond < 65) return `You and ${p.name} are getting along. Your bond is now ${p.bond}%.`
      p.role = 'Friend'
      return `You and ${p.name} became friends.`
    },
  })
  if (Object.keys(l.subjects).length && ['Classmate', 'Clubmate', 'Friend'].includes(p.role) && Math.abs(p.age - l.age) <= 2) list.push({
    id: 'study-together', emoji: '📖', name: 'Study together', description: 'Two heads are better than one.', bond: 5,
    run: () => {
      shiftGrades(l, 2)
      return `You and ${p.name} studied together. Your grades ticked up to ${l.grade}%.`
    },
  })
  if (p.role === 'Teacher' && Object.keys(l.subjects).length) list.push({
    id: 'extra-help', emoji: '🙋', name: 'Ask for extra help', description: 'Stay after class with your weakest subject.', bond: 5,
    run: () => {
      const subject = weakestSubject(l)
      shiftGrades(l, 10, subject)
      return `${p.name} helped you after class. Your ${subject.toLowerCase()} grade is now ${l.subjects[subject]}%.`
    },
  })
  const job = l.job
  // Work interactions come first for people at the player's job.
  if (job && p.groups?.includes('work') && p.role === 'Colleague') list.unshift(
    {id: 'work-help', emoji: '🙌', name: 'Help with their work', description: 'Lend a hand when they are swamped.', bond: 10,
      run: () => {
        applyEffects(l, {stress: 3, karma: 1})
        return `You helped ${p.name} catch up. Your bond is now ${p.bond}%.`
      }},
    // Collaborating and taking credit are limited per year across the whole team, not per coworker.
    {id: 'work-collab', emoji: '🧩', name: 'Collaborate on the ' + findKit(job.track)!.noun, description: `Work on ${job.project.name} together.`, bond: 5, key: 'work-collab',
      run: () => {
        if (!job.project.helpers.includes(p.id)) job.project.helpers.push(p.id)
        return `You and ${p.name} worked on it together. ${workOn(l, 1)}`
      }},
    {id: 'work-coffee', emoji: '☕', name: 'Grab a coffee', description: 'Ten minutes away from the desk.', bond: 7, cost: 5},
    {id: 'work-credit', emoji: '😈', name: 'Take credit for their work', description: 'Good for you. Bad for them.', bond: -15, key: 'work-credit',
      run: () => {
        job.points += 8
        applyEffects(l, {karma: -3})
        remember(p, 'credit')
        return `You presented ${p.name}'s idea as your own and earned 8 points. They noticed.`
      }},
  )
  if (job && p.groups?.includes('work') && p.role === 'Boss') list.unshift(
    {id: 'boss-update', emoji: '📊', name: 'Give a progress update', description: 'Keep them in the loop.', bond: 6},
    {id: 'boss-pitch', emoji: '💡', name: 'Pitch an idea', description: 'A smart idea impresses; a weak one does not.', bond: 0,
      run: () => {
        if (chance(0.2 + l.stats.smarts / 150)) {
          p.bond = clamp(p.bond + 8)
          job.points += 5
          return `${p.name} loved your idea. You earned 5 points, and your bond is now ${p.bond}%.`
        }
        p.bond = clamp(p.bond - 4)
        return `${p.name} wasn't convinced. Your bond is now ${p.bond}%.`
      }},
  )
  if (['Sibling', 'Half-sibling', 'Stepsibling'].includes(p.role) && l.age >= 3) list.push(
    {id: 'play-sibling', emoji: '🧸', name: 'Play together', description: 'Build a fort, invent a game.', bond: 8},
    {
      id: 'prank', emoji: '😜', name: 'Prank them', description: 'Harmless. Probably.', bond: -4,
      run: () => {
        applyEffects(l, {happiness: 4})
        return `You hid a rubber spider in ${p.name}'s cereal. The scream was worth it.`
      },
    },
  )
  if (['Mother', 'Father', 'Grandparent', 'Stepparent'].includes(p.role) && l.age >= 5) list.push({
    id: 'ask', emoji: '💸', name: 'Ask for money', description: 'A close relative may help.', bond: -3,
    run: () => {
      const gift = p.bond > 45 ? roll(10, 60) : 0
      if (!gift) return `${p.name} declined this time.`
      transfer(l, gift, 'Family gift')
      return `${p.name} gave you ${formatMoney(l, gift)}.`
    },
  })
  if (isAdult(l) && p.role === 'Partner') list.push({
    id: 'marry', emoji: '💍', name: 'Propose marriage', description: 'Ask to build a life together.', bond: 3, cost: 100,
    run: () => {
      if (p.bond < 67) return `${p.name} wants more time.`
      p.role = 'Spouse'
      p.marriedAt = l.age
      return `You and ${p.name} got married.`
    },
  })
  if (partnerRoles.includes(p.role)) {
    list.push({
      id: 'split', emoji: '💔', name: p.role === 'Spouse' ? 'Divorce' : 'End the relationship', description: 'Go your separate ways.', bond: -23, limit: unlimited,
      run: () => {
        p.role = 'Former partner'
        return `You and ${p.name} ended your relationship.`
      },
    })
    if (isAdult(l)) list.push({
      id: 'affair', emoji: '🤫', name: 'Have an affair', description: 'A thrill now, and an even chance that it comes out.', bond: 0,
      run: () => cheatOn(l, p) ? `${p.name} found out about your affair. Your bond is now ${p.bond}%.` : `You kept your affair secret from ${p.name}. For now.`,
    })
  }
  if (l.age >= 13) list.push({
    id: 'distance', emoji: '🚫', name: 'Cut contact', description: 'Step back from this relationship.', bond: -10, limit: unlimited,
    run: () => {
      p.contact = false
      return `You chose to cut contact with ${p.name}.`
    },
  })
  return [...list, ...personInteractions(l, p), ...dreamInteractions(l, p)]
}

/**
 * Extra bond from a kind gesture: 2 for a shared personality, 1 for a good reputation
 * (karma 75 or more), and 2 less for a bad one (25 or less).
 */
export function warmth(l: Life, p: Person) {
  return (p.trait === l.trait ? 2 : 0) + (l.stats.karma >= 75 ? 1 : l.stats.karma <= 25 ? -2 : 0)
}

/** Things the player can do with one person. */
export function interactions(l: Life, p: Person): Action[] {
  if (!p.alive || l.sentence) return []
  return interactionList(l, p).map(i => bind(l, {
    id: i.id, name: i.name, description: i.description, icon: 'people', emoji: i.emoji, group: i.group ?? 'Relationships', cost: i.cost,
    limit: i.limit, key: i.key ?? p.id + ':' + i.id,
    run: () => {
      p.bond = clamp(p.bond + i.bond + (i.bond > 0 ? warmth(l, p) : 0))
      applyEffects(l, {happiness: i.bond >= 0 ? 2 : -3})
      return i.run ? i.run() : `${i.name} with ${p.name}. Your bond is now ${p.bond}%.`
    },
  }))
}
