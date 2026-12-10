import assert from 'node:assert/strict'
import test from 'node:test'
import {tracks} from '../src/data/careers.ts'
import {findField, findKit, projectKits, sharedWords} from '../src/data/workProjects.ts'
import {applyEffects} from '../src/sim/effects.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {statNames, type Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {changes} from '../src/ui/outcome.ts'
import {findAction, interactions} from '../src/sim/actions/index.ts'
import {findTrack, salary} from '../src/sim/queries.ts'
import {careerYear} from '../src/sim/year.ts'
import {boss, checkDeadline, genericObjectives, leaveJob, newProject, officeYear, projectPoints, startJob, team, workOn} from '../src/sim/work.ts'

const saveOf = (l: Life) => ({version: 12, active: l.id, lives: [l], earned: ['birth']})

/** An adult with a job record but no team, for generator tests. */
function worker(track = 'Business', level = 0): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  l.age = 30
  const job = {track, level, years: 0, company: 'Test Co', points: 0, misses: 0, warned: false, finished: 0, reviewed: 0}
  l.job = {...job, project: newProject(job)}
  return l
}

test('every career has a project kit with usable pools', () => {
  for (const t of tracks) {
    const kit = findKit(t.name)
    assert.ok(kit, `${t.name} has a kit`)
    assert.ok(kit.noun && kit.emoji.length && kit.names.length && kit.companies.length, `${t.name} kit has content`)
    assert.ok(kit.special.name && kit.special.emoji && kit.special.description)
    for (const steps of kit.steps) assert.ok(steps.length >= 5, `${t.name} milestone sets have at least 5 steps`)
  }
  assert.equal(projectKits.length, tracks.length)
})

test('project templates only use slots their kit or the shared words define', () => {
  for (const kit of projectKits) {
    for (const template of [...kit.names, ...kit.companies]) {
      for (const [, slot] of template.matchAll(/\{(\w+)\}/g)) {
        assert.ok(kit.words[slot] ?? sharedWords[slot], `${kit.track}: "${template}" uses unknown {${slot}}`)
      }
    }
  }
})

test('generated projects are named, sized and dated within the rules', () => {
  for (const t of tracks) {
    for (let i = 0; i < 30; i++) {
      const p = newProject(worker(t.name).job!)
      assert.doesNotMatch(p.name, /[{}]/, `${t.name}: ${p.name}`)
      assert.ok(findKit(t.name)!.emoji.includes(p.emoji))
      assert.ok(p.steps.length >= 2 && p.steps.length <= 5)
      assert.ok(p.perStep >= 2 && p.perStep <= 3)
      assert.ok(p.yearsLeft >= 1 && p.yearsLeft <= 3)
      assert.equal(p.step, 0)
      assert.equal(p.work, 0)
      if (p.bonus?.kind === 'early') assert.ok(p.yearsLeft >= 2)
    }
  }
})

test('projects grow with rank', () => {
  const average = (level: number, get: (p: ReturnType<typeof newProject>) => number) => {
    let total = 0
    for (let i = 0; i < 200; i++) total += get(newProject(worker('Business', level).job!))
    return total / 200
  }
  assert.ok(average(4, p => p.points) > average(0, p => p.points) * 1.8)
  assert.ok(average(4, p => p.steps.length) > average(0, p => p.steps.length))
})

test('milestones keep their order and start and end where the set does', () => {
  const kit = findKit('Hospitality')!
  const sets = [...kit.steps, ...kit.fields.flatMap(f => findField(f)!.steps)]
  for (let i = 0; i < 50; i++) {
    const p = newProject(worker('Hospitality', 2).job!)
    const set = sets.find(s => s[0] === p.steps[0] && s.at(-1) === p.steps.at(-1))
    assert.ok(set, p.steps.join(' > '))
    const positions = p.steps.map(step => set.indexOf(step))
    assert.deepEqual(positions, [...positions].sort((a, b) => a - b))
  }
})

