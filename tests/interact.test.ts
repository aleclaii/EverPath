import assert from 'node:assert/strict'
import test from 'node:test'
import {traits} from '../src/data/people.ts'
import {catalog} from '../src/data/interactions/index.ts'
import type {InteractionEntry, Weights} from '../src/data/interactions/types.ts'
import {fillPerson} from '../src/sim/agenda.ts'
import {clearBars, takeBars} from '../src/sim/bars.ts'
import {bandOf, catalogActions, groupOrder, landing, strength} from '../src/sim/interact.ts'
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

/** Presses one catalog action on the person, with a fresh yearly count. */
function press(l: ReturnType<typeof neutral>['l'], p: ReturnType<typeof neutral>['p'], id: string, random: number) {
  l.thisYear = []
  clearBars()
  const action = catalogActions(l, p).find(a => a.id === id)
  assert.ok(action, id)
  return withRandom(random, () => action.perform())
}

test('a warm interaction that lands badly costs a little bond and a great one gives more', () => {
  // Score 2: 50, less 8 for a bond of 10, 10 for a gloomy friend, 10 for a stressed player and 20 for the spread.
  // strength -0.2467, so 9 * -0.2467 rounds to -2.
  const bad = neutral()
  bad.p.bond = 10
  bad.p.stats.happiness = 0
  bad.l.stats.stress = 100
  press(bad.l, bad.p, 'visit', 0)
  assert.equal(takeBars()[0].value, 2)
  assert.equal(bad.p.bond, 8)
  // Score 96: 50 plus 6, 10 and 10 for the bond, mood and calm, and 20 for the spread. strength 1.252, so 9 * 1.252 rounds to 11.
  const good = neutral()
  good.p.bond = 80
  good.p.stats.happiness = 100
  good.l.stats.stress = 0
  press(good.l, good.p, 'visit', 0.999)
  assert.equal(takeBars()[0].value, 96)
  assert.equal(good.p.bond, 91)
})

test('a hostile interaction hits harder with a higher bar', () => {
  // Scores 30 and 70: strength 0.4 and 0.9333, so -12 becomes -5 (-4.8) and -11 (-11.2).
  const low = neutral()
  const high = neutral()
  press(low.l, low.p, 'argue', 0)
  press(high.l, high.p, 'argue', 0.999)
  assert.equal(low.p.bond, 45)
  assert.equal(high.p.bond, 39)
  assert.ok(high.l.stats.stress < low.l.stats.stress)
})

test('an apology that lands well clears a fight', () => {
  // A full bond leaves no sting: 50 plus 10 for the bond and 20 for the spread is 80, a high bar.
  const {l, p} = neutral()
  p.bond = 100
  p.memories = ['fought']
  press(l, p, 'apologize', 0)
  assert.ok(p.memories.includes('fought'))
  press(l, p, 'apologize', 0.999)
  assert.ok(!p.memories.includes('fought'))
})

test('gossip reaches the other person only when it lands badly', () => {
  const {l, p} = neutral()
  const other = newcomer(l, 'Friend', 30)
  other.bond = 99
  for (const x of l.family) if (x !== p && x !== other) x.bond = 0
  l.family.push(other)
  press(l, p, 'gossip', 0.999)
  assert.equal(other.bond, 99)
  press(l, p, 'gossip', 0)
  assert.equal(other.bond, 93)
})

test('the bar goes to the card', () => {
  const {l, p} = neutral()
  press(l, p, 'visit', 0.5)
  assert.deepEqual(takeBars(), [{label: 'How it went', value: 50, tone: 'good'}])
  const q = neutral()
  press(q.l, q.p, 'argue', 0.5)
  assert.deepEqual(takeBars(), [{label: 'How hard it hit', value: 50, tone: 'harm'}])
})

test('compliments please Outgoing people more than Introverted ones', () => {
  const out = neutral()
  const shy = neutral()
  out.p.trait = 'Outgoing'
  shy.p.trait = 'Introverted'
  press(out.l, out.p, 'compliment', 0.5)
  const a = takeBars()[0].value
  press(shy.l, shy.p, 'compliment', 0.5)
  const b = takeBars()[0].value
  assert.equal(a, 58)
  assert.equal(b, 46)
  assert.equal(a - b, 12)
})

