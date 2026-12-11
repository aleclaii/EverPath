import assert from 'node:assert/strict'
import test from 'node:test'
import {countries} from '../src/data/countries.ts'
import {available, findAction, interactions} from '../src/sim/actions/index.ts'
import {discover} from '../src/sim/achievements.ts'
import {acceptCandidate} from '../src/sim/dating.ts'
import {continueLife, createLife, starter} from '../src/sim/life.ts'
import {isMoment} from '../src/sim/moments.ts'
import {person} from '../src/sim/people.ts'
import {netWorth} from '../src/sim/queries.ts'
import {bondTarget, decide, eligible, findStory, pendingStory, selectStory, stories, storyConditions} from '../src/sim/stories.ts'
import type {Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {startJob} from '../src/sim/work.ts'
import {advance, careerYear, educationYear, familyYear, finances} from '../src/sim/year.ts'
import {stocked} from './stockHelper.ts'

function act(l: Life, section: string, id: string) {
  const action = available(l, section).find(a => a.id === id) ?? findAction(l, id)
  assert.ok(action, `${id} is available in ${section}`)
  action.perform()
}

test('event data has unique stories, known conditions, usable decisions and reachable follow-ups', () => {
  assert.ok(stories.length >= 100)
  assert.equal(new Set(stories.map(s => s.id)).size, stories.length)
  const known = new Set([...Object.keys(storyConditions(createLife())), ...Object.values(countries).map(c => c.tag)])
  for (const s of stories) {
    for (const condition of s.requires ?? []) assert.ok(known.has(condition), `${s.id} requires unknown "${condition}"`)
    assert.ok(s.choices.length >= 2)
    for (const c of s.choices) {
      assert.ok(c.text && c.outcome)
      if (c.next) assert.ok(findStory(c.next)?.requires?.includes('followup'))
    }
  }

  const l = createLife()
  for (const s of stories.filter(s => s.requires?.includes('job'))) assert.equal(eligible(s, l), false)
  const chain = stories.find(s => s.choices.some(c => c.next))!
  l.age = chain.minAge
  l.pending = chain.id
  const i = chain.choices.findIndex(c => c.next)
  assert.ok(decide(l, i))
  l.age++
  assert.equal(selectStory(l)?.id, chain.choices[i].next)
})

test('story bond effects reach the person the story is about', () => {
  const l = createLife()
  l.age = 30
  const mother = l.family.find(p => p.role === 'Mother')!
  const partner = person('Partner', 30, 'english-speaking')
  const friend = person('Friend', 30, 'english-speaking')
  l.family.push(partner, friend)
  const partnerStory = stories.find(s => s.requires?.includes('partner') && s.choices.some(c => c.effects.bond))!
  assert.equal(bondTarget(partnerStory, l), partner)
  assert.equal(bondTarget(stories.find(s => s.requires?.includes('friend'))!, l), friend)
  assert.equal(bondTarget(stories.find(s => s.id === 'rain_on_the_roof')!, l), mother)

  const before = {mother: mother.bond, partner: partner.bond}
  l.pending = partnerStory.id
  const choice = partnerStory.choices.findIndex(c => c.effects.bond)
  decide(l, choice)
  assert.equal(mother.bond, before.mother)
  assert.notEqual(partner.bond, before.partner)
})

test('150 lifetimes resolve one event at a time, end, and retain bounded statistics', () => {
  for (let i = 0; i < 150; i++) {
    const l = createLife()
    while (l.alive) {
      assert.ok(advance(l))
      // One story a year, sometimes followed by a second one (story tones), then up to two
      // people who come to the player (moments), decided until nothing is waiting.
      if (l.alive) assert.ok(l.pending, 'a story every year')
      let stories = 0
      let moments = 0
      while (l.alive && l.pending) {
        if (isMoment(l)) moments++
        else stories++
        assert.ok(stories <= 2, 'at most two stories a year')
        assert.ok(moments <= 2, 'at most two moments a year')
        const s = pendingStory(l)
        assert.ok(s)
        assert.equal(advance(l), false)
        assert.ok(eligible(s, l, true))
        assert.ok(decide(l, i % s.choices.length))
      }
      assert.ok(Object.values(l.stats).every(x => x >= 0 && x <= 100))
      assert.ok(Number.isFinite(netWorth(l)))
      assert.ok(l.age <= 110)
    }
    assert.equal(advance(l), false)
    assert.equal(l.entries[0].title, 'A life remembered')
  }
})

test('school, scholarships, degrees and promotion requirements interoperate', () => {
  const l = createLife()
  Object.assign(l, {age: 17, grade: 77})
  act(l, 'Career', 'study')
  l.age = 18
  educationYear(l)
  assert.equal(l.scholarship, true)

  act(l, 'Career', 'degree-Science')
  assert.equal(l.debt, 0)
  for (let y = 0; y < 4; y++) {
    l.age++
    educationYear(l)
  }
  assert.equal(l.degree, 'University')

  l.stats.smarts = 80
  act(l, 'Career', 'job-Technology')
  assert.ok(l.family.some(p => p.role === 'Colleague'))
  assert.ok(l.family.some(p => p.role === 'Boss'))
  assert.throws(() => act(l, 'Career', 'job-Law'))

  act(l, 'Career', 'work')
  act(l, 'Career', 'work')
  l.job!.points = 100
  l.job!.project.yearsLeft = 3 // no deadline (and its partial points) this year
  careerYear(l)
  assert.equal(l.job!.level, 1)
  assert.ok(l.job!.points < 100) // a work event may add a few points after promotion

  l.age = 60
  act(l, 'Career', 'retire')
  assert.ok(l.pension > 0)
  assert.equal(l.job, null)
})

test('graduate tuition and job degree requirements follow the school data', () => {
  const l = createLife('A Person', 'Female', 'United States', 'Portland')
  Object.assign(l, {age: 25, degree: 'University', grade: 70})
  act(l, 'Career', 'degree-Research')
  assert.equal(l.enrolled, 'Graduate school')
  assert.equal(l.debt, 7000)
  Object.assign(l, {enrolled: '', degree: 'Graduate school'})
  l.stats.smarts = 90
  const jobs = available(l, 'Career')
  assert.equal(jobs.find(a => a.id === 'job-Science')!.reason, '')
  assert.equal(jobs.find(a => a.id === 'job-Healthcare')!.reason, 'Requires professional school.')
})

test('financial settlement accounts for annual taxes, expenses, debt and assets', () => {
  const l = createLife('A Person', 'Female', 'United States', 'Portland')
  Object.assign(l, {age: 30, money: 27000})
  startJob(l, 'Business')
  act(l, 'Assets', stocked(l, 'realestate', 'studio', 75000))
  assert.equal(l.money, 12000)
  assert.equal(l.assets[0].mortgage!.balance, 60000)
  assert.equal(l.assets[0].value, 69000)

  const old = l.money
  finances(l)
  assert.equal(l.lastIncome, 26400)
  assert.equal(l.money, old + l.lastIncome - l.lastExpense)
  assert.ok(l.assets[0].mortgage!.balance < 60000)
  assert.ok(l.assets[0].value > 0)

  act(l, 'Assets', 'found')
  const staff = l.business!.staff
  act(l, 'Assets', 'hire')
  assert.equal(l.business!.staff, staff + 1)
  act(l, 'Assets', 'price')
  assert.equal(l.business!.price, 3)
})

test('relationship choices, death, grandchild lineage, treatment, and achievements', () => {
  const l = createLife()
  Object.assign(l, {age: 27, money: 6000})
  act(l, 'Relationships', 'date')
  acceptCandidate(l)
  const partner = l.family.find(p => p.role === 'Partner')!
  // A proposal and a talk about children are scored: pin the stats and the roll so both land.
  partner.bond = 100
  Object.assign(partner, {trait: 'Patient', memories: []})
  Object.assign(l, {trait: 'Curious'})
  for (const s of ['looks', 'smarts', 'karma', 'discipline', 'stress', 'health'] as const) l.stats[s] = 50
  partner.stats.happiness = 50
  const realRandom = Math.random
  Math.random = () => 0.5
  try {
    interactions(l, partner).find(a => a.id === 'marry')!.perform()
    assert.equal(partner.role, 'Spouse')
    interactions(l, partner).find(a => a.id === 'baby')!.perform()
  } finally {
    Math.random = realRandom
  }
  assert.ok(l.achievements.includes('parent'))

  const kid = l.family.find(p => p.role === 'Child')!
  kid.age = 25
  const grandchild = person('Grandchild', 2, 'english-speaking')
  grandchild.parentId = kid.id
  l.family.push(grandchild)

  l.illness = 'An injury'
  act(l, 'Activities', 'doctor')
  assert.equal(l.illness, '')
  const elder = l.family[0]
  elder.age = 105
  familyYear(l)
  assert.equal(elder.alive, false)

  l.alive = false
  const heir = continueLife(l, kid.id)
  assert.ok(heir.family.some(p => p.id === grandchild.id && p.role === 'Child'))
  assert.ok(heir.family.some(p => p.id === l.id && !p.alive))
  assert.ok(heir.achievements.includes('legacy'))
})

test('legal proceedings resolve, and custody limits what the player can do', () => {
  const l = createLife()
  Object.assign(l, {age: 24, charge: 'fraud'})
  assert.equal(advance(l), false)
  act(l, 'Activities', 'legal-aid')
  assert.equal(l.charge, null)
  assert.equal(l.record, 1)

  l.sentence = 2
  assert.deepEqual(available(l, 'Career'), [])
  act(l, 'Activities', 'rehab')
  assert.equal(l.sentence, 1)
  assert.ok(advance(l))
  assert.equal(l.sentence, 0)
})

test('school dropout, fame, relocation, business and credit actions have consequences', () => {
  const l = createLife()
  l.age = 16
  act(l, 'Career', 'drop')
  assert.equal(l.dropped, true)
  Object.assign(l, {age: 18, money: 30000})
  act(l, 'Career', 'diploma')
  assert.equal(l.dropped, false)
  act(l, 'Assets', 'loan')
  assert.equal(l.debt, 2000)

  l.country = 'United States'
  act(l, 'Activities', 'move-japan')
  assert.equal(l.country, 'Japan')
  l.fame = 72
  act(l, 'Activities', 'interview')
  discover(l)
  assert.ok(l.achievements.includes('famous'))
})

test('save validation rejects damaged fields', () => {
  const s = starter()
  assert.ok(validSave(s))
  const bad = structuredClone(s)
  bad.lives[0].stats.health = NaN
  assert.equal(validSave(bad), false)
  assert.equal(validSave({version: 1, lives: [{id: 'x'}], active: 'x', earned: []}), false)
  s.lives[0].country = 'unknown'
  assert.equal(validSave(s), false)
})

test('actions can be repeated freely, but only the first three uses a year have an effect', () => {
  const l = createLife()
  Object.assign(l, {age: 15, grade: 50})
  for (let i = 0; i < 3; i++) act(l, 'Career', 'study')
  const after = l.grade
  const study = available(l, 'Career').find(a => a.id === 'study')!
  assert.equal(study.reason, '', 'never blocked')
  assert.equal(study.remaining, 0)
  study.perform()
  study.perform()
  assert.equal(l.grade, after, 'extra study does nothing this year')

  // Spending is capped too: no charge when nothing happens.
  l.money = 100
  for (let i = 0; i < 3; i++) act(l, 'Activities', 'film')
  assert.equal(l.money, 100 - 36)
  act(l, 'Activities', 'film')
  assert.equal(l.money, 64)

  // Interactions count per person, and limits reset when the player ages up.
  const [first, second] = l.family
  for (let i = 0; i < 3; i++) interactions(l, first).find(a => a.id === 'visit')!.perform()
  assert.equal(interactions(l, first).find(a => a.id === 'visit')!.remaining, 0)
  assert.equal(interactions(l, second).find(a => a.id === 'visit')!.remaining, 3)
  l.pending = null
  advance(l)
  l.pending = null
  assert.equal(available(l, 'Career').find(a => a.id === 'study')!.remaining, 3)

  // Purchases have no yearly limit.
  Object.assign(l, {age: 30, money: 100000})
  const fund = stocked(l, 'investments', 'indexfund')
  for (let i = 0; i < 5; i++) act(l, 'Assets', fund)
  assert.equal(l.assets.length, 5)
})
