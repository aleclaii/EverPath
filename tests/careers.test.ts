import assert from 'node:assert/strict'
import test from 'node:test'
import {tracks} from '../src/data/careers.ts'
import {fieldPools, findField, findKit, projectKits, sharedWords} from '../src/data/workProjects.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {salary} from '../src/sim/queries.ts'
import {storyConditions} from '../src/sim/stories.ts'
import {skillNames, statNames, type Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {applyWorkEvent, boss, genericObjectives, newProject, objectiveMet, startJob, team, workEvent} from '../src/sim/work.ts'

function hired(track: string): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  l.age = 30
  startJob(l, track)
  for (const p of [boss(l)!, ...team(l)]) Object.assign(p, {bond: 50, trait: 'Unlike the player'})
  return l
}

function withRandom<T>(value: number, run: () => T): T {
  const real = Math.random
  Math.random = () => value
  try { return run() } finally { Math.random = real }
}

const slots = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1])

test('there are at least 44 careers, each with a kit and fields that exist', () => {
  assert.ok(tracks.length >= 44, `${tracks.length} careers`)
  assert.equal(new Set(tracks.map(t => t.name)).size, tracks.length)
  for (const t of tracks) {
    const kit = findKit(t.name)
    assert.ok(kit, `${t.name} has a kit`)
    assert.ok(kit.fields.length, `${t.name} belongs to a field`)
    for (const f of kit.fields) assert.ok(findField(f), `${t.name}: unknown field ${f}`)
    assert.ok(kit.events.length >= 2, `${t.name} has its own events`)
    assert.ok(kit.objectives.length >= 1, `${t.name} has its own objectives`)
  }
  assert.equal(projectKits.length, tracks.length)
})

test('most fields are shared by several careers', () => {
  const shared = fieldPools.filter(f => projectKits.filter(k => k.fields.includes(f.id)).length >= 2)
  assert.ok(shared.length >= fieldPools.length - 1)
  for (const f of fieldPools) assert.ok(projectKits.some(k => k.fields.includes(f.id)), `${f.id} is used`)
})

test('field templates use only field or shared words; career templates may use their fields’ words', () => {
  for (const f of fieldPools) {
    for (const template of f.names) for (const slot of slots(template)) assert.ok(f.words[slot] ?? sharedWords[slot], `${f.id}: {${slot}}`)
    for (const steps of f.steps) assert.ok(steps.length >= 5, `${f.id} milestone sets have 5+ steps`)
  }
  for (const kit of projectKits) {
    const words = Object.assign({}, sharedWords, ...kit.fields.map(f => findField(f)!.words), kit.words)
    for (const template of [...kit.names, ...kit.companies]) for (const slot of slots(template)) assert.ok(words[slot], `${kit.track}: "${template}" {${slot}}`)
  }
})

test('event and objective data is well formed', () => {
  const allowed = ['boss', 'coworker', 'project', 'company']
  const events = [...fieldPools.flatMap(f => f.events), ...projectKits.flatMap(k => k.events)]
  for (const e of events) {
    assert.ok(e.title && e.text)
    for (const slot of slots(e.text)) assert.ok(allowed.includes(slot), `"${e.title}" uses {${slot}}`)
  }
  for (const o of [...fieldPools.flatMap(f => f.objectives), ...projectKits.flatMap(k => k.objectives)]) {
    assert.ok(o.text)
    if (o.kind === 'stat') assert.ok(statNames.includes(o.stat!) && (o.min ?? o.max) !== undefined, o.text)
    if (o.kind === 'skill') assert.ok(skillNames.includes(o.skill!) && o.min !== undefined, o.text)
  }
})

test('careers in the same field share projects', () => {
  for (const f of fieldPools) {
    const firsts = new Set(f.steps.map(s => s[0]))
    for (const kit of projectKits.filter(k => k.fields.includes(f.id))) {
      let seen = false
      for (let i = 0; i < 400 && !seen; i++) seen = firsts.has(newProject({track: kit.track, level: 2}).steps[0])
      assert.ok(seen, `${kit.track} gets ${f.id} projects`)
    }
  }
})

