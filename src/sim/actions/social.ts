import {milestones} from '../../data/milestones.ts'
import {findSpecies, petNames, species} from '../../data/pets.ts'
import {skillNames, type Life, type Pet} from '../types.ts'
import {meetCandidate} from '../dating.ts'
import {applyEffects, train, transfer} from '../effects.ts'
import {reachFirst} from '../growingUp.ts'
import {givenOf} from '../naming.ts'
import {inGroup as groupMembers, parents, partnerOf, newcomer} from '../people.ts'
import {formatMoney, hasLicense, isAdult} from '../queries.ts'
import {chance, clamp, pick, roll, uid} from '../random.ts'
import {bind, inGroup, unlimited, type Action, type ActionSource, type ActionSpec} from './action.ts'

const social = inGroup('Social life', 'Relationships')
const home = inGroup('Home life', 'Family')
const pets = inGroup('Pets', 'Family')
const growing = inGroup('Growing up', 'Milestone')

const averageParentBond = (l: Life) => {
  const list = parents(l)
  return list.length ? list.reduce((sum, p) => sum + p.bond, 0) / list.length : 50
}
const friends = (l: Life) => l.family.filter(p => p.alive && p.contact && p.role === 'Friend')

/** Friends, parties, camp and teenage nights out. */
export const socialActions: ActionSource = l => {
  const out: ActionSpec[] = []
  if (l.age >= 6) out.push(social({
    id: 'hangout', emoji: '🛹', name: 'Hang out with friends', description: 'Spend an afternoon together.', icon: 'people',
    locked: friends(l).length ? '' : 'Make a friend first.',
    run: () => {
      for (const f of friends(l)) f.bond = clamp(f.bond + 4)
      applyEffects(l, {happiness: 5, stress: -3, popularity: 2})
      return `You spent the afternoon with ${friends(l).slice(0, 3).map(givenOf).join(', ')}.`
    },
  }))
  if (l.age >= 3 && l.age < 18) out.push(social({
    id: 'party', emoji: '🎈', name: 'Throw a birthday party', description: 'Invite your class and your friends.', icon: 'star', limit: 1,
    run: () => {
      const guests = [...friends(l), ...groupMembers(l, 'class').filter(p => p.role === 'Classmate')]
      for (const g of guests) g.bond = clamp(g.bond + 4)
      applyEffects(l, {happiness: 6, popularity: 4})
      return `${guests.length || 'A few'} guests came to your birthday party. There was cake on the ceiling by the end.`
    },
  }))
  if (l.age >= 7 && l.age <= 16) out.push(social({
    id: 'camp', emoji: '🏕️', name: 'Go to summer camp', description: 'A week of cabins, canoes and campfire songs.', icon: 'tree', cost: 150, limit: 1,
    run: () => {
      const friend = newcomer(l, 'Friend', l.age)
      friend.bond = roll(60, 75)
      l.family.push(friend)
      const skill = pick(skillNames)
      train(l, skill, 6)
      applyEffects(l, {happiness: 6, health: 2, stress: -4})
      return `You came home from camp with a new friend, ${friend.name}, and a little more ${skill}.`
    },
  }))
  if (l.age >= 13 && l.age < 18) out.push(social({
    id: 'dance', emoji: '🪩', name: 'Go to the school dance', description: 'Music, nerves and a crowded gym.', icon: 'music', limit: 1,
    run: () => {
      applyEffects(l, {happiness: 4, popularity: 3})
      // Someone to dance with waits for an answer, like a date (sim/dating.ts).
      if (l.age >= 14 && !partnerOf(l) && chance(0.25 + l.stats.looks / 400)) return `You danced with ${meetCandidate(l, 'date').name} all night.`
      return 'You danced with your friends until the lights came on.'
    },
  }))
  if (l.age >= 14 && l.age < 18) out.push(social({
    id: 'sneak', emoji: '🌙', name: 'Sneak out at night', description: 'Meet friends after curfew. Your parents might notice.', icon: 'door',
    run: () => {
      if (chance(0.4)) {
        for (const p of parents(l)) p.bond = clamp(p.bond - 8)
        applyEffects(l, {happiness: -3, stress: 6})
        return 'Your parents were waiting in the kitchen when you got home. You are grounded for a month.'
      }
      applyEffects(l, {happiness: 6, popularity: 3, karma: -2})
      return 'You made it home before sunrise without anyone noticing.'
    },
  }))
  return out
}

