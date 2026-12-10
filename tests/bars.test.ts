import assert from 'node:assert/strict'
import test from 'node:test'
import {fight} from '../src/sim/fights.ts'
import {interactions} from '../src/sim/actions/relationships.ts'
import {clearBars, putBars, takeBars, type Bar} from '../src/sim/bars.ts'
import {createLife} from '../src/sim/life.ts'
import {newcomer} from '../src/sim/people.ts'
import {bondChange} from '../src/ui/outcome.ts'
import {boss, startJob} from '../src/sim/work.ts'
import type {Role} from '../src/sim/types.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

function arena(role: Role = 'Friend') {
  const l = createLife('Test Barrer', 'Female', 'United States', 'Portland')
  l.age = 30
  l.trait = 'Patient'
  l.skills = {}
  Object.assign(l.stats, {stress: 20, karma: 60, health: 80})
  const p = newcomer(l, role, 30)
  p.trait = 'Patient'
  p.bond = 60
  Object.assign(p.stats, {stress: 30, health: 80})
  l.family.push(p)
  return {l, p}
}

test('bars wait for the card and are read once', () => {
  clearBars()
  const b: Bar = {label: 'How it went', value: 70, tone: 'good'}
  putBars(b)
  assert.deepEqual(takeBars(), [b])
  assert.deepEqual(takeBars(), [])
})

test('a physical fight leaves one red Damage bar', () => {
  const {l, p} = arena()
  clearBars()
  const result = fight(l, p, 50)
  const bars = takeBars()
  assert.deepEqual(bars.map(b => [b.label, b.tone]), [['Damage', 'harm']])
  assert.equal(bars[0].value, result.damage)
})

test('every action clears stale bars before it runs', () => {
  const {l, p} = arena()
  putBars({label: 'Stale', value: 1, tone: 'good'})
  // The gift row lands on a bar of its own, so only the stale one must be gone.
  interactions(l, p).find(a => a.id === 'gift')!.perform()
  assert.deepEqual(takeBars().map(b => b.label), ['How it went'])
})

test('the card names a bond change, except the boss\'s', () => {
  const {l, p} = arena()
  const after = structuredClone(l)
  after.family.find(x => x.id === p.id)!.bond += 5
  assert.deepEqual(bondChange(l, after, p.id), {emoji: '❤️', label: 'Bond', amount: '+5', good: true})
  assert.equal(bondChange(l, structuredClone(l), p.id), null)
  const w = arena()
  startJob(w.l, 'Hospitality')
  const chief = boss(w.l)
  if (!chief) throw Error('no boss created')
  const grown = structuredClone(w.l)
  grown.family.find(x => x.id === chief.id)!.bond += 5
  assert.equal(bondChange(w.l, grown, chief.id), null)
})
