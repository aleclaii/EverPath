import assert from 'node:assert/strict'
import test from 'node:test'
import {findGoal} from '../src/data/goals.ts'
import {statBands, statWord} from '../src/data/statWords.ts'
import {fieldPools, projectKits} from '../src/data/workProjects.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {validSave} from '../src/sim/validation.ts'
import {startJob} from '../src/sim/work.ts'
import type {Life} from '../src/sim/types.ts'
import {hiddenStats, visibleStats} from '../src/sim/types.ts'
import {changes} from '../src/ui/outcome.ts'

test('every hidden value has one word', () => {
  assert.deepEqual([...visibleStats], ['happiness', 'health', 'smarts', 'looks'])
  assert.deepEqual([...hiddenStats], ['discipline', 'karma', 'stress'])
  for (const s of hiddenStats) {
    assert.ok(statBands[s as keyof typeof statBands], s)
    for (let v = 0; v <= 100; v++) assert.ok(statWord(s, v), `${s} ${v}`)
  }
  assert.equal(statWord('karma', 75), 'Well loved')
  assert.equal(statWord('karma', 74), 'Kind')
  assert.equal(statWord('karma', 25), 'Cold-hearted')
  assert.equal(statWord('karma', 90), 'Saintly')
  assert.equal(statWord('stress', 80), 'Burning out')
  assert.equal(statWord('stress', 79), 'Frazzled')
  assert.equal(statWord('discipline', 66), 'Focused')
  assert.equal(statWord('discipline', 65), 'Steady')
})

test('result cards list only visible stats', () => {
  const before = createLife('Sam Rivera', 'Female', 'Canada')
  for (const s of Object.keys(before.stats) as (keyof typeof before.stats)[]) before.stats[s] = 50
  const after = structuredClone(before)
  for (const s of Object.keys(after.stats) as (keyof typeof after.stats)[]) after.stats[s] = 55
  const labels = changes(before, after).map(c => c.label)
  for (const s of ['Happiness', 'Health', 'Smarts', 'Looks']) assert.ok(labels.includes(s), s)
  for (const s of ['Discipline', 'Karma', 'Stress']) assert.ok(!labels.includes(s), s)
  const quiet = structuredClone(before)
  quiet.stats.stress = 70
  quiet.stats.karma = 20
  assert.deepEqual(changes(before, quiet), [])
})

test('objectives never show a hidden number', () => {
  const edges: Record<string, ['min' | 'max', number]> = {stress: ['max', 49], discipline: ['min', 66], karma: ['min', 60]}
  const objectives = [...projectKits.flatMap(k => k.objectives), ...fieldPools.flatMap(f => f.objectives)]
  const hidden = objectives.filter(o => o.kind === 'stat' && o.stat && o.stat in edges)
  assert.ok(hidden.length >= 18, `${hidden.length} hidden-stat objectives`)
  for (const o of hidden) {
    assert.doesNotMatch(o.text, /\d/, o.text)
    const [side, value] = edges[o.stat!]
    assert.equal(o[side], value, o.text)
  }
})

test('a kind heart counts by karma words', () => {
  const goal = findGoal('kindness')!
  const l = createLife('Sam Rivera', 'Female', 'Canada')
  const at = (karma: number) => { l.stats.karma = karma; return goal.stage(l) }
  assert.deepEqual([at(59), at(60), at(74), at(75), at(89), at(90), at(92)], [0, 1, 1, 2, 2, 3, 3])
  l.stats.karma = 72
  assert.equal(goal.detail(l), 'Kind · Next: Well loved')
  l.stats.karma = 95
  assert.doesNotMatch(goal.detail(l), /\d/)
})

test('an old save’s project bonus on a hidden stat moves to words', () => {
  const l = createLife('Sam Rivera', 'Female', 'Canada')
  l.age = 30
  startJob(l, 'Business')
  const old = structuredClone(l)
  const cases = [
    [{kind: 'stat', stat: 'stress', max: 45, text: 'Keep your cool: stress 45% or less'}, {stat: 'stress', max: 49, text: 'Keep your cool: stay steady or calmer'}],
    [{kind: 'stat', stat: 'discipline', min: 70, text: 'Not a cent out of place: discipline 70% or more'}, {stat: 'discipline', min: 66, text: 'Not a cent out of place: stay focused or better'}],
    [{kind: 'stat', stat: 'karma', min: 65, text: 'Unknown old line: karma 65% or more'}, {stat: 'karma', min: 60, text: 'Unknown old line: stay kind or better'}],
  ] as const
  for (const [before, after] of cases) {
    old.job!.project.bonus = {...before}
    const up = migrate({version: 10, active: l.id, lives: [structuredClone(old)], earned: ['birth']}) as {version: number; lives: Life[]}
    assert.equal(up.version, 11)
    assert.deepEqual(up.lives[0].job!.project.bonus, {kind: 'stat', ...after})
    assert.ok(validSave(up))
  }
  old.job!.project.bonus = {kind: 'stat', stat: 'smarts', min: 75, text: 'Out-think the other side: smarts 75% or more'}
  const up = migrate({version: 10, active: l.id, lives: [structuredClone(old)], earned: ['birth']}) as {lives: Life[]}
  assert.deepEqual(up.lives[0].job!.project.bonus, old.job!.project.bonus)
})
