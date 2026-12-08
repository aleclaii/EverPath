import assert from 'node:assert/strict'
import test from 'node:test'
import {tracks} from '../src/data/careers.ts'
import {findKit, projectKits, sharedWords} from '../src/data/workProjects.ts'
import {createLife} from '../src/sim/life.ts'
import type {Life} from '../src/sim/types.ts'
import {newProject} from '../src/sim/work.ts'

/** An adult with a job record but no team, for generator tests. */
function worker(track = 'Business', level = 0): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  l.age = 30
  l.job = {track, level, years: 0, company: 'Test Co', points: 0, project: null, misses: 0, warned: false, finished: 0}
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
      const p = newProject(worker(t.name))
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
    for (let i = 0; i < 200; i++) total += get(newProject(worker('Business', level)))
    return total / 200
  }
  assert.ok(average(4, p => p.points) > average(0, p => p.points) * 1.8)
  assert.ok(average(4, p => p.steps.length) > average(0, p => p.steps.length))
})

test('milestones keep their order and start and end where the set does', () => {
  const kit = findKit('Hospitality')!
  for (let i = 0; i < 50; i++) {
    const p = newProject(worker('Hospitality', 2))
    const set = kit.steps.find(s => s[0] === p.steps[0] && s.at(-1) === p.steps.at(-1))
    assert.ok(set, p.steps.join(' > '))
    const positions = p.steps.map(step => set.indexOf(step))
    assert.deepEqual(positions, [...positions].sort((a, b) => a - b))
  }
})
