import assert from 'node:assert/strict'
import test from 'node:test'
import {tracks} from '../src/data/careers.ts'
import {findKit, projectKits, sharedWords} from '../src/data/workProjects.ts'
import {applyEffects} from '../src/sim/effects.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import type {Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {boss, newProject, startJob, team} from '../src/sim/work.ts'

const saveOf = (l: Life) => ({version: 5, active: l.id, lives: [l], earned: ['birth']})

/** An adult with a job record but no team, for generator tests. */
function worker(track = 'Business', level = 0): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  l.age = 30
  const job = {track, level, years: 0, company: 'Test Co', points: 0, misses: 0, warned: false, finished: 0}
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
      if (p.bonus === 'early') assert.ok(p.yearsLeft >= 2)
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
  for (let i = 0; i < 50; i++) {
    const p = newProject(worker('Hospitality', 2).job!)
    const set = kit.steps.find(s => s[0] === p.steps[0] && s.at(-1) === p.steps.at(-1))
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
  assert.equal(upgraded.version, 5)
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
