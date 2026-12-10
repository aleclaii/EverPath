import assert from 'node:assert/strict'
import test from 'node:test'
import {motives} from '../src/data/agendas/index.ts'
import {agendaLine, aimOf, fillPerson} from '../src/sim/agenda.ts'
import {interactions} from '../src/sim/actions/relationships.ts'
import {createLife} from '../src/sim/life.ts'
import {repayLoan} from '../src/sim/loans.ts'
import {newcomer} from '../src/sim/people.ts'
import {personYear} from '../src/sim/peopleYear.ts'
import type {Agenda, Life, Person} from '../src/sim/types.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

function setup(age = 30) {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  l.age = 30
  l.stats.karma = 50
  l.money = 10000
  const p = newcomer(l, 'Friend', age)
  p.bond = 60
  p.trait = 'Outgoing'
  p.stats.happiness = 60
  l.family.push(p)
  return {l, p}
}

const withAim = (p: Person, aim: string, extra: Partial<Agenda> = {}) => {
  p.agenda = {aim, motive: motives[0].id, progress: 0, drive: 60, since: p.age, ...extra}
  p.known = 0
  p.confirmed = false
}

const find = (l: Life, p: Person, id: string) => interactions(l, p).find(a => a.id === id)
const use = (l: Life, p: Person, id: string) => {
  l.thisYear = []
  const a = find(l, p, id)
  assert.ok(a, id)
  return a.perform()
}

test('state gates interactions', () => {
  const {l, p} = setup()
  p.stats.happiness = 60
  assert.equal(find(l, p, 'comfort'), undefined)
  p.stats.happiness = 40
  assert.ok(find(l, p, 'comfort'))
  p.news = 0
  assert.equal(find(l, p, 'celebrate'), undefined)
  p.news = l.birthYear + l.age
  assert.ok(find(l, p, 'celebrate'))
})

test('asking about plans finds clues, then confirms', () => {
  const {l, p} = setup()
  withAim(p, 'fame')
  const aim = aimOf(p)!
  const seen = new Set<string>()
  withRandom(0, () => {
    for (let n = 0; n < 3; n++) seen.add(use(l, p, 'plans'))
  })
  assert.equal(seen.size, 3)
  assert.ok(p.confirmed)
  assert.equal(p.known, 3)
  assert.ok(l.entries[0].text.includes(fillPerson(aim.confirmed, p)))
  assert.ok(l.entries[0].text.includes(agendaLine(p)))
  // A heart-to-heart at a strong bond confirms at once.
  const q = newcomer(l, 'Friend', 30)
  q.bond = 75
  q.trait = 'Outgoing'
  l.family.push(q)
  withAim(q, 'fame')
  withRandom(0, () => use(l, q, 'plans'))
  assert.ok(q.confirmed)
  // An introverted person needs a strong bond to open up at all.
  const r = newcomer(l, 'Friend', 30)
  r.bond = 65
  r.trait = 'Introverted'
  l.family.push(r)
  withAim(r, 'fame')
  withRandom(0, () => use(l, r, 'plans'))
  assert.equal(r.known, 0)
})

test('asking a child about plans gives a plain answer, never an error', () => {
  const {l, p} = setup(9)
  p.agenda = null
  const text = withRandom(0, () => use(l, p, 'plans'))
  assert.ok(text.length > 0)
})

test("nothing names the agenda before it's confirmed", () => {
  for (const roll of [0, 0.5, 0.99]) {
    for (const bond of [30, 60, 90]) {
      const {l, p} = setup()
      p.bond = bond
      withAim(p, 'fame')
      p.stats.happiness = 30
      p.news = l.birthYear + l.age
      const confirmed = fillPerson(aimOf(p)!.confirmed, p)
      withRandom(roll, () => {
        for (const a of interactions(l, p)) {
          if (p.confirmed) break
          // Each interaction starts from the same person: still in touch, same bond, same mood.
          l.thisYear = []
          l.money = 10000
          p.contact = true
          p.bond = bond
          p.stats.happiness = 30
          const again = find(l, p, a.id)
          if (!again) continue
          const text = again.perform()
          if (!p.confirmed) assert.ok(!text.includes(confirmed), `${a.id}: ${text}`)
        }
      })
    }
  }
})

