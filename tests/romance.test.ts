import assert from 'node:assert/strict'
import test from 'node:test'
import {interactions} from '../src/sim/actions/relationships.ts'
import {takeBars} from '../src/sim/bars.ts'
import {acceptCandidate, passCandidate} from '../src/sim/dating.ts'
import {createLife} from '../src/sim/life.ts'
import {givenOf} from '../src/sim/naming.ts'
import {inGroup, newcomer} from '../src/sim/people.ts'
import {romanceOk} from '../src/sim/romance.ts'
import {startClass} from '../src/sim/school.ts'
import {advance} from '../src/sim/year.ts'
import {startJob} from '../src/sim/work.ts'
import {statNames, type Life, type Person, type Role} from '../src/sim/types.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

/** A single adult and a single friend, every score input at 50 so the spread and stats are known. */
function setup(age = 30, theirAge = 30, role: Role = 'Friend') {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  Object.assign(l, {age, trait: 'Curious', money: 10000})
  for (const s of statNames) l.stats[s] = 50
  const p = newcomer(l, role, theirAge)
  Object.assign(p, {bond: 50, trait: 'Patient', love: {status: 'single'}})
  p.stats.happiness = 50
  l.family.push(p)
  return {l, p}
}

const find = (l: Life, p: Person, id: string) => interactions(l, p).find(a => a.id === id)
const offeredIds = (l: Life, p: Person) => interactions(l, p).map(a => a.id).filter(id => id === 'flirt' || id === 'seduce')
const use = (l: Life, p: Person, id: string, random = 0.5) => {
  l.thisYear = []
  const a = find(l, p, id)
  assert.ok(a, id)
  return withRandom(random, () => a.perform())
}

test('romance is never offered across the age line, in the family, or with a school teacher', () => {
  for (const [age, theirAge] of [[30, 17], [15, 18]] as const) {
    const {l, p} = setup(age, theirAge)
    assert.deepEqual(offeredIds(l, p), [], `${age} with ${theirAge}`)
  }
  for (const role of ['Mother', 'Sibling', 'Cousin', 'Stepsibling', 'Child'] as Role[]) {
    const {l, p} = setup(30, 30, role)
    assert.deepEqual(offeredIds(l, p), [], role)
  }
  const {l, p} = setup(20, 24, 'Teacher')
  assert.deepEqual(offeredIds(l, p), [])
})

test('romance is offered for a professor, teens close in age, after a fight and during a charge', () => {
  const prof = setup(20, 24, 'Teacher')
  prof.l.enrolled = 'University'
  Object.assign(prof.p, {occupation: 'Professor', groups: ['class']})
  assert.deepEqual(offeredIds(prof.l, prof.p), ['flirt', 'seduce'])
  const teens = setup(15, 16)
  assert.deepEqual(offeredIds(teens.l, teens.p), ['flirt'])
  const far = setup(15, 18)
  assert.deepEqual(offeredIds(far.l, far.p), [])
  const wide = setup(14, 17)
  assert.deepEqual(offeredIds(wide.l, wide.p), [])
  const fought = setup()
  fought.p.memories = ['fought']
  assert.ok(romanceOk(fought.l, fought.p))
  const charged = setup()
  charged.l.charge = 'assault' as Life['charge']
  assert.ok(romanceOk(charged.l, charged.p))
  assert.deepEqual(offeredIds(charged.l, charged.p), ['flirt', 'seduce'])
})

test('a professor stays a professor, and open to romance, year after year at university', () => {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  Object.assign(l, {age: 19, enrolled: 'University', major: 'Science', yearsLeft: 4})
  startClass(l, 'Professor')
  const prof = inGroup(l, 'class').find(p => p.role === 'Teacher')!
  Object.assign(prof, {age: 22, love: {status: 'single'}})
  prof.stats.health = 100
  for (let year = 0; year < 3; year++) {
    assert.equal(prof.occupation, 'Professor', `after ${year} age-ups`)
    assert.ok(romanceOk(l, prof), `romance at ${l.age} with ${prof.age}`)
    advance(l)
    l.pending = null
    l.moments = []
    l.alive = true
    assert.ok(prof.alive && l.enrolled)
  }
})

test('a former school teacher, or one kept from a past class, is never a romance and gets no class interactions', () => {
  const {l, p} = setup(20, 24, 'Teacher')
  Object.assign(p, {occupation: 'Professor', groups: ['club:chess']})
  l.enrolled = 'University'
  assert.equal(romanceOk(l, p), false)
  const ids = interactions(l, p).map(a => a.id)
  for (const id of ['flirt', 'seduce', 'clown', 'butter-up', 'extra-help']) assert.ok(!ids.includes(id), id)
})

