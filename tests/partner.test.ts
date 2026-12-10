import assert from 'node:assert/strict'
import test from 'node:test'
import {interactions} from '../src/sim/actions/relationships.ts'
import {clearBars} from '../src/sim/bars.ts'
import {createLife} from '../src/sim/life.ts'
import {newcomer} from '../src/sim/people.ts'
import {togetherSince} from '../src/sim/romance.ts'
import {addTimeline} from '../src/sim/sheet.ts'
import {statNames, type Life, type Person, type Role} from '../src/sim/types.ts'
import {startJob} from '../src/sim/work.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

/** A single adult and a partner, every input at 50 so the numbers are known. Their personalities differ. */
function setup(role: Role = 'Partner') {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  Object.assign(l, {age: 30, trait: 'Curious', money: 10000})
  for (const s of statNames) l.stats[s] = 50
  const p = newcomer(l, role, 30)
  Object.assign(p, {bond: 50, trait: 'Patient', memories: [], love: {status: 'dating', partner: l.name}})
  for (const s of statNames) p.stats[s] = 50
  l.family.push(p)
  clearBars()
  return {l, p}
}

const find = (l: Life, p: Person, id: string) => interactions(l, p).find(a => a.id === id)
function press(l: Life, p: Person, id: string, random = 0.5) {
  l.thisYear = []
  const a = find(l, p, id)
  assert.ok(a, `${id} is offered`)
  assert.equal(a.reason, '', `${id} is open`)
  return withRandom(random, () => a.perform())
}

test('a proposal lands with a strong bond and fails with a weak one; money only on yes', () => {
  // Score = 50 + 40 * (bond - 50) / 50. Bond 95 gives 86 (high).
  const yes = setup()
  yes.p.bond = 95
  press(yes.l, yes.p, 'marry')
  assert.equal(yes.p.role, 'Spouse')
  assert.equal(yes.p.marriedAt, 30)
  assert.equal(yes.l.money, 9900)

  // Bond 10 gives 18 (low): no money, their bond drops 8, and they remember being turned down.
  const no = setup()
  no.p.bond = 10
  press(no.l, no.p, 'marry')
  assert.equal(no.p.role, 'Partner')
  assert.equal(no.p.bond, 2)
  assert.equal(no.l.money, 10000)
  assert.ok(no.p.memories!.includes('turnedDown'))

  // Bond 50 gives 50 (middle): not yet, and nothing changes.
  const wait = setup()
  const text = press(wait.l, wait.p, 'marry')
  assert.equal(wait.p.role, 'Partner')
  assert.equal(wait.p.bond, 50)
  assert.equal(wait.l.money, 10000)
  assert.ok(!wait.p.memories!.includes('turnedDown'))
  assert.match(text, /not yet/i)

  // Locked under 100.
  const poor = setup()
  poor.l.money = 99
  assert.notEqual(find(poor.l, poor.p, 'marry')!.reason, '')
  // Spouses are not asked to propose again.
  assert.ok(!find(yes.l, yes.p, 'marry'))
})

test('eloping costs nothing and needs a bold bond', () => {
  // Score = 50 + 30 * (bond - 50) / 50 + 15 (Impulsive). Bond 100 gives 80.
  const {l, p} = setup()
  p.bond = 100
  p.trait = 'Impulsive'
  l.trait = 'Patient'
  press(l, p, 'elope')
  assert.equal(p.role, 'Spouse')
  assert.equal(p.marriedAt, 30)
  assert.equal(l.money, 10000)
  // Bond 10 gives 26 (low): their bond drops 5.
  const no = setup()
  no.p.bond = 10
  press(no.l, no.p, 'elope')
  assert.equal(no.p.role, 'Partner')
  assert.equal(no.p.bond, 5)
})

test('talking about children: a baby on a yes, a disagreement on a no', () => {
  // Score = 50 + 25 * (bond - 50) / 50. Bond 100 gives 75 (high).
  const yes = setup()
  yes.p.bond = 100
  const people = yes.l.family.length
  const happiness = yes.l.stats.happiness
  const stress = yes.l.stats.stress
  press(yes.l, yes.p, 'baby')
  assert.equal(yes.l.family.length, people + 1)
  assert.equal(yes.l.family.at(-1)!.role, 'Child')
  assert.equal(yes.l.money, 9800)
  assert.ok(yes.l.stats.happiness > happiness)
  assert.ok(yes.l.stats.stress > stress)

  // Bond 10 gives 30 (low): no baby, their bond drops 6.
  const no = setup()
  no.p.bond = 10
  const size = no.l.family.length
  press(no.l, no.p, 'baby')
  assert.equal(no.l.family.length, size)
  assert.equal(no.p.bond, 4)
  assert.equal(no.l.money, 10000)

  // Bond 50 gives 50 (middle): not yet.
  const wait = setup()
  press(wait.l, wait.p, 'baby')
  assert.equal(wait.l.family.length, size)
  assert.equal(wait.p.bond, 50)

  const poor = setup()
  poor.l.money = 150
  assert.match(find(poor.l, poor.p, 'baby')!.reason, /need/)
})

