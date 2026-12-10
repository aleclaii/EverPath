import assert from 'node:assert/strict'
import test from 'node:test'
import {intimacyLines} from '../src/data/intimacy.ts'
import {interactions} from '../src/sim/actions/relationships.ts'
import {clearBars, takeBars} from '../src/sim/bars.ts'
import {acceptCandidate, meetCandidate} from '../src/sim/dating.ts'
import {intimacy} from '../src/sim/intimacy.ts'
import {createLife} from '../src/sim/life.ts'
import {givenOf} from '../src/sim/naming.ts'
import {newcomer} from '../src/sim/people.ts'
import {statNames, type Life, type Person} from '../src/sim/types.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

/** A single adult and a partner, every input at 50 so the numbers are known. */
function setup(role: 'Partner' | 'Spouse' = 'Partner', theirAge = 30) {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  Object.assign(l, {age: 30, trait: 'Curious', money: 10000})
  for (const s of statNames) l.stats[s] = 50
  const p = newcomer(l, role, theirAge)
  Object.assign(p, {bond: 50, trait: 'Patient', love: {status: 'dating', partner: l.name}})
  for (const s of statNames) p.stats[s] = 50
  l.family.push(p)
  clearBars()
  return {l, p}
}

const find = (l: Life, p: Person, id: string) => interactions(l, p).find(a => a.id === id)
const love = (l: Life, p: Person, random = 0.5) => {
  l.thisYear = []
  const a = find(l, p, 'make-love')
  assert.ok(a)
  return withRandom(random, () => a.perform())
}

test('a hookup shows two green bars, yours and theirs', () => {
  const {l} = setup()
  l.family = []
  const p = withRandom(0.5, () => meetCandidate(l, 'hookup'))
  withRandom(0.5, () => acceptCandidate(l))
  assert.deepEqual(takeBars().map(b => [b.label, b.tone]), [['You', 'good'], [givenOf(p), 'good']])
})

test('make love shows both bars and moves the bond with theirs', () => {
  const {l, p} = setup()
  // them = 50 + 0.3 * 50 (looks 100) + 0.15 * 20 (happiness 70) + 0.2 * 20 (bond 70) + 8 (Introverted partner) = 80
  Object.assign(p, {bond: 70, trait: 'Introverted'})
  l.stats.looks = 100
  p.stats.happiness = 70
  const text = love(l, p)
  const bars = takeBars()
  assert.equal(bars[1].value, 80)
  assert.equal(bars[1].label, givenOf(p))
  assert.equal(p.bond, 77) // 70 + round(40 / 6)
  assert.ok(text.length > 10)
})

test('how much you enjoy it follows your health, stress and their looks', () => {
  const {l, p} = setup()
  // you = 50 + 0.2 * 30 (health 80) - 0.2 * (-30) (stress 20) + 0.3 * 30 (looks 80) + 0.2 * 20 (bond 70) = 75
  Object.assign(l.stats, {health: 80, stress: 20, happiness: 50})
  p.stats.looks = 80
  p.bond = 70
  love(l, p)
  assert.equal(takeBars()[0].value, 75)
  // Happiness: +2 for any interaction, then + round(75 / 12) = 6. Stress: - round(75 / 15) = 5, halved at stress 20 and truncated to 2.
  assert.equal(l.stats.happiness, 58)
  assert.equal(l.stats.stress, 18)
})

test('an introvert enjoys a stranger less and a long-term partner more', () => {
  const score = (closeness: 'stranger' | 'partner') => {
    const {l, p} = setup()
    p.trait = 'Introverted'
    withRandom(0.5, () => intimacy(l, p, closeness))
    return takeBars()[1].value
  }
  assert.equal(score('stranger'), 40)
  assert.equal(score('partner'), 58)
})

test('a hookup with a partner at home still risks an affair', () => {
  const {l, p} = setup()
  p.bond = 80
  l.family = [p]
  const fling = withRandom(0.5, () => meetCandidate(l, 'hookup'))
  withRandom(0, () => acceptCandidate(l))
  assert.equal(p.bond, 45)
  assert.ok(!l.family.some(q => q.id === fling.id))
})

test('make love is for adult couples only', () => {
  const {l, p} = setup()
  assert.ok(find(l, p, 'make-love'))
  const spouse = setup('Spouse')
  assert.ok(find(spouse.l, spouse.p, 'make-love'))
  const teen = setup('Partner', 16)
  teen.l.age = 16
  assert.ok(!find(teen.l, teen.p, 'make-love'))
  const young = setup()
  young.p.age = 17
  assert.ok(!find(young.l, young.p, 'make-love'))
})

test('every pool has at least three lines', () => {
  for (const pool of Object.values(intimacyLines)) assert.ok(pool.length >= 3)
})
