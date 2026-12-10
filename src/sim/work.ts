import {inDownturn} from './setbacks.ts'
import {inBoom} from './world.ts'
import {release} from './director.ts'
import {log, transfer} from './effects.ts'
import {findTrack, formatMoney, jobTitle, salary} from './queries.ts'
import {findField, findKit, sharedWords, type FieldPool, type ProjectKit, type WorkEvent} from '../data/workProjects.ts'
import {applyEffects} from './effects.ts'
import {remember} from './cast.ts'
import {giveCareer} from './sheet.ts'
import {aimOf} from './agenda.ts'
import {findNaming} from '../data/naming/index.ts'
import {lightEffect} from '../data/worldEvents.ts'
import {namingOf} from './naming.ts'
import {newcomer} from './people.ts'
import {chance, clamp, pick, roll, sample} from './random.ts'
import type {Job, Life, Objective, Person, Project} from './types.ts'

/** Fill each {slot} in a template from `words` or the shared words. */
const fill = (template: string, words: Record<string, string[]>) =>
  template.replace(/\{(\w+)\}/g, (_, slot: string) => pick(words[slot] ?? sharedWords[slot]))

/** Family names for company names in a naming region; regions without family names use first names. */
function surnamesOf(naming: string) {
  const r = findNaming(naming)
  return r.family.length ? r.family : r.male
}

const capitalized = (text: string) => text[0].toUpperCase() + text.slice(1)

/** The field pools a career shares. */
const fieldsOf = (kit: ProjectKit) => kit.fields.map(id => findField(id)).filter((f): f is FieldPool => !!f)

/** Words a career's templates can use: its fields' words, overridden by its own. */
const wordsOf = (kit: ProjectKit) => Object.assign({}, ...fieldsOf(kit).map(f => f.words), kit.words) as Record<string, string[]>

/** Usually the career's own content; about a third of the time, something its fields share. */
function ownOrShared<T>(own: T[], shared: T[]): T {
  return shared.length && (!own.length || chance(0.35)) ? pick(shared) : pick(own)
}

/** Objectives every career can draw. */
export const genericObjectives = {
  team: {kind: 'team', count: 2, text: 'Collaborate with 2 coworkers'},
  early: {kind: 'early', text: 'Finish a year early'},
  boss: {kind: 'boss', min: 70, text: 'Have your boss at 70% or more'},
} satisfies Record<string, Objective>

/** A bonus objective for a new project, or none (about half the time). */
function pickObjective(kit: ProjectKit, yearsLeft: number): Objective | null {
  if (!chance(0.55)) return null
  const generic: Objective[] = [genericObjectives.team, genericObjectives.boss, ...(yearsLeft >= 2 ? [genericObjectives.early] : [])]
  return chance(0.4) ? pick(generic) : ownOrShared(kit.objectives, fieldsOf(kit).flatMap(f => f.objectives))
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
  const fields = fieldsOf(kit)
  // A shared field template only uses that field's words, so fill it from the field.
  const field = fields.length && chance(0.35) ? pick(fields) : undefined
  const name = field ? fill(pick(field.names), field.words) : fill(pick(kit.names), wordsOf(kit))
  return {
    name: capitalized(name),
    emoji: pick(kit.emoji),
    steps: stepsFrom(ownOrShared(kit.steps, fields.flatMap(f => f.steps)), count),
    step: 0,
    work: 0,
    perStep,
    points: Math.round(roll(25, 40) * (1 + 0.35 * job.level)),
    yearsLeft,
    bonus: pickObjective(kit, yearsLeft),
    helpers: [],
  }
}

/** An employer name for a new job in this track. Names may start in lowercase ("the City of …") to read well mid-sentence. */
export const newCompany = (track: string, naming = 'english-speaking') => {
  const kit = findKit(track)!
  return fill(pick(kit.companies), {...wordsOf(kit), surname: surnamesOf(naming)})
}

/** Points needed to reach the next rank from this one. */
/** Fame the next promotion needs: in star careers, each rank past the second needs 25 more. */
export const fameNeeded = (job: Pick<Job, 'track' | 'level'>) => findTrack(job.track).star ? Math.max(0, job.level) * 25 : 0

/**
 * The career skill the next rank needs: nothing up to the middle of the ladder, then rising
 * evenly to 80 at the top rank.
 */
