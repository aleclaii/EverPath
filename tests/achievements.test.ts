import assert from 'node:assert/strict'
import test from 'node:test'
import {achievements} from '../src/data/achievements.ts'
import {discover, mergeEarned} from '../src/sim/achievements.ts'
import {findAction, available} from '../src/sim/actions/index.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {newcomer} from '../src/sim/people.ts'
import type {Life, Person, Save} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {advance} from '../src/sim/year.ts'

function adult(age = 30): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  Object.assign(l, {age, pending: null, trait: 'Curious'})
  Object.assign(l.stats, {health: 80, stress: 30, happiness: 60, karma: 50})
  return l
}

const friends = (l: Life, n: number): Person[] => Array.from({length: n}, () => {
  const p = newcomer(l, 'Friend', 30)
  l.family.push(p)
  return p
})

test('goal stages are achievements', () => {
  assert.equal(achievements.filter(a => a.id.startsWith('goal-')).length, 27)
  const l = adult()
  l.money = 2_000_000
  discover(l)
  for (const n of [1, 2, 3]) assert.ok(l.achievements.includes(`goal-wealth-${n}`), `stage ${n}`)
  assert.ok(l.achievements.includes('dream'))
  const kindness = achievements.filter(a => a.id.startsWith('goal-kindness-'))
  assert.equal(kindness.length, 3)
  for (const a of kindness) assert.doesNotMatch(a.description, /\d/, a.id)
  for (const a of achievements.filter(a => a.id.startsWith('goal-'))) assert.ok(a.name.includes(': ') && a.emoji && a.description, a.id)
})

test('no life goal is left for the player', () => {
  for (const age of [18, 40]) {
    const l = adult(age)
    const ids = available(l, 'Activities').map(a => a.id)
    assert.ok(!ids.some(id => id.startsWith('goal-') || id === 'pick-goal'), `age ${age}`)
    assert.equal(findAction(l, 'pick-goal'), undefined)
    assert.equal(findAction(l, 'goal-wealth'), undefined)
  }
  const l = adult(17)
  advance(l)
  assert.equal(l.age, 18)
  assert.ok(!l.entries.some(e => e.title === 'What do you want from life?'))
})

test('helping people earns achievements; violence never does', () => {
  const l = adult()
  discover(l)
  assert.ok(!l.achievements.includes('confidant'))
  const [a, b, c] = friends(l, 3)
  a.confirmed = true
  discover(l)
  assert.ok(l.achievements.includes('confidant'))
  assert.ok(!l.achievements.includes('mind-reader'))
  for (const p of [a, b, c]) p.memories = ['helped', 'madeIt']
  discover(l)
  assert.ok(l.achievements.includes('patron'))
  assert.ok(l.achievements.includes('kingmaker'))
  assert.ok(!l.achievements.includes('benefactor'))

  const m = adult()
  const people = friends(m, 4)
  const before = achievements.map(x => x.unlocked(m))
  for (const p of people) p.memories = ['fought']
  people[0].alive = false
  people[1].alive = false
  // A fight or a death never unlocks anything. (A friend's death can only lower a count such as close friends.)
  const after = achievements.map(x => x.unlocked(m))
  assert.deepEqual(achievements.filter((x, i) => after[i] && !before[i]).map(x => x.id), [])
})

test('two matched people who married each other earn matchmaker', () => {
  const l = adult()
  const [a, b] = friends(l, 2)
  a.memories = ['matched']
  b.memories = ['matched']
  a.love = {status: 'married', partner: b.name}
  b.love = {status: 'married', partner: a.name}
  discover(l)
  assert.ok(l.achievements.includes('matchmaker'))
})

test('each life knows what it earned first', () => {
  const first = adult()
  const second = adult()
  const save: Save = {version: 12, active: first.id, lives: [first, second], earned: ['birth']}
  first.achievements.push('parent')
  mergeEarned(save)
  assert.deepEqual(first.newAchievements, ['parent'])
  assert.ok(save.earned.includes('parent'))
  save.active = second.id
  second.achievements.push('parent', 'nest')
  mergeEarned(save)
  assert.deepEqual(second.newAchievements, ['nest'])
  mergeEarned(save)
  assert.deepEqual(second.newAchievements, ['nest'], 'recording twice changes nothing')
})

test('an old goal turns into achievements', () => {
  const l = adult() as unknown as Record<string, unknown>
  delete l.newAchievements
  const old = {...l, goal: {id: 'wealth', since: 20, best: 3}}
  const up = migrate({version: 11, active: l.id, lives: [old], earned: ['birth']}) as Save
  const life = up.lives[0] as Life & {goal?: unknown}
  for (const id of ['goal-wealth-1', 'goal-wealth-2', 'goal-wealth-3', 'dream']) assert.ok(life.achievements.includes(id), id)
  assert.ok(!('goal' in life))
  assert.deepEqual(life.newAchievements, [])
  assert.ok(validSave(up))
  for (const id of ['goal-wealth-1', 'goal-wealth-2', 'goal-wealth-3', 'dream']) assert.ok(up.earned.includes(id), 'earned ' + id)
  mergeEarned(up)
  assert.deepEqual(up.lives[0].newAchievements, [], 'converted stages are not new')
  const none = migrate({version: 11, active: l.id, lives: [{...l, goal: {id: 'wealth', since: 20, best: 0}}], earned: ['birth']}) as {lives: Life[]}
  assert.ok(!none.lives[0].achievements.some(id => id.startsWith('goal-')))
  const nul = migrate({version: 11, active: l.id, lives: [{...l, goal: null}], earned: ['birth']}) as {lives: Life[]}
  assert.ok(!nul.lives[0].achievements.some(id => id.startsWith('goal-')))
})
