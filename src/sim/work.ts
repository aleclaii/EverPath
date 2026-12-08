import {findTrack} from './queries.ts'
import {findKit, sharedWords} from '../data/workProjects.ts'
import {newcomer} from './people.ts'
import {chance, clamp, pick, roll, sample} from './random.ts'
import type {Job, Life, Project, ProjectBonus} from './types.ts'

/** Fill each {slot} in a template from the kit's words or the shared words. */
function fill(template: string, words: Record<string, string[]>) {
  const text = template.replace(/\{(\w+)\}/g, (_, slot: string) => pick(words[slot] ?? sharedWords[slot]))
  return text[0].toUpperCase() + text.slice(1)
}

/** `count` steps of a set in their original order, always keeping the first and last. */
function stepsFrom(set: string[], count: number) {
  const middle = sample(set.slice(1, -1), count - 2).sort((a, b) => set.indexOf(a) - set.indexOf(b))
  return [set[0], ...middle, set[set.length - 1]]
}

/** A new project for a job, sized for its rank. */
export function newProject(job: Pick<Job, 'track' | 'level'>): Project {
  const kit = findKit(job.track)!
  const count = Math.min(5, 2 + roll(0, 1) + Math.floor(job.level / 2))
  const perStep = roll(2, 3)
  const yearsLeft = clamp(Math.ceil(count * perStep / 5) + (chance(0.35) ? 1 : 0), 1, 3)
  const bonuses: ProjectBonus[] = yearsLeft >= 2 ? ['team', 'boss', 'early'] : ['team', 'boss']
  return {
    name: fill(pick(kit.names), kit.words),
    emoji: pick(kit.emoji),
    steps: stepsFrom(pick(kit.steps), count),
    step: 0,
    work: 0,
    perStep,
    points: Math.round(roll(25, 40) * (1 + 0.35 * job.level)),
    yearsLeft,
    bonus: chance(0.5) ? pick(bonuses) : null,
    helpers: [],
  }
}

/** A company name for a new job in this track. */
export const newCompany = (track: string) => {
  const kit = findKit(track)!
  return fill(pick(kit.companies), kit.words)
}

/** Points needed to reach the next rank from this one. */
export const pointsNeeded = (level: number) => 100 + 50 * level

/** The player's boss, while they have a job. */
export const boss = (l: Life) => l.job ? l.family.find(p => p.alive && p.role === 'Boss' && p.groups?.includes('work')) : undefined

/** The player's coworkers, while they have a job. */
export const team = (l: Life) => l.job ? l.family.filter(p => p.alive && p.role === 'Colleague' && p.groups?.includes('work')) : []

/** A new coworker at the player's job. */
export function hireCoworker(l: Life) {
  const job = l.job!
  const ranks = findTrack(job.track).ranks
  const coworker = newcomer(l, 'Colleague', clamp(l.age + roll(-8, 10), 18, 64))
  Object.assign(coworker, {bond: roll(40, 70), occupation: ranks[roll(0, Math.min(job.level, ranks.length - 1))], groups: ['work']})
  l.family.push(coworker)
  return coworker
}

/** A boss and 4 to 6 coworkers for the player's job. */
export function formTeam(l: Life) {
  const job = l.job!
  const ranks = findTrack(job.track).ranks
  const manager = newcomer(l, 'Boss', clamp(l.age + roll(6, 20), 28, 70))
  Object.assign(manager, {bond: roll(45, 60), occupation: ranks[Math.min(job.level + 1, ranks.length - 1)], groups: ['work']})
  l.family.push(manager)
  for (let i = roll(4, 6); i > 0; i--) hireCoworker(l)
}

/** Start a job in a track at its first rank, with a company, a first project and a team. */
export function startJob(l: Life, track: string) {
  const job = {track, level: 0, years: 0, company: newCompany(track), points: 0, misses: 0, warned: false, finished: 0}
  l.job = {...job, project: newProject(job)}
  l.retired = false
  l.partTime = null
  formTeam(l)
}