test('starting a job sets up the company, a first project and a team', () => {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  l.age = 24
  startJob(l, 'Hospitality')
  const job = l.job!
  assert.equal(job.level, 0)
  assert.ok(job.company)
  assert.ok(job.project.steps.length >= 2)
  assert.equal(boss(l)?.role, 'Boss')
  assert.ok(team(l).length >= 4 && team(l).length <= 6)
  for (const p of [boss(l)!, ...team(l)]) {
    assert.deepEqual(p.groups, ['work'])
    assert.ok(p.age >= 18)
  }
  assert.ok(validSave(saveOf(l)))
})

test('version 4 saves with a job get a company, a team and a project', () => {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland') as unknown as Record<string, unknown>
  const old = {...l, age: 33, job: {track: 'Law', level: 1, years: 3, performance: 70}}
  const idle = {...structuredClone(l), id: 'second', age: 40, job: null}
  const upgraded = migrate({version: 4, active: l.id, lives: [old, idle], earned: ['birth']}) as {version: number; lives: Life[]}
  assert.equal(upgraded.version, 12)
  assert.ok(validSave(upgraded))
  const job = upgraded.lives[0].job!
  assert.equal(job.points, 30)
  assert.equal(job.level, 1)
  assert.ok(job.project.name && job.company)
  assert.equal(boss(upgraded.lives[0])?.role, 'Boss')
  assert.ok(team(upgraded.lives[0]).length >= 4)
  assert.equal(upgraded.lives[1].job, null)
  assert.equal(upgraded.lives[1].family.filter(p => p.groups?.includes('work')).length, 0)
})

test('saves with a job that has no project are rejected', () => {
  const l = worker()
  const {project: _project, ...broken} = l.job!
  assert.ok(validSave(saveOf(l)))
  assert.equal(validSave(saveOf({...l, job: broken} as unknown as Life)), false)
  assert.equal(validSave(saveOf({...l, job: {...l.job, points: 'many'}} as unknown as Life)), false)
})

test('story performance effects add or remove promotion points', () => {
  const l = worker()
  applyEffects(l, {performance: 6})
  assert.equal(l.job!.points, 6)
  applyEffects(l, {performance: -20})
  assert.equal(l.job!.points, 0)
})

/** A Business office assistant with a known project: 3 milestones of 2 units, 40 base points, due in 2 years. */
function employed(): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  l.age = 30
  l.stats.karma = 50
  startJob(l, 'Business')
  l.job!.project = {...l.job!.project, steps: ['Plan', 'Build', 'Ship'], step: 0, work: 0, perStep: 2, points: 40, yearsLeft: 2, bonus: null, helpers: []}
  boss(l)!.bond = 50
  // A different trait from the player's, so shared-trait bonuses don't change bond results.
  for (const p of [boss(l)!, ...team(l)]) Object.assign(p, {bond: 50, trait: 'Unlike the player'})
  return l
}

/** Run with Math.random fixed, so chances always (0) or never (0.999) happen. */
function withRandom<T>(value: number, run: () => T): T {
  const real = Math.random
  Math.random = () => value
  try { return run() } finally { Math.random = real }
}

test('work fills milestones in order, carrying extra work over', () => {
  const l = employed()
  workOn(l, 1)
  assert.deepEqual([l.job!.project.step, l.job!.project.work], [0, 1])
  const text = workOn(l, 2)
  assert.deepEqual([l.job!.project.step, l.job!.project.work], [1, 1])
  assert.match(text, /Plan/)
})

test('finishing a project earns points scaled by the boss and team, pays a bonus and starts the next one', () => {
  const l = employed()
  const pay = salary(l)
  assert.equal(projectPoints(l), 48)
  const text = workOn(l, 6)
  const job = l.job!
  assert.equal(job.points, 48)
  assert.equal(job.finished, 1)
  assert.equal(job.project.step, 0)
  assert.notDeepEqual(job.project.steps, ['Plan', 'Build', 'Ship'])
  assert.deepEqual(l.ledger[0], {age: 30, label: 'Project bonus', amount: Math.round(pay * 48 / 1500)})
  assert.match(text, /48 points/)
  boss(l)!.bond = 100
  for (const p of team(l)) p.bond = 100
  l.job!.project.points = 40
  l.job!.project.bonus = null
  assert.equal(projectPoints(l), 64)
})

