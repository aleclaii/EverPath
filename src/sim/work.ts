import {findKit, sharedWords} from '../data/workProjects.ts'
import {chance, clamp, pick, roll, sample} from './random.ts'
import type {Life, Project, ProjectBonus} from './types.ts'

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

/** A new project for the player's job, sized for their rank. */
export function newProject(l: Life): Project {
  const job = l.job!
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
