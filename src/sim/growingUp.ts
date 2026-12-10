import {countries} from '../data/countries.ts'
import {findPartTimeJob, workWeeksPerYear} from '../data/jobs.ts'
import {firstWords, milestones} from '../data/milestones.ts'
import {findSpecies} from '../data/pets.ts'
import {applyEffects, log} from './effects.ts'
import {kin, newcomer, person, takenNames} from './people.ts'
import {chance, clamp, pick, roll} from './random.ts'
import {schoolStage, startClass, startSubjects} from './school.ts'
import type {Life} from './types.ts'

export const allowanceByWealth: Record<string, number> = {Modest: 35, Comfortable: 80, Affluent: 180}

// ── Childhood firsts ────────────────────────────────────────────────────

export function reachFirst(l: Life, id: string) {
  const milestone = milestones.find(m => m.id === id)
  if (!milestone || l.firsts.includes(id)) return
  l.firsts.push(id)
  log(l, 'Milestone', milestone.title, milestone.text.replace('{word}', pick(firstWords)))
}

/** Firsts that happen on their own at a set age. */
export function firstsYear(l: Life) {
  for (const m of milestones) if (m.age !== undefined && l.age >= m.age && !l.firsts.includes(m.id)) reachFirst(l, m.id)
}

// ── Household: parents separating, stepfamily, new siblings ─────────────

export function householdYear(l: Life) {
  if (l.age >= 18) return
  const mother = l.family.find(p => p.alive && p.role === 'Mother')
  const father = l.family.find(p => p.alive && p.role === 'Father')
  const stepparent = l.family.find(p => p.alive && p.role === 'Stepparent')
  // The parent the stepparent married, while they are both alive.
  const remarried = stepparent?.love.status === 'married' ? l.family.find(p => p.alive && p.name === stepparent.love.partner) : undefined
  const newBaby = (role: 'Sibling' | 'Half-sibling', title: string) => {
    const parents = (role === 'Sibling' ? [father, mother] : [stepparent, remarried]).filter(p => !!p)
    const baby = kin(l, role, 0, parents)
    l.family.push(baby)
    for (const parent of parents) parent.children.push(baby.name)
    log(l, 'Family', title, `${baby.name} was born. You are a big ${role === 'Sibling' ? 'sibling' : 'half-sibling'} now.`)
    applyEffects(l, {happiness: 3, stress: 2})
  }

  if (l.parentsTogether && mother && father) {
    if (chance(0.015)) {
      l.parentsTogether = false
      mother.love = {status: 'divorced'}
      father.love = {status: 'divorced'}
      log(l, 'Family', 'Two homes', `${mother.name} and ${father.name} decided to separate. You now split your time between two homes.`)
      applyEffects(l, {happiness: -8, stress: 10})
    } else if (mother.age < 42 && chance(0.04)) {
      newBaby('Sibling', 'A new baby')
    }
  } else if (!l.parentsTogether && !stepparent && (mother || father) && chance(0.12)) {
    const parent = (mother ?? father)!
    const partner = newcomer(l, 'Stepparent', parent.age + roll(-4, 4))
    l.family.push(partner)
    parent.love = {status: 'married', partner: partner.name}
    partner.love = {status: 'married', partner: parent.name}
    partner.children = []
    log(l, 'Family', 'A blended family', `${parent.name} married ${partner.name}, who became your stepparent.`)
    for (let i = roll(0, 2); i > 0; i--) {
      const stepsibling = person('Stepsibling', Math.max(0, l.age + roll(-5, 5)), partner.naming!, {parents: [partner], taken: takenNames(l)})
      l.family.push(stepsibling)
      partner.children.push(stepsibling.name)
      log(l, 'Family', 'New faces at home', `${stepsibling.name}, your new stepsibling, moved in.`)
    }
  } else if (remarried && remarried.age < 44 && chance(0.04)) {
    newBaby('Half-sibling', 'A new half-sibling')
  }
}

// ── Pets ────────────────────────────────────────────────────────────────

export function petsYear(l: Life) {
  for (const pet of l.pets) {
    if (!pet.alive) continue
    pet.age++
    pet.bond = clamp(pet.bond + roll(-4, 1))
    const {lifespan} = findSpecies(pet.species)
    if (pet.age >= lifespan + roll(-2, 2)) {
      pet.alive = false
      log(l, 'Family', 'Goodbye, ' + pet.name, `Your ${pet.species.toLowerCase()} ${pet.name} passed away at age ${pet.age}. You'll always remember them.`)
      applyEffects(l, {happiness: -6})
    }
  }
  const living = l.pets.filter(p => p.alive).length
  if (living) applyEffects(l, {happiness: Math.min(3, living), stress: -1})
}

// ── Part-time work and social standing ──────────────────────────────────

/** Yearly pay from a part-time job, after the country wage multiplier. */
export function partTimePay(l: Life) {
  if (!l.partTime) return 0
  const job = findPartTimeJob(l.partTime.id)
  return Math.round(job.hours * job.pay * workWeeksPerYear * countries[l.country].wages)
}

/** Popularity moves a quarter of the way toward a level set by close friends, clubs and looks. */
export function popularityYear(l: Life) {
  const closeFriends = l.family.filter(p => p.alive && p.role === 'Friend' && p.bond >= 60).length
  const captaincies = l.clubs.filter(c => c.captain).length
  const target = Math.min(85, 20 + Math.min(5, closeFriends) * 6 + l.clubs.length * 3 + captaincies * 5 + (l.stats.looks - 50) / 5)
  l.popularity = clamp(l.popularity + (target - l.popularity) / 4 + roll(-2, 2))
}

// ── Setting up lives that start partway through childhood ───────────────

/** Fill in what a life of this age should already have: past firsts, subjects and a class. */
export function catchUp(l: Life) {
  for (const m of milestones) {
    const passed = m.age !== undefined ? l.age >= m.age : l.age > m.practice!.maxAge
    if (passed && !l.firsts.includes(m.id)) l.firsts.push(m.id)
  }
  if (l.alive && schoolStage(l)) {
    if (!Object.keys(l.subjects).length) startSubjects(l)
    if (!l.family.some(p => p.groups?.includes('class'))) startClass(l)
  }
}