export function talentNeeded(job: Pick<Job, 'track' | 'level'>) {
  const top = findTrack(job.track).ranks.length - 1
  const next = job.level + 1
  const half = top / 2
  return next <= half ? 0 : Math.round(80 * (next - half) / (top - half))
}

/** Points to the next promotion: more at higher ranks, and more in hard-to-climb careers. */
export const pointsNeeded = (job: Pick<Job, 'track' | 'level'>) => Math.round((100 + 50 * job.level) * (findTrack(job.track).climb ?? 1))

/** The player's boss, while they have a job. */
export const boss = (l: Life) => l.job ? l.family.find(p => p.alive && p.role === 'Boss' && p.groups?.includes('work')) : undefined

/** The player's coworkers, while they have a job. */
export const team = (l: Life) => l.job ? l.family.filter(p => p.alive && p.role === 'Colleague' && p.groups?.includes('work')) : []

/** A new coworker at the player's job. */
export function hireCoworker(l: Life) {
  const job = l.job!
  const ranks = findTrack(job.track).ranks
  const coworker = newcomer(l, 'Colleague', clamp(l.age + roll(-8, 10), 18, 64))
  Object.assign(coworker, {bond: roll(40, 70), groups: ['work']})
  giveCareer(coworker, job.track, roll(0, Math.min(job.level, ranks.length - 1)))
  l.family.push(coworker)
  return coworker
}

/** After a promotion, the boss moves up too, so they still outrank the player; past the top rank, the boss is the owner. */
export function keepBossAhead(l: Life) {
  const manager = boss(l)
  if (manager) giveCareer(manager, l.job!.track, l.job!.level + 1)
}

/** A new boss at the player's job, one rank above them. */
function hireBoss(l: Life) {
  const job = l.job!
  const manager = newcomer(l, 'Boss', clamp(l.age + roll(6, 20), 28, 70))
  Object.assign(manager, {bond: roll(45, 60), groups: ['work']})
  giveCareer(manager, job.track, job.level + 1)
  l.family.push(manager)
  return manager
}

/** A boss and 4 to 6 coworkers for the player's job. */
export function formTeam(l: Life) {
  hireBoss(l)
  for (let i = roll(4, 6); i > 0; i--) hireCoworker(l)
}

/** Start a job in a track at its first rank, with a company, a first project and a team. */
export function startJob(l: Life, track: string) {
  const job = {track, level: 0, years: 0, company: newCompany(track, namingOf(l.country)), points: 0, misses: 0, warned: false, finished: 0, reviewed: 0}
  l.job = {...job, project: newProject(job)}
  l.retired = false
  l.partTime = null
  formTeam(l)
}

/** Average bond with coworkers (50 with no team). */
export function teamMood(l: Life) {
  const people = team(l)
  return people.length ? Math.round(people.reduce((sum, p) => sum + p.bond, 0) / people.length) : 50
}

/** Whether an objective is met right now for the player's current project. */
export function objectiveMet(l: Life, o: Objective) {
  const project = l.job!.project
  switch (o.kind) {
    case 'team': return new Set(project.helpers).size >= (o.count ?? 2)
    case 'solo': return project.helpers.length === 0
    case 'early': return project.yearsLeft >= 2
    case 'boss': return (boss(l)?.bond ?? 0) >= (o.min ?? 70)
    case 'stat': return (o.min === undefined || l.stats[o.stat!] >= o.min) && (o.max === undefined || l.stats[o.stat!] <= o.max)
    case 'skill': return (l.skills[o.skill!] ?? 0) >= (o.min ?? 0)
  }
}

/** Bonuses shrink by 40% in a downturn and grow by a quarter in a boom (the two multiply). */
export const bonusFactor = (l: Life) => (inDownturn(l) ? 0.6 : 1) * (inBoom(l) ? lightEffect.boomBonus : 1)

/** Whether the current project's bonus objective is met right now. */
export const bonusMet = (l: Life) => !!l.job!.project.bonus && objectiveMet(l, l.job!.project.bonus)

/** Points the current project would earn if finished now. */
export function projectPoints(l: Life) {
  const project = l.job!.project
  const mood = 0.8 + (boss(l)?.bond ?? 50) / 250 + teamMood(l) / 250
  return Math.round(project.points * mood + (bonusMet(l) ? project.points / 2 : 0))
}

/** Units of work done on the project so far, and in all. */
export const progress = (project: Project) => ({done: project.step * project.perStep + project.work, total: project.steps.length * project.perStep})