test('romance is never offered to someone dead or out of contact', () => {
  const dead = setup()
  dead.p.alive = false
  assert.equal(romanceOk(dead.l, dead.p), false)
  const away = setup()
  away.p.contact = false
  assert.equal(romanceOk(away.l, away.p), false)
})

test('seduce is for adults only', () => {
  const {l, p} = setup(16, 16)
  assert.ok(romanceOk(l, p))
  assert.ok(find(l, p, 'flirt'))
  assert.equal(find(l, p, 'seduce'), undefined)
})

test('looks make a flirt land better', () => {
  const bar = (looks: number) => {
    const {l, p} = setup()
    l.stats.looks = looks
    use(l, p, 'flirt')
    return takeBars()[0].value
  }
  assert.equal(bar(90), 70)
  assert.equal(bar(20), 35)
})

test('being taken makes a flirt land worse', () => {
  const bar = (taken: boolean) => {
    const {l, p} = setup()
    if (taken) p.love = {status: 'dating', partner: 'Somebody Else'}
    use(l, p, 'flirt')
    return takeBars()[0].value
  }
  assert.equal(bar(false), 50)
  assert.equal(bar(true), 35)
})

test('a flirt at 90 or more brings a hookup offer from that person', () => {
  const {l, p} = setup()
  Object.assign(p, {bond: 100, trait: 'Outgoing'})
  l.stats.looks = 100
  const size = l.family.length
  use(l, p, 'flirt')
  assert.equal(takeBars()[0].value, 98)
  assert.equal(l.candidate?.kind, 'hookup')
  assert.equal(l.candidate?.via, 'flirt')
  assert.equal(l.candidate?.person.id, p.id)
  assert.equal(l.family.length, size)
})

test('a teen\'s great flirt brings a date offer, never a hookup', () => {
  const {l, p} = setup(15, 15, 'Classmate')
  Object.assign(p, {bond: 100, trait: 'Outgoing'})
  l.stats.looks = 100
  use(l, p, 'flirt')
  assert.equal(l.candidate?.kind, 'date')
  assert.equal(l.candidate?.via, 'flirt')
  // Someone already taken brings nothing more.
  const taken = setup(15, 15, 'Classmate')
  Object.assign(taken.p, {bond: 100, trait: 'Outgoing', love: {status: 'dating', partner: 'Somebody Else'}})
  taken.l.stats.looks = 100
  use(taken.l, taken.p, 'flirt')
  assert.equal(taken.l.candidate, null)
})

test('a strong seduce between two single people who like each other brings a date offer; otherwise a hookup', () => {
  const strong = (bond: number, taken = false) => {
    const {l, p} = setup()
    Object.assign(p, {bond, trait: 'Impulsive'})
    if (taken) p.love = {status: 'dating', partner: 'Somebody Else'}
    l.stats.looks = 100
    use(l, p, 'seduce')
    return {l, p}
  }
  const date = strong(100)
  assert.equal(takeBars()[0].value, 100)
  assert.deepEqual([date.l.candidate?.kind, date.l.candidate?.via], ['date', 'seduce'])
  const lukewarm = strong(50)
  assert.equal(takeBars()[0].value, 90)
  assert.equal(lukewarm.l.candidate?.kind, 'hookup')
  const taken = strong(100, true)
  assert.equal(takeBars()[0].value, 80)
  assert.equal(taken.l.candidate?.kind, 'hookup')
})

test('a seduce that falls flat costs bond and is remembered', () => {
  const {l, p} = setup()
  p.trait = 'Introverted'
  l.stats.looks = 0
  use(l, p, 'seduce')
  assert.equal(takeBars()[0].value, 8)
  // 50, then -1 from the weak landing and -6 more.
  assert.equal(p.bond, 43)
  assert.ok(p.memories?.includes('rebuffed'))
  assert.equal(l.candidate, null)
})

test('accepting a known date makes them a partner in place', () => {
  const {l, p} = setup()
  Object.assign(p, {bond: 100, trait: 'Impulsive'})
  l.stats.looks = 100
  use(l, p, 'seduce')
  const size = l.family.length
  assert.ok(acceptCandidate(l))
  assert.equal(l.candidate, null)
  assert.equal(l.family.length, size)
  assert.equal(p.role, 'Partner')
  assert.deepEqual(p.love, {status: 'dating', partner: l.name})
  assert.ok(p.timeline.some(e => e.text === 'Started dating you'))
})