test('lending can be repaid, late or never', () => {
  const repaid = (trait: string, wealth: number) => {
    let n = 0
    for (let i = 0; i < 200; i++) {
      const {l, p} = setup()
      p.trait = trait
      p.wealth = wealth
      const before = l.money
      use(l, p, 'lend')
      assert.ok(l.money < before)
      assert.ok(p.memories?.some(m => m.startsWith('owes:')))
      for (let y = 0; y < 3; y++) repayLoan(l, p)
      if (!p.memories?.some(m => m.startsWith('owes:'))) n++
    }
    return n
  }
  const patient = repaid('Patient', 4)
  const impulsive = repaid('Impulsive', 0)
  assert.ok(patient > impulsive, `${patient} vs ${impulsive}`)
  assert.ok(impulsive < 200)
})

test('confiding and seeing their life give clues', () => {
  const {l, p} = setup()
  p.bond = 65
  p.stats.karma = 50
  withAim(p, 'fame')
  use(l, p, 'confide')
  assert.equal(p.known, 1)
  // Starting a job on the aim's track gives one clue, once.
  const q = newcomer(l, 'Friend', 30)
  l.family.push(q)
  withAim(q, 'career-technology')
  q.degree = 'University'
  q.stats.smarts = 95
  let years = 0
  for (; years < 300 && !q.memories?.includes('clued'); years++) {
    q.career = null
    q.status = 'looking'
    personYear(l, q, [])
    if (q.agenda?.aim !== 'career-technology') withAim(q, 'career-technology')
  }
  assert.ok(q.memories?.includes('clued'))
  assert.equal(q.known, 1)
  const entries = l.entries.length
  for (let y = 0; y < 40; y++) {
    q.career = null
    q.status = 'looking'
    personYear(l, q, [])
    if (q.agenda?.aim !== 'career-technology') break
  }
  assert.equal(q.known, q.agenda?.aim === 'career-technology' ? 1 : q.known)
  assert.ok(l.entries.length >= entries)
})

test('introducing two people can start a romance', () => {
  const {l, p} = setup()
  const q = newcomer(l, 'Friend', 29)
  for (const o of l.family) o.bond = 10
  q.bond = 50
  l.family.push(q)
  for (const x of [p, q]) {
    x.love = {status: 'single'}
    x.timeline = []
  }
  withRandom(0, () => use(l, p, 'introduce'))
  assert.equal(p.love.status, 'dating')
  assert.equal(q.love.status, 'dating')
  assert.equal(p.love.partner, q.name)
  assert.equal(q.love.partner, p.name)
  assert.equal(p.timeline.length, 1)
  assert.equal(q.timeline.length, 1)
  assert.ok(p.memories?.includes('matched') && q.memories?.includes('matched'))
})

test('introducing never starts a romance between relatives or with the player’s partner', () => {
  for (const role of ['Mother', 'Sibling', 'Cousin', 'Aunt', 'Child', 'Stepsibling', 'Partner', 'Former partner'] as const) {
    const {l, p} = setup()
    const q = newcomer(l, role, 29)
    for (const o of l.family) o.bond = 10
    q.bond = 50
    l.family.push(q)
    for (const x of [p, q]) {
      x.love = {status: 'single'}
      x.timeline = []
    }
    withRandom(0, () => use(l, p, 'introduce'))
    assert.notEqual(p.love.status, 'dating', role)
    assert.notEqual(q.love.status, 'dating', role)
    assert.ok(!p.memories?.includes('matched'), role)
  }
})