test('bonus objectives add half the base points when met', () => {
  const l = employed()
  const project = l.job!.project
  project.bonus = genericObjectives.team
  project.helpers = [team(l)[0].id]
  assert.equal(projectPoints(l), 48)
  project.helpers.push(team(l)[1].id)
  assert.equal(projectPoints(l), 68)
  project.bonus = genericObjectives.boss
  assert.equal(projectPoints(l), 48)
  boss(l)!.bond = 70
  assert.equal(projectPoints(l), 71)
  project.bonus = genericObjectives.early
  project.yearsLeft = 1
  assert.equal(projectPoints(l), 51)
  project.yearsLeft = 2
  assert.equal(projectPoints(l), 71)
})

test('promotion waits for age up, carries extra points and stops at the top rank', () => {
  const l = employed()
  l.job!.points = 130
  withRandom(0.999, () => careerYear(l))
  assert.equal(l.job!.level, 1)
  assert.equal(l.job!.points, 30)
  l.job!.level = 5
  l.job!.points = 900
  withRandom(0.999, () => careerYear(l))
  assert.equal(l.job!.level, 5)
  assert.equal(l.job!.points, 900)
})

test('a missed deadline gives partial points, upsets the boss and starts a new project', () => {
  const l = employed()
  workOn(l, 3)
  l.job!.project.yearsLeft = 1
  withRandom(0.999, () => checkDeadline(l))
  assert.equal(l.job!.points, 10)
  assert.equal(l.job!.misses, 1)
  assert.equal(boss(l)!.bond, 38)
  assert.equal(l.job!.project.step, 0)
  assert.ok(l.job!.project.yearsLeft >= 1)
})

test('deadlines that are not due just count down', () => {
  const l = employed()
  checkDeadline(l)
  assert.equal(l.job!.project.yearsLeft, 1)
  assert.equal(l.job!.misses, 0)
})

test('repeated misses with an unhappy boss bring a warning, then can cost the job', () => {
  const l = employed()
  const close = team(l)[0]
  close.bond = 72
  const distant = team(l)[1]
  l.job!.misses = 1
  boss(l)!.bond = 30
  l.job!.project.yearsLeft = 1
  withRandom(0, () => checkDeadline(l))
  assert.equal(l.job!.warned, true)
  assert.equal(l.entries[0].title, 'A final warning')
  l.job!.project.yearsLeft = 1
  withRandom(0, () => checkDeadline(l))
  assert.equal(l.job, null)
  assert.equal(l.entries[0].title, 'Let go')
  assert.equal(close.role, 'Friend')
  assert.deepEqual(close.groups, [])
  assert.ok(!l.family.includes(distant))
  assert.ok(!l.family.some(p => p.role === 'Boss'))
})

test('a coworker who likes you a lot may cover for you', () => {
  const l = employed()
  team(l)[0].bond = 80
  Object.assign(l.job!, {misses: 2, warned: true})
  boss(l)!.bond = 20
  l.job!.project.yearsLeft = 1
  withRandom(0, () => checkDeadline(l))
  assert.ok(l.job)
  assert.match(l.entries[0].text, /covered for you/)
})

test('finishing a project clears misses and the warning', () => {
  const l = employed()
  Object.assign(l.job!, {misses: 2, warned: true})
  workOn(l, 6)
  assert.equal(l.job!.misses, 0)
  assert.equal(l.job!.warned, false)
})

test('the work actions move the project forward', () => {
  const l = employed()
  findAction(l, 'work')!.perform()
  findAction(l, 'work-special')!.perform()
  const project = l.job!.project
  assert.ok(project.step * project.perStep + project.work >= 2)
  assert.equal(findAction(l, 'work')!.name, 'Work on the project')
  assert.equal(findAction(l, 'work-special')!.name, 'Network at a mixer')
})

