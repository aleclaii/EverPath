import assert from 'node:assert/strict'
import test from 'node:test'
import {goals} from '../src/data/goals.ts'
import {available, findAction, interactions} from '../src/sim/actions/index.ts'
import {energyLeft, energyMax} from '../src/sim/energy.ts'
import {checkGoal, goalStage} from '../src/sim/goals.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {newcomer} from '../src/sim/people.ts'
import type {Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {startJob} from '../src/sim/work.ts'
import {advance} from '../src/sim/year.ts'
import {changes} from '../src/ui/outcome.ts'

function adult(age = 30): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  Object.assign(l, {age, pending: null, trait: 'Curious'})
  Object.assign(l.stats, {health: 80, stress: 30, happiness: 60, karma: 50})
  return l
}

const saveOf = (l: Life) => ({version: 11, active: l.id, lives: [l], earned: ['birth']})
const perform = (l: Life, id: string) => findAction(l, id)!.perform()

test('adults get an energy budget from their free time; children have none', () => {
  const l = adult()
  assert.equal(energyMax(l), 15)
  startJob(l, 'Business')
  assert.equal(energyMax(l), 9)
  l.trait = 'Ambitious'
  assert.equal(energyMax(l), 10)
  Object.assign(l.stats, {health: 30, stress: 80})
  assert.equal(energyMax(l), 6)
  l.family.push(newcomer(l, 'Child', 2), newcomer(l, 'Child', 4), newcomer(l, 'Child', 1))
  assert.equal(energyMax(l), 4, 'never below 4')
  assert.equal(energyMax(adult(12)), null)
})

test('each effective use of a limited action costs one energy; unlimited actions are free', () => {
  const l = adult()
  const before = energyLeft(l)!
  const limited = available(l, 'Activities').find(a => a.remaining === 3 && !a.reason && !a.cost)!
  limited.perform()
  assert.equal(energyLeft(l), before - 1)
  const friend = l.family.find(p => p.alive && p.role !== 'Friend')!
  interactions(l, friend).find(a => a.id === 'visit')!.perform()
  assert.equal(energyLeft(l), before - 2, 'interactions cost energy too')
  l.money = 50_000
  perform(l, 'buy-realestate-studio')
  assert.equal(energyLeft(l), before - 2, 'purchases are free')
})

test('out of energy, limited actions are locked until the next birthday', () => {
  const l = adult()
  const doable = () => available(l, 'Activities').filter(a => a.remaining > 0 && a.remaining !== Infinity && !a.cost && !a.reason)
  const free = new Set(doable().map(a => a.id))
  while (energyLeft(l)! > 0) doable()[0].perform()
  const locked = available(l, 'Activities').filter(a => free.has(a.id) && a.remaining > 0)
  assert.ok(locked.length)
  for (const a of locked) assert.match(a.reason, /out of energy/i)
  assert.throws(() => locked[0].perform())
  advance(l)
  l.pending = null
  assert.equal(energyLeft(l), energyMax(l))
})

test('children spend no energy', () => {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  Object.assign(l, {age: 10, pending: null})
  const a = available(l, 'Activities').find(a => a.remaining === 3 && !a.reason && !a.cost)!
  a.perform()
  assert.equal(energyLeft(l), null)
})

test('result cards show the energy an action used', () => {
  const l = adult()
  const before = structuredClone(l)
  available(l, 'Activities').find(a => a.remaining === 3 && !a.reason && !a.cost)!.perform()
  assert.ok(changes(before, l).some(c => c.label === 'Energy' && c.amount === '−1' && !c.good))
})

test('every life goal has a name, an emoji and three stages', () => {
  assert.ok(goals.length >= 8)
  assert.equal(new Set(goals.map(g => g.id)).size, goals.length)
  const l = adult()
  for (const g of goals) {
    assert.ok(g.name && g.emoji && g.description)
    assert.equal(g.stages.length, 3)
    const stage = g.stage(l)
    assert.ok(stage >= 0 && stage <= 3, g.id)
    assert.ok(g.detail(l))
  }
})

test('adults choose a life goal; children cannot yet', () => {
  assert.equal(findAction(adult(14), 'goal-wealth'), undefined)
  const l = adult()
  const before = energyLeft(l)
  perform(l, 'goal-wealth')
  assert.deepEqual(l.goal, {id: 'wealth', since: 30, best: 0})
  assert.equal(energyLeft(l), before, 'choosing a goal is free')
  assert.equal(findAction(l, 'pick-goal')!.name, 'Change your life goal')
})

test('goal progress is recorded once, never lost, and the last stage unlocks an achievement', () => {
  const l = adult()
  perform(l, 'goal-wealth')
  const happiness = l.stats.happiness
  l.money = 150_000
  checkGoal(l)
  assert.equal(l.goal!.best, 1)
  assert.equal(l.entries[0].category, 'Life goal')
  assert.ok(l.stats.happiness > happiness || l.stats.happiness === 100)
  const entries = l.entries.length
  checkGoal(l)
  assert.equal(l.entries.length, entries, 'no repeat entry')
  l.money = 0
  checkGoal(l)
  assert.equal(l.goal!.best, 1, 'progress is kept')
  l.money = 2_000_000
  checkGoal(l)
  assert.equal(l.goal!.best, 3)
  assert.ok(l.achievements.includes('dream'))
})

test('changing goals starts the new one from where you are', () => {
  const l = adult()
  l.money = 500_000
  perform(l, 'goal-fame')
  assert.equal(l.goal!.best, goalStage(l))
  perform(l, 'goal-wealth')
  assert.deepEqual(l.goal, {id: 'wealth', since: 30, best: 2})
})

test('turning 18 brings a reminder to choose a life goal', () => {
  const l = adult(17)
  advance(l)
  assert.equal(l.age, 18)
  assert.ok(l.entries.some(e => e.title === 'What do you want from life?'))
})

test('version 6 saves get an empty life goal; damaged goals are rejected', () => {
  const l = adult() as unknown as Record<string, unknown>
  const {goal: _goal, ...old} = l
  const upgraded = migrate({version: 6, active: l.id, lives: [old], earned: ['birth']}) as {version: number; lives: Life[]}
  assert.equal(upgraded.version, 11)
  assert.ok(validSave(upgraded))
  assert.equal(upgraded.lives[0].goal, null)
  const life = adult()
  life.goal = {id: 'wealth', since: 20, best: 1}
  assert.ok(validSave(saveOf(life)))
  assert.equal(validSave(saveOf({...life, goal: {id: 'nonsense', since: 20, best: 1}})), false)
  assert.equal(validSave(saveOf({...life, goal: {id: 'wealth', since: 20, best: 7}})), false)
})