test('accepting a known hookup is remembered', () => {
  const {l, p} = setup()
  Object.assign(p, {bond: 100, trait: 'Outgoing'})
  l.stats.looks = 100
  use(l, p, 'flirt')
  acceptCandidate(l)
  assert.ok(p.memories?.includes('hookedUp'))
  assert.equal(p.role, 'Friend')
})

test('declining a seduce costs a little bond; declining a flirt costs none', () => {
  const s = setup()
  Object.assign(s.p, {bond: 100, trait: 'Impulsive'})
  s.l.stats.looks = 100
  use(s.l, s.p, 'seduce')
  const before = s.p.bond
  assert.ok(passCandidate(s.l))
  assert.equal(s.p.bond, before - 3)
  const f = setup()
  Object.assign(f.p, {bond: 100, trait: 'Outgoing'})
  f.l.stats.looks = 100
  use(f.l, f.p, 'flirt')
  const bond = f.p.bond
  passCandidate(f.l)
  assert.equal(f.p.bond, bond)
})

test('an offer from someone who is gone by the answer passes quietly', () => {
  for (const how of ['dead', 'removed']) {
    const {l, p} = setup()
    Object.assign(p, {bond: 100, trait: 'Impulsive'})
    l.stats.looks = 100
    use(l, p, 'seduce')
    const person = l.family.find(q => q.id === p.id)!
    if (how === 'dead') person.alive = false
    else l.family = l.family.filter(q => q.id !== p.id)
    const size = l.family.length
    const text = acceptCandidate(l)
    assert.ok(text.length > 0)
    assert.equal(l.candidate, null)
    assert.equal(l.family.length, size)
  }
})

test('flirt and seduce cards name the person in full once, then by first name', () => {
  const count = (text: string, p: Person) => text.split(p.name).length - 1
  const middle = setup()
  const text = use(middle.l, middle.p, 'flirt')
  assert.equal(text, `You flirted with ${middle.p.name}, and ${givenOf(middle.p)} smiled and played along for a moment.`)
  const hot = setup()
  Object.assign(hot.p, {bond: 100, trait: 'Outgoing'})
  hot.l.stats.looks = 100
  const offer = use(hot.l, hot.p, 'flirt')
  assert.equal(count(offer, hot.p), 1, offer)
  assert.match(offer, new RegExp(` ${givenOf(hot.p)} leaned in`))
  const teen = setup(16, 16)
  Object.assign(teen.p, {bond: 100, trait: 'Outgoing'})
  teen.l.stats.looks = 100
  const asked = use(teen.l, teen.p, 'flirt')
  assert.equal(count(asked, teen.p), 1, asked)
})

test('saying no to someone who has gone since the offer says they are no longer around', () => {
  for (const how of ['dead', 'out of contact', 'removed']) {
    for (const id of ['seduce', 'flirt']) {
      const {l, p} = setup()
      Object.assign(p, {bond: 100, trait: id === 'flirt' ? 'Outgoing' : 'Impulsive'})
      l.stats.looks = 100
      use(l, p, id)
      assert.ok(l.candidate, `${id} brought an offer`)
      const person = l.family.find(q => q.id === p.id)!
      if (how === 'dead') person.alive = false
      else if (how === 'out of contact') person.contact = false
      else l.family = l.family.filter(q => q.id !== p.id)
      const bond = person.bond
      const text = passCandidate(l)
      assert.equal(text, `${p.name} is no longer around, so nothing came of it.`, `${how} ${id}`)
      assert.equal(l.candidate, null)
      assert.equal(person.bond, bond)
    }
  }
})

test('flirting badly with a coworker can bring a complaint', () => {
  const {l, p} = setup()
  startJob(l, 'Technology')
  l.job!.points = 10
  p.groups = ['work']
  p.trait = 'Introverted'
  l.stats.looks = 0
  const text = use(l, p, 'flirt', 0.1)
  assert.equal(l.job!.points, 4)
  assert.match(text, /complain/i)
})

test('coworkers and bosses are open to romance, even well apart in age', () => {
  for (const [role, age, theirAge] of [['Colleague', 30, 22], ['Boss', 30, 48], ['Boss', 22, 42], ['Friend', 25, 45]] as [Role, number, number][]) {
    const {l, p} = setup(age, theirAge, role)
    p.groups = role === 'Friend' ? [] : ['work']
    assert.deepEqual(offeredIds(l, p), ['flirt', 'seduce'], `${role} ${theirAge} for ${age}`)
  }
  // A gap past 25 years stays off, and so does anyone across the age line.
  const far = setup(25, 51, 'Boss')
  assert.deepEqual(offeredIds(far.l, far.p), [])
})