/** Every input at the middle, so a talk at Math.random 0.5 scores exactly 50 (a warm strength of 0.72, a hostile 0.67). */
function calm(l: Life) {
  for (const s of statNames) l.stats[s] = 50
  for (const p of l.family) p.stats.happiness = 50
}

const ids = (l: Life, p: Life['family'][number]) => interactions(l, p).map(a => a.id)
const interact = (l: Life, p: Life['family'][number], id: string) => interactions(l, p).find(a => a.id === id)!.perform()

test('coworkers and the boss have work interactions only while you work together', () => {
  const l = employed()
  const coworker = team(l)[0]
  for (const id of ['work-help', 'work-collab', 'work-coffee', 'work-credit']) assert.ok(ids(l, coworker).includes(id), id)
  assert.ok(!ids(l, coworker).includes('boss-pitch'))
  for (const id of ['boss-update', 'boss-pitch']) assert.ok(ids(l, boss(l)!).includes(id), id)
  assert.ok(!ids(l, boss(l)!).includes('work-collab'))
  coworker.bond = 90
  leaveJob(l)
  assert.equal(coworker.role, 'Friend')
  assert.ok(!ids(l, coworker).some(id => id.startsWith('work-')))
})

test('collaborating moves the project forward and counts toward the team bonus', () => {
  const l = employed()
  const [a, b] = team(l)
  calm(l)
  withRandom(0.5, () => {
    // 5 * 0.72 rounds to 4; the second talk starts from a bond of 54, scores 51 and adds 4 again.
    interact(l, a, 'work-collab')
    interact(l, a, 'work-collab')
    interact(l, b, 'work-collab')
  })
  assert.deepEqual(l.job!.project.helpers, [a.id, b.id])
  assert.deepEqual([l.job!.project.step, l.job!.project.work], [1, 1])
  assert.equal(a.bond, 58)
  assert.equal(b.bond, 54)
})

test('taking credit earns points but costs the friendship and karma', () => {
  const l = employed()
  const coworker = team(l)[0]
  calm(l)
  const karma = l.stats.karma
  // Score 50 hits with a strength of 0.67, so -15 becomes -10, and 8 points become 5.
  withRandom(0.5, () => interact(l, coworker, 'work-credit'))
  assert.equal(l.job!.points, 5)
  assert.equal(coworker.bond, 40)
  assert.equal(l.stats.karma, Math.max(0, karma - 3))
})

test('taking credit earns more points the harder it hits, and the card says how many', () => {
  const credit = (random: number, bond = 50, mood = 50) => {
    const l = employed()
    calm(l)
    const coworker = team(l)[0]
    Object.assign(coworker, {bond, memories: []})
    coworker.stats.happiness = mood
    const text = withRandom(random, () => interact(l, coworker, 'work-credit'))
    return {points: l.job!.points, text}
  }
  // Scores 30 (low), 50 (middle) and 90 (high: bond 100 and mood 0 add 20) give 8 times 0.4, 0.667 and 1.2.
  const low = credit(0)
  const middle = credit(0.5)
  const high = credit(0.999, 100, 0)
  assert.deepEqual([low.points, middle.points, high.points], [3, 5, 10])
  assert.match(low.text, /Few seemed to believe you\. You earned 3 points\.$/)
  assert.match(middle.text, /noticed\. You earned 5 points\.$/)
  assert.match(high.text, /will not let it go\. You earned 10 points\.$/)
  for (const {text} of [low, middle, high]) assert.doesNotMatch(text, /8 points/)
})

test('pitching an idea to the boss can win points or fall flat', () => {
  const l = employed()
  const manager = boss(l)!
  calm(l)
  // A brilliant player and a lucky pitch score 90 (strength 1.18, so 6 becomes 7) and earn the points.
  l.stats.smarts = 100
  withRandom(0.999, () => interact(l, manager, 'boss-pitch'))
  assert.equal(manager.bond, 57)
  assert.equal(l.job!.points, 5)
  // A weak player and an unlucky pitch score 4 (strength -0.19, so 6 becomes -1) and the bond slips a little, with no points.
  l.stats.smarts = 0
  manager.bond = 20
  withRandom(0, () => interact(l, manager, 'boss-pitch'))
  assert.equal(manager.bond, 19)
  assert.equal(l.job!.points, 5)
  manager.bond = 50
  withRandom(0.5, () => interact(l, manager, 'boss-update'))
  assert.equal(manager.bond, 54)
})