/** Chores, pocket money and learning to drive. */
export const homeActions: ActionSource = l => {
  const out: ActionSpec[] = []
  if (l.age >= 5 && l.age < 18) out.push(home({
    id: 'chores', emoji: '🧹', name: 'Do chores', description: 'Earn a little extra pocket money.', icon: 'coins',
    run: () => {
      const pay = roll(5, 15)
      transfer(l, pay, 'Chores')
      for (const p of parents(l)) p.bond = clamp(p.bond + 3)
      applyEffects(l, {discipline: 2})
      return `You washed the dishes and folded the laundry for ${formatMoney(l, pay)}.`
    },
  }))
  if (l.age >= 8 && l.age < 18) out.push(home({
    id: 'allowance', emoji: '🪙', name: 'Ask for a bigger allowance', description: `You get ${formatMoney(l, l.allowance)} a year.`, icon: 'wallet', limit: 1,
    run: () => {
      if (averageParentBond(l) < 60 || chance(0.3)) return 'Your parents said they would think about it, which means no.'
      l.allowance = Math.round(l.allowance * 1.25)
      return `Your parents agreed. Your allowance is now ${formatMoney(l, l.allowance)} a year.`
    },
  }))
  if (l.age >= 15 && !hasLicense(l, 'car')) out.push(home({
    id: 'lessons', emoji: '🚗', name: 'Take driving lessons', description: `${l.drivingLessons} lessons so far.`, icon: 'travel', cost: 60, limit: unlimited,
    run: () => {
      l.drivingLessons++
      applyEffects(l, {discipline: 1})
      return `You completed driving lesson ${l.drivingLessons}. Parallel parking remains a mystery.`
    },
  }))
  if (l.age >= 16 && !hasLicense(l, 'car')) out.push(home({
    id: 'driving-test', emoji: '🪪', name: 'Take the driving test', description: 'More lessons improve your chances.', icon: 'travel', cost: 25, limit: unlimited,
    locked: l.drivingLessons < 2 ? 'Take at least two driving lessons first.' : '',
    run: () => {
      if (!chance(0.35 + l.drivingLessons * 0.08 + l.stats.discipline / 400)) {
        applyEffects(l, {stress: 4})
        return 'You rolled through a stop sign and failed the test. You can try again.'
      }
      l.licenses.push('car')
      applyEffects(l, {happiness: 8, popularity: 4})
      return 'You passed your driving test and got your license.'
    },
  }))
  if (hasLicense(l, 'car') && l.age < 25) out.push(home({
    id: 'borrow-car', emoji: '🚙', name: 'Borrow the family car', description: 'Take your friends for a drive.', icon: 'travel',
    run: () => {
      applyEffects(l, {happiness: 5, popularity: 2, stress: -2})
      return 'You drove your friends to the lake with the windows down.'
    },
  }))
  return out
}

/** Bike riding and swimming, learned by practising. */
export const milestoneActions: ActionSource = l => milestones
  .filter(m => m.practice && !l.firsts.includes(m.id) && l.age >= m.practice.minAge && l.age <= m.practice.maxAge)
  .map(m => growing({
    id: 'learn-' + m.id, name: m.practice!.name, description: m.practice!.description, icon: m.practice!.icon, emoji: m.practice!.emoji,
    run: () => {
      train(l, m.practice!.skill, 2)
      if (!chance(m.practice!.chance + (l.skills[m.practice!.skill] ?? 0) / 200)) {
        applyEffects(l, {stress: 1})
        return 'Not quite yet. A few more tries and you will get it.'
      }
      reachFirst(l, m.id)
      applyEffects(l, {happiness: 6})
      return 'You did it!'
    },
  }))

/** Asking for a pet as a child, or adopting one as an adult. */
export const petActions: ActionSource = l => {
  const living = l.pets.filter(p => p.alive)
  const full = living.length >= 3 ? 'Three pets is plenty for now.' : ''
  if (l.age >= 5 && l.age < 18) return [pets({
    id: 'ask-pet', emoji: '🐶', name: 'Ask for a pet', description: 'Promise to feed it every day.', icon: 'heart', limit: 1, locked: full,
    run: () => {
      if (averageParentBond(l) < 55 || chance(0.35)) return 'Your parents said maybe when you are older.'
      const pet = adopt(l, pick(species.filter(s => s.price <= 300)).name)
      return `Your parents said yes! You named your new ${pet.species.toLowerCase()} ${pet.name}.`
    },
  })]
  if (isAdult(l)) return [pets({
    id: 'adopt-pet', emoji: '🐾', name: 'Adopt a pet', description: 'Visit the animal shelter.', icon: 'heart', cost: 150, locked: full, limit: unlimited,
    run: () => {
      const pet = adopt(l, pick(species).name)
      return `You adopted a ${pet.species.toLowerCase()} from the shelter and named them ${pet.name}.`
    },
  })]
  return []
}

function adopt(l: Life, speciesName: string): Pet {
  const pet = {id: uid(), name: pick(petNames), species: speciesName, age: roll(0, 2), bond: 70, alive: true}
  l.pets.push(pet)
  return pet
}

/** Things to do with a pet. */
export function petInteractions(l: Life, pet: Pet): Action[] {
  if (!pet.alive || l.sentence) return []
  const kind = findSpecies(pet.species)
  const emoji: Record<string, string> = {play: '🎾', walk: '🦮', treat: '🦴'}
  const action = (id: string, name: string, description: string, bond: number, effects: Parameters<typeof applyEffects>[1], cost = 0): Action =>
    bind(l, {
      id, name, description, icon: 'heart', emoji: emoji[id], group: 'Pets', category: 'Family', cost, key: pet.id + ':' + id,
      run: () => {
        pet.bond = clamp(pet.bond + bond)
        applyEffects(l, effects)
        return `${name} with ${pet.name}. Your bond is now ${pet.bond}%.`
      },
    })
  const list = [action('play', 'Play', 'Fetch, chase or a gentle scratch.', 10, {happiness: 3, stress: -2})]
  if (kind.walks) list.push(action('walk', 'Go for a walk', 'A loop around the block.', 8, {health: 3, happiness: 2}))
  list.push(action('treat', 'Give a treat', 'Their favorite snack.', 6, {happiness: 1}, 5))
  list.push(bind(l, {
    id: 'rehome', emoji: '🏡', name: 'Find a new home', description: `Give ${pet.name} to a family with more time.`, icon: 'door', group: 'Pets', category: 'Family', limit: unlimited,
    run: () => {
      l.pets = l.pets.filter(p => p.id !== pet.id)
      applyEffects(l, {happiness: -4})
      return `${pet.name} went to live with a family down the road.`
    },
  }))
  return list
}

