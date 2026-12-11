import assert from 'node:assert/strict'
import test from 'node:test'
import {available, findAction, interactions} from '../src/sim/actions/index.ts'
import {energyLeft, energyMax} from '../src/sim/energy.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {newcomer} from '../src/sim/people.ts'
import type {Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {startJob} from '../src/sim/work.ts'
import {advance} from '../src/sim/year.ts'
import {changes} from '../src/ui/outcome.ts'
import {stocked} from './stockHelper.ts'

function adult(age = 30): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  Object.assign(l, {age, pending: null, trait: 'Curious'})
  Object.assign(l.stats, {health: 80, stress: 30, happiness: 60, karma: 50})
  return l
}

const saveOf = (l: Life) => ({version: 13, active: l.id, lives: [l], earned: ['birth']})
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
  perform(l, stocked(l, 'realestate', 'studio', 75_000))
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