test('the office changes each year but keeps a boss and 4 to 6 coworkers', () => {
  for (const random of [0, 0.05, 0.11, 0.5, 0.999]) {
    const l = employed()
    team(l)[0].bond = 20
    withRandom(random, () => officeYear(l))
    assert.ok(boss(l))
    assert.ok(team(l).length >= 4 && team(l).length <= 6, `${random}: ${team(l).length}`)
  }
  const l = employed()
  l.family = l.family.filter(p => p.role !== 'Boss')
  for (const p of team(l).slice(1)) l.family.splice(l.family.indexOf(p), 1)
  withRandom(0.999, () => officeYear(l))
  assert.ok(boss(l))
  assert.equal(team(l).length, 4)
  assert.ok(l.entries.some(e => e.title === 'A new boss'))
})

test('result cards show points, project progress, boss opinion and promotions', () => {
  const l = employed()
  const before = structuredClone(l)
  workOn(l, 1)
  boss(l)!.bond += 6
  l.job!.points += 5
  const shown = Object.fromEntries(changes(before, l).map(c => [c.label, c.amount]))
  assert.equal(shown.Points, '+5')
  assert.equal(shown[before.job!.project.name], '+1 work')
  assert.equal(shown.Boss, '+6')
  const finished = structuredClone(l)
  workOn(l, 6)
  assert.ok(changes(finished, l).some(c => c.label === before.job!.project.name && c.amount === 'Finished'))
  const promoted = structuredClone(l)
  l.job!.points = 200
  careerYear(l)
  assert.ok(changes(promoted, l).some(c => c.label === 'Promotion'))
})

test('a prison sentence ends the job and its team, so the next job starts fresh', () => {
  const l = employed()
  const old = [boss(l)!, ...team(l)]
  old[1].bond = 90
  l.charge = 'fraud'
  withRandom(0.999, () => findAction(l, 'legal-aid')!.perform())
  assert.ok(l.sentence > 0)
  assert.equal(l.job, null)
  assert.ok(!l.family.some(p => p.groups?.includes('work')))
  assert.equal(old[1].role, 'Friend')
  l.sentence = 0
  startJob(l, 'Technology')
  assert.equal(l.family.filter(p => p.role === 'Boss').length, 1)
  assert.ok(!old.includes(boss(l)!))
  assert.ok(team(l).length >= 4 && team(l).length <= 6)
})

test('collaborating and taking credit count toward one yearly limit, not one per coworker', () => {
  const l = employed()
  calm(l)
  for (const p of team(l)) p.memories = []
  withRandom(0.5, () => {
    for (const p of team(l)) {
      interact(l, p, 'work-collab')
      interact(l, p, 'work-credit')
    }
  })
  const project = l.job!.project
  assert.equal(project.step * project.perStep + project.work, 3)
  // Three credits at score 50 earn 5 points each.
  assert.equal(l.job!.points, 15)
})

test('the boss stays a rank above you as you rise, and retires at 66', () => {
  const l = employed()
  const ranks = ['Office assistant', 'Account executive', 'Team manager', 'Director', 'Vice president', 'CEO']
  l.job!.points = 100
  withRandom(0.999, () => careerYear(l))
  assert.equal(boss(l)!.occupation, ranks[2])
  Object.assign(l.job!, {level: 4, points: 300})
  l.skills[findTrack('Business').talent] = 100
  withRandom(0.999, () => careerYear(l))
  assert.equal(l.job!.level, 5)
  assert.equal(boss(l)!.occupation, 'Owner')
  const old = boss(l)!
  old.age = 66
  withRandom(0.999, () => officeYear(l))
  assert.notEqual(boss(l), old)
  assert.ok(l.entries.some(e => e.title === 'A new boss'))
})