const noun = (l: Life) => findKit(l.job!.track)!.noun

/** Award the finished project and start the next one. */
function finishProject(l: Life) {
  const job = l.job!
  const project = job.project
  const earned = projectPoints(l)
  const met = bonusMet(l)
  const pay = Math.round(salary(l) * earned / 1500 * bonusFactor(l))
  job.points += earned
  job.finished++
  job.misses = 0
  job.warned = false
  transfer(l, pay, 'Project bonus')
  job.project = newProject(job)
  const next = job.project
  return `You finished ${project.emoji} ${project.name} and earned ${earned} points${met ? ', bonus objective included' : ''}, plus a ${formatMoney(l, pay)} bonus. Next up: ${next.emoji} ${next.name}.`
}

/**
 * Units of work one press of "Work on the …" does: 1, plus 1 for drive (Ambitious or discipline over 65)
 * and 1 for skill (the job's talent at 60 or more). Burnout (stress 80 or more) takes one away.
 */
export function workUnits(l: Life) {
  const talent = l.skills[findTrack(l.job!.track).talent] ?? 0
  const units = 1 + (l.trait === 'Ambitious' || l.stats.discipline > 65 ? 1 : 0) + (talent >= 60 ? 1 : 0)
  return l.stats.stress >= 80 ? units - 1 : units
}

/** Put units of work into the project, finishing milestones and the project as they fill. */
export function workOn(l: Life, units: number) {
  const project = l.job!.project
  const reached: string[] = []
  project.work += units
  while (project.work >= project.perStep && project.step < project.steps.length) {
    project.work -= project.perStep
    reached.push(project.steps[project.step])
    project.step++
  }
  if (project.step >= project.steps.length) return finishProject(l)
  const {done, total} = progress(project)
  const now = `Next: ${project.steps[project.step]} (${done} of ${total} done).`
  return reached.length ? `Milestone reached: ${reached.join(', ')}. ${now}` : `You made progress on ${project.emoji} ${project.name}. ${now}`
}

/** Leave the job: coworkers at 70% or more stay on as friends; the rest drift out of the player's life. */
export function leaveJob(l: Life) {
  for (const p of l.family) {
    if (!p.groups?.includes('work')) continue
    p.groups = p.groups.filter(g => g !== 'work')
    if (p.bond >= 70) { p.role = 'Friend'; remember(p, 'coworker') }
  }
  l.family = l.family.filter(p => !(['Colleague', 'Boss'].includes(p.role) && p.alive && p.groups && !p.groups.length))
  l.job = null
}

/** Count down to the deadline; at it, an unfinished project costs boss goodwill and maybe the job. */
export function checkDeadline(l: Life) {
  const job = l.job
  if (!job) return
  const project = job.project
  project.yearsLeft--
  if (project.yearsLeft > 0) return
  const {done, total} = progress(project)
  const partial = Math.round(project.points / 2 * done / total)
  job.points += partial
  job.misses++
  const manager = boss(l)
  if (manager) manager.bond = clamp(manager.bond - 12)
  job.project = newProject(job)
  log(l, 'Career', 'A missed deadline', `${project.emoji} ${project.name} wasn't finished in time. You kept ${partial} points for the work you did, but ${manager?.name ?? 'management'} was not pleased. Next up: ${job.project.emoji} ${job.project.name}.`)
  if (job.misses < 2 || (manager?.bond ?? 0) >= 40) return
  if (!job.warned) {
    job.warned = true
    log(l, 'Career', 'A final warning', `${manager?.name ?? 'Your boss'} warned you: one more missed ${noun(l)} and you're out.`)
    return
  }
  if (!chance(0.6)) return
  const friend = team(l).filter(p => p.bond >= 75).sort((a, b) => b.bond - a.bond)[0]
  if (friend && chance(0.5)) {
    remember(friend, 'covered')
    log(l, 'Career', 'A friend at work', `${friend.name} covered for you with ${manager?.name ?? 'management'}. You kept your job, for now.`)
    return
  }
  letGo(l, 'After too many missed deadlines')
}

/** Lose the job for poor work: "<reason>, <company> let you go as <title>." */
export function letGo(l: Life, reason: string) {
  const title = jobTitle(l)
  const company = l.job!.company
  leaveJob(l)
  log(l, 'Career', 'Let go', `${reason}, ${company} let you go as ${title}.`)
  release(l)
}