test('anniversaries come after the first year together', () => {
  const {l, p} = setup()
  addTimeline(p, {age: p.age, emoji: '💞', text: 'Started dating you'})
  assert.equal(togetherSince(l, p), 0)
  assert.ok(!find(l, p, 'anniversary'))
  p.age += 1
  assert.equal(togetherSince(l, p), 1)
  assert.ok(find(l, p, 'anniversary'))

  // No record at all counts as a year or more.
  const old = setup()
  assert.equal(togetherSince(old.l, old.p), null)
  assert.ok(find(old.l, old.p, 'anniversary'))

  // A spouse counts from the wedding.
  const wed = setup('Spouse')
  wed.p.marriedAt = 30
  assert.equal(togetherSince(wed.l, wed.p), 0)
  assert.ok(!find(wed.l, wed.p, 'anniversary'))
  wed.p.marriedAt = 27
  assert.equal(togetherSince(wed.l, wed.p), 3)
  assert.ok(find(wed.l, wed.p, 'anniversary'))
})

test('checking a phone can reveal a clue or get you caught', () => {
  // Score = 50 + 10 * (smarts - 50) / 50 + 10 each from bond, their mood and low stress, -8 for Curious.
  const high = setup()
  Object.assign(high.l.stats, {smarts: 100, stress: 0})
  Object.assign(high.p, {bond: 100})
  high.p.stats.happiness = 100
  assert.ok(high.p.agenda)
  press(high.l, high.p, 'snoop')
  assert.equal(high.p.known, 1)
  assert.equal(high.p.bond, 100)
  assert.ok(!high.p.memories!.includes('snooped'))

  // Smarts 0 and a shared Curious personality: 50 - 10 + 4 - 8 = 36 (low). Caught: bond -15.
  const low = setup()
  low.l.stats.smarts = 0
  low.p.trait = 'Curious'
  press(low.l, low.p, 'snoop')
  assert.equal(low.p.bond, 35)
  assert.ok(low.p.memories!.includes('snooped'))

  // Middle: nothing happens.
  const mid = setup()
  press(mid.l, mid.p, 'snoop')
  assert.equal(mid.p.bond, 50)
  assert.equal(mid.p.known, 0)
})

test('an ex can come back', () => {
  // Score = 50 + 30 * (bond - 50) / 50. Bond 100 gives 80 (high).
  const {l, p} = setup('Former partner')
  p.bond = 100
  const people = l.family.length
  press(l, p, 'win-back')
  assert.equal(p.role, 'Partner')
  assert.deepEqual(p.love, {status: 'dating', partner: l.name})
  assert.equal(p.timeline.at(-1)!.text, 'Started dating you')
  assert.equal(l.family.length, people)

  // Bond 50 (middle): their bond rises 5.
  const mid = setup('Former partner')
  press(mid.l, mid.p, 'win-back')
  assert.equal(mid.p.role, 'Former partner')
  assert.equal(mid.p.bond, 55)

  // Bond 10 gives 26 (low): their bond drops 6 and they remember the rebuff.
  const low = setup('Former partner')
  low.p.bond = 10
  press(low.l, low.p, 'win-back')
  assert.equal(low.p.bond, 4)
  assert.ok(low.p.memories!.includes('rebuffed'))

  // Not offered when the player has someone else.
  const taken = setup('Former partner')
  taken.l.family.push(newcomer(taken.l, 'Partner', 30))
  assert.ok(!find(taken.l, taken.p, 'win-back'))
})

test('clearing the air with an ex can end an old fight', () => {
  // 50 + 10 (bond 100) + 10 (mood 100) + 0 stress ... pinned: bond 100, happiness 100, stress 0 gives 80 minus the fight's sting 0.
  const {l, p} = setup('Former partner')
  Object.assign(p, {bond: 100, memories: ['fought']})
  p.stats.happiness = 100
  l.stats.stress = 0
  press(l, p, 'clear-air')
  assert.ok(!p.memories!.includes('fought'))
})

test('couples get their own names and a partner can be asked for money', () => {
  const {l, p} = setup()
  assert.equal(find(l, p, 'visit')!.name, 'Spend the evening together')
  assert.equal(find(l, p, 'split')!.name, 'Break up')
  assert.ok(find(l, p, 'ask'))
  p.role = 'Spouse'
  assert.equal(find(l, p, 'split')!.name, 'Divorce')
  assert.ok(find(l, p, 'ask'))
  const friend = newcomer(l, 'Friend', 30)
  assert.equal(find(l, friend, 'visit')!.name, 'Spend time together')
})

test('counseling works best when things are bad, and giving money costs 5%', () => {
  const {l, p} = setup()
  p.bond = 20
  press(l, p, 'counseling')
  assert.ok(p.bond > 20)
  assert.equal(l.money, 9850)
  const gift = setup()
  gift.p.bond = 40
  press(gift.l, gift.p, 'give-money')
  assert.equal(gift.l.money, 9500)
  assert.ok(gift.p.bond > 40)
})

test('a partner who is also a coworker has one page with no repeats', () => {
  const {l, p} = setup()
  startJob(l, 'Entertainment')
  p.groups = ['work']
  const ids = interactions(l, p).map(a => a.id)
  assert.deepEqual(ids, [...new Set(ids)])
  assert.ok(ids.includes('make-love'))
  assert.ok(ids.includes('long-talk'))
})