test('objectives check stats, skills, solo work, the team and the boss', () => {
  const l = hired('Hospitality')
  const project = l.job!.project
  l.stats.health = 59
  assert.equal(objectiveMet(l, {kind: 'stat', stat: 'health', min: 60, text: ''}), false)
  l.stats.health = 60
  assert.equal(objectiveMet(l, {kind: 'stat', stat: 'health', min: 60, text: ''}), true)
  l.stats.stress = 45
  assert.equal(objectiveMet(l, {kind: 'stat', stat: 'stress', max: 40, text: ''}), false)
  l.skills.crafts = 30
  assert.equal(objectiveMet(l, {kind: 'skill', skill: 'crafts', min: 30, text: ''}), true)
  assert.equal(objectiveMet(l, {kind: 'skill', skill: 'music', min: 1, text: ''}), false)
  project.helpers = []
  assert.equal(objectiveMet(l, {kind: 'solo', text: ''}), true)
  project.helpers = team(l).slice(0, 2).map(p => p.id)
  assert.equal(objectiveMet(l, {kind: 'solo', text: ''}), false)
  assert.equal(objectiveMet(l, {kind: 'team', count: 3, text: ''}), false)
  assert.equal(objectiveMet(l, genericObjectives.team), true)
  boss(l)!.bond = 80
  assert.equal(objectiveMet(l, {kind: 'boss', min: 85, text: ''}), false)
  assert.equal(objectiveMet(l, genericObjectives.boss), true)
})

test('work events move the project, people, points and pay', () => {
  const l = hired('Hospitality')
  Object.assign(l.job!.project, {step: 0, work: 0, perStep: 3})
  const coworker = team(l)[0]
  const before = team(l).map(p => p.bond)
  applyWorkEvent(l, {title: 'Rush', text: '{coworker} helped {boss} on {project} at {company}.', work: 2, boss: 5, team: 2, coworker: 4, points: 6, pay: 0.1, effects: {stress: 3}}, coworker)
  assert.equal(l.job!.project.work, 2)
  assert.equal(boss(l)!.bond, 55)
  assert.equal(coworker.bond, before[0] + 6)
  assert.equal(team(l)[1].bond, before[1] + 2)
  assert.equal(l.job!.points, 6)
  assert.deepEqual(l.ledger[0], {age: 30, label: 'Work event', amount: Math.round(salary(l) * 0.1)})
  assert.equal(l.entries[0].title, 'Rush')
  assert.doesNotMatch(l.entries[0].text, /[{}]/)
  assert.match(l.entries[0].text, new RegExp(coworker.name))
  applyWorkEvent(l, {title: 'Setback', text: 'A setback on {project}.', work: -5}, coworker)
  assert.equal(l.job!.project.work, 0)
})

test('a yearly work event comes from the career or its fields', () => {
  for (const track of ['Hospitality', 'Law', 'Underworld']) {
    const l = hired(track)
    const kit = findKit(track)!
    const titles = [...kit.events, ...kit.fields.flatMap(f => findField(f)!.events)].map(e => e.title)
    for (const random of [0, 0.3, 0.6]) {
      const count = l.entries.length
      withRandom(random, () => workEvent(l))
      assert.ok(l.entries.length > count, `${track} ${random}`)
      assert.ok(titles.includes(l.entries[0].title), l.entries[0].title)
      assert.doesNotMatch(l.entries[0].text, /[{}]/)
    }
    const count = l.entries.length
    withRandom(0.999, () => workEvent(l))
    assert.equal(l.entries.length, count, 'some years are quiet')
  }
})

test('each field is a story condition, true only for careers in it', () => {
  const l = hired('Hospitality')
  const conditions = storyConditions(l)
  for (const f of fieldPools) assert.equal(conditions['field_' + f.id], findKit('Hospitality')!.fields.includes(f.id), f.id)
  assert.equal(storyConditions(createLife())['field_' + fieldPools[0].id], false)
})

test('version 5 saves turn bonus names into objectives', () => {
  const l = hired('Law')
  const old = structuredClone(l) as unknown as {job: {project: {bonus: unknown}}}
  old.job.project.bonus = 'team'
  const upgraded = migrate({version: 5, active: l.id, lives: [old], earned: ['birth']}) as {version: number; lives: Life[]}
  assert.equal(upgraded.version, 11)
  assert.ok(validSave(upgraded))
  assert.deepEqual(upgraded.lives[0].job!.project.bonus, genericObjectives.team)
})

test('every field has its own decision stories, offered only to careers in that field', async () => {
  const {stories, eligible} = await import('../src/sim/stories.ts')
  for (const f of fieldPools) {
    const own = stories.filter(s => s.requires?.includes('field_' + f.id))
    assert.ok(own.length >= 2, `${f.id} has ${own.length} stories`)
    const inside = hired(projectKits.find(k => k.fields.includes(f.id))!.track)
    const outsideKit = projectKits.find(k => !k.fields.includes(f.id))!
    const outside = hired(outsideKit.track)
    for (const s of own) {
      assert.equal(s.category, 'Career')
      assert.ok(eligible(s, inside), `${s.id} for ${f.id}`)
      assert.equal(eligible(s, outside), false, `${s.id} not for ${outsideKit.track}`)
    }
  }
})