/** Yearly office life: a coworker may retire, leave, be promoted or turn into a rival; the team stays at 4 to 6 with a boss. */
export function officeYear(l: Life) {
  const job = l.job
  if (!job) return
  const ranks = findTrack(job.track).ranks
  const goodbye = (p: Person, why: string) => {
    p.groups = p.groups!.filter(g => g !== 'work')
    if (p.bond >= 70) { p.role = 'Friend'; remember(p, 'coworker') }
    else l.family.splice(l.family.indexOf(p), 1)
    const newcomer = hireCoworker(l)
    log(l, 'Career', 'A change at work', `${p.name} ${why}. ${newcomer.name} joined the team.`)
  }
  for (const p of team(l).filter(p => p.age >= 66)) goodbye(p, 'retired')
  const retiring = boss(l)
  if (retiring && retiring.age >= 66) {
    retiring.groups = retiring.groups!.filter(g => g !== 'work')
    if (retiring.bond >= 70) { retiring.role = 'Friend'; remember(retiring, 'coworker') }
    else l.family.splice(l.family.indexOf(retiring), 1)
    log(l, 'Career', 'A retirement', `${retiring.name} retired from ${job.company}.`)
  }
  // Someone whose dream lies in another line of work may leave to chase it; now and then anyone moves on.
  const people = team(l)
  const restless = people.filter(p => {
    const dream = aimOf(p)?.steer.tracks
    return !!dream && !dream.includes(job.track)
  })
  if (restless.length && chance(0.12)) goodbye(pick(restless), `left ${job.company} to try a different line of work`)
  else if (people.length && chance(0.05)) goodbye(pick(people), `left ${job.company}`)
  const stayed = team(l)
  if (stayed.length && chance(0.12)) {
    const p = pick(stayed)
    const level = p.career?.level ?? 0
    if (level < ranks.length - 1) {
      giveCareer(p, job.track, level + 1)
      log(l, 'Career', 'A coworker moves up', `${p.name} was promoted to ${p.occupation}.`)
    }
  }
  const cool = team(l).filter(p => p.bond < 40)
  if (cool.length && chance(0.1)) {
    const p = pick(cool)
    p.bond = clamp(p.bond - 10)
    remember(p, 'rival')
    log(l, 'Career', 'A rival at work', `${p.name} has started competing with you for the boss's attention.`)
  }
  if (!boss(l)) {
    const manager = hireBoss(l)
    log(l, 'Career', 'A new boss', `${manager.name} is now your boss at ${job.company}.`)
  }
  while (team(l).length < 4) hireCoworker(l)
}

/**
 * Something that happens at work, applied and written to the journal. `coworker` is who
 * {coworker} names and who a `coworker` bond change applies to.
 */
export function applyWorkEvent(l: Life, event: WorkEvent, coworker?: Person) {
  const job = l.job!
  const manager = boss(l)
  const text = event.text.replace(/\{(\w+)\}/g, (_, slot: string) =>
    slot === 'boss' ? manager?.name ?? 'your boss'
    : slot === 'coworker' ? coworker?.name ?? 'a coworker'
    : slot === 'project' ? job.project.name
    : job.company)
  applyEffects(l, event.effects ?? {})
  if (event.boss && manager) manager.bond = clamp(manager.bond + event.boss)
  if (event.team) for (const p of team(l)) p.bond = clamp(p.bond + event.team)
  if (event.coworker && coworker) coworker.bond = clamp(coworker.bond + event.coworker)
  if (event.points) job.points = Math.max(0, job.points + event.points)
  if (event.pay) transfer(l, salary(l) * event.pay * (event.pay > 0 ? bonusFactor(l) : 1), 'Work event')
  let extra = ''
  if (event.work && event.work > 0) extra = ' ' + workOn(l, event.work)
  else if (event.work) {
    const project = job.project
    project.work = Math.max(0, project.work + event.work)
  }
  log(l, 'Career', event.title, capitalized(text) + extra)
}

/** Most years, one event from the career or one of its fields. */
export function workEvent(l: Life) {
  const job = l.job
  if (!job || !chance(0.65)) return
  const kit = findKit(job.track)!
  const event = ownOrShared(kit.events, fieldsOf(kit).flatMap(f => f.events))
  const people = team(l)
  applyWorkEvent(l, event, people.length ? pick(people) : undefined)
}