test('an insult relieves stress and hurts more the harder it hits', () => {
  const run = (random: number) => {
    const {l, p} = neutral()
    l.stats.stress = 50
    press(l, p, 'insult', random)
    return {bond: p.bond, stress: l.stats.stress, bar: takeBars()[0].value}
  }
  // Scores 30, 50 and 70 give 14 times 0.4, 0.667 and 0.933, and the same share of 8 for stress.
  const soft = run(0)
  const mid = run(0.5)
  const hard = run(0.999)
  assert.deepEqual([soft.bar, mid.bar, hard.bar], [30, 50, 70])
  assert.deepEqual([soft.bond, mid.bond, hard.bond], [44, 41, 37])
  assert.deepEqual([soft.stress, mid.stress, hard.stress], [47, 45, 43])
})

test('brushing off and insulting need some age on both sides', () => {
  const offered = (playerAge: number, personAge: number) => {
    const {l, p} = neutral()
    l.age = playerAge
    p.age = personAge
    return ['brush-off', 'insult', 'compliment'].map(id => !!catalogActions(l, p).find(a => a.id === id))
  }
  assert.deepEqual(offered(7, 30), [false, false, true])
  assert.deepEqual(offered(8, 4), [false, false, true])
  assert.deepEqual(offered(8, 5), [true, true, true])
  assert.deepEqual(offered(3, 30), [false, false, false])
  assert.deepEqual(offered(4, 30), [false, false, true])
})

test('romance comes after the everyday relationship set on a page, before dreams and conflict', () => {
  assert.deepEqual(groupOrder, ['Work', 'Love life', 'Family', 'School', 'Relationships', 'Romance', 'Their dream', 'Conflict'])
  const {l, p} = neutral()
  const ids = catalogActions(l, p).map(a => a.id)
  assert.ok(ids.includes('flirt'))
  assert.ok(ids.indexOf('visit') < ids.indexOf('flirt'), ids.join(' '))
  assert.ok(ids.indexOf('flirt') < ids.indexOf('argue'), ids.join(' '))
})

test('neither argue nor insult is strictly better: insult hurts more and relieves more', () => {
  const run = (id: string) => {
    const {l, p} = neutral()
    l.stats.stress = 50
    press(l, p, id, 0.5)
    return {bond: p.bond, stress: l.stats.stress, bar: takeBars()[0].value}
  }
  const argue = run('argue')
  const insult = run('insult')
  // Both score 50 (strength 0.667): argue costs 8 bond and 4 stress, insult 9 bond and 5 stress.
  assert.equal(argue.bar, insult.bar)
  assert.deepEqual([argue.bond, argue.stress], [42, 46])
  assert.deepEqual([insult.bond, insult.stress], [41, 45])
  const [a, i] = ['argue', 'insult'].map(id => catalog.find(e => e.id === id)!)
  const cost = (e: InteractionEntry) => -(e.bond as number)
  const relief = (e: InteractionEntry) => -(e.effects?.stress ?? 0)
  assert.ok((cost(i) > cost(a)) === (relief(i) > relief(a)) && relief(i) !== relief(a), 'each wins one side')
})

test('compliments, pranks, teasing and secrets are not for newborns', () => {
  const offered = (role: Role, personAge: number) => {
    const {l, p} = neutral()
    l.age = 10
    p.role = role
    p.age = personAge
    return ['compliment', 'prank', 'tease', 'share-secret'].filter(id => catalogActions(l, p).some(a => a.id === id))
  }
  assert.deepEqual(offered('Sibling', 0), [])
  assert.deepEqual(offered('Sibling', 2), [])
  assert.deepEqual(offered('Sibling', 3), ['compliment'])
  assert.deepEqual(offered('Sibling', 5), ['compliment', 'prank', 'tease', 'share-secret'])
})

test('every toned entry with band texts has three, non-empty and with every slot filled', () => {
  const {p} = neutral()
  for (const e of catalog.filter(e => e.tone && e.texts)) {
    for (const band of ['low', 'middle', 'high'] as const) {
      const text = e.texts![band]
      assert.ok(text?.trim(), `${e.id} ${band}`)
      assert.doesNotMatch(fillPerson(text, p), /[{}]/, `${e.id} ${band}`)
    }
  }
})
