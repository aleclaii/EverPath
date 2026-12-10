import assert from 'node:assert/strict'
import test from 'node:test'
import {traits} from '../src/data/people.ts'
import type {InteractionEntry, Weights} from '../src/data/interactions/types.ts'
import {bandOf, catalogActions, landing, strength} from '../src/sim/interact.ts'
import {createLife} from '../src/sim/life.ts'
import {newcomer} from '../src/sim/people.ts'
import {startJob} from '../src/sim/work.ts'
import {statNames, type Role} from '../src/sim/types.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

/** A player and a person with every input at the middle: stats 50, bond 50, happiness 50, different personalities. */
function neutral() {
  const l = createLife('Test Scorer', 'Female', 'United States', 'Portland')
  l.age = 30
  l.trait = 'Patient'
  for (const s of statNames) l.stats[s] = 50
  const p = newcomer(l, 'Friend', 30)
  p.trait = 'Curious'
  p.bond = 50
  p.stats.happiness = 50
  p.memories = []
  l.family.push(p)
  return {l, p}
}

const entry = (score: Weights, tone: InteractionEntry['tone'] = 'warm'): InteractionEntry =>
  ({id: 'test', emoji: '🧪', name: 'Test', description: 'A test.', group: 'Relationships', tone, score, bond: 5})

test('strength follows the bar', () => {
  assert.equal(strength(0, 'warm'), -0.3)
  assert.equal(strength(30, 'warm'), 0.5)
  assert.equal(strength(75, 'warm'), 1)
  assert.ok(Math.abs(strength(100, 'warm') - 1.3) < 1e-9)
  assert.equal(strength(60, 'hostile'), 0.8)
})

test('bands split at 40 and 75', () => {
  assert.equal(bandOf(39), 'low')
  assert.equal(bandOf(40), 'middle')
  assert.equal(bandOf(74), 'middle')
  assert.equal(bandOf(75), 'high')
})

test('landing starts at 50 and adds weighted inputs', () => {
  withRandom(0.5, () => {
    const {l, p} = neutral()
    assert.equal(landing(l, p, entry({})), 50)
    l.stats.looks = 100
    assert.equal(landing(l, p, entry({looks: 20})), 70)
    l.stats.looks = 0
    assert.equal(landing(l, p, entry({looks: 20})), 30)
    l.stats.looks = 50
    p.trait = 'Outgoing'
    assert.equal(landing(l, p, entry({traits: {Outgoing: 8}})), 58)
    p.trait = 'Curious'
    p.love = {status: 'dating', partner: 'Someone Else'}
    assert.equal(landing(l, p, entry({taken: -15})), 35)
  })
})

test('a remembered fight weighs on warm scores and fades as the bond recovers', () => {
  withRandom(0.5, () => {
    const {l, p} = neutral()
    p.memories = ['fought']
    p.bond = 20
    assert.equal(landing(l, p, entry({})), 28)
    p.bond = 80
    assert.equal(landing(l, p, entry({})), 52)
  })
})

test('scores stay whole numbers from 0 to 100 at the extremes', () => {
  const statKeys = ['looks', 'smarts', 'karma', 'discipline', 'stress', 'health'] as const
  for (const sign of [1, -1]) {
    const w: Weights = {bond: 30 * sign, mood: 30 * sign, taken: 30 * sign, spread: 40,
      traits: Object.fromEntries(traits.map(t => [t, 30 * sign])), memories: {fought: 30 * sign, helped: 30 * sign},
      extra: () => 50 * sign}
    for (const k of statKeys) w[k] = 30 * sign
    for (const tone of ['warm', 'hostile'] as const) {
      for (const stat of [0, 100]) for (const bond of [0, 100]) for (const mood of [0, 100]) for (const trait of traits) {
        for (const r of [0, 0.999]) {
          const {l, p} = neutral()
          for (const s of statNames) l.stats[s] = stat
          p.bond = bond
          p.stats.happiness = mood
          p.trait = trait
          p.memories = ['fought', 'helped']
          p.love = {status: 'married', partner: 'Someone Else'}
          const score = withRandom(r, () => landing(l, p, entry(w, tone)))
          assert.ok(Number.isInteger(score) && score >= 0 && score <= 100, `${score}`)
        }
      }
    }
  }
})

const roles: Role[] = ['Mother', 'Father', 'Parent', 'Grandparent', 'Great-grandparent', 'Aunt', 'Cousin', 'Sibling', 'Niece or nephew',
  'Partner', 'Spouse', 'Former partner', 'Child', 'Grandchild', 'Friend', 'Colleague', 'Boss', 'Stepparent', 'Stepsibling', 'Half-sibling',
  'Uncle', 'Classmate', 'Clubmate', 'Teacher']

test('the catalog offers each id once on every page', () => {
  for (const age of [10, 30]) {
    const l = createLife('Test Catalog', 'Female', 'United States', 'Portland')
    l.age = age
    l.money = 1e6
    if (age >= 18) startJob(l, 'Entertainment')
    for (const role of roles) {
      const p = newcomer(l, role, Math.max(1, age))
      if (role === 'Colleague' || role === 'Boss') p.groups = ['work']
      if (role === 'Classmate' || role === 'Teacher') p.groups = ['class']
      l.family.push(p)
    }
    for (const p of l.family) {
      const actions = catalogActions(l, p)
      const ids = actions.map(a => a.id)
      assert.deepEqual(ids, [...new Set(ids)], `${p.role} at ${age}`)
      for (const a of actions) {
        assert.ok(a.emoji, a.id)
        assert.ok(a.name.trim(), a.id)
      }
    }
  }
})
