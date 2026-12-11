import assert from 'node:assert/strict'
import test from 'node:test'
import {findTrack, rankPay, salary} from '../src/sim/queries.ts'
import {tracks} from '../src/data/careers.ts'
import {findAction, interactions} from '../src/sim/actions/index.ts'
import {cast, castMember, tell} from '../src/sim/cast.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {newcomer} from '../src/sim/people.ts'
import {givenOf} from '../src/sim/naming.ts'
import {decide, eligible, findStory, stories} from '../src/sim/stories.ts'
import {skillNames, type Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {boss, checkDeadline, fameNeeded, leaveJob, officeYear, pointsNeeded, startJob, team, workUnits} from '../src/sim/work.ts'
import {advance, businessProfit, careerYear} from '../src/sim/year.ts'
import {statChange} from '../src/sim/effects.ts'
import {energyMax} from '../src/sim/energy.ts'
import {warmth} from '../src/sim/actions/relationships.ts'
import {stocked} from './stockHelper.ts'

function withRandom<T>(value: number, run: () => T): T {
  const real = Math.random
  Math.random = () => value
  try { return run() } finally { Math.random = real }
}

function worker(track = 'Business'): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  Object.assign(l, {age: 30, pending: null, trait: 'Curious'})
  Object.assign(l.stats, {discipline: 40, stress: 20, health: 80})
  startJob(l, track)
  return l
}

const spread = (values: number[]) => Math.max(...values) / Math.min(...values)

test('pay rises from the starting salary to the top salary, rank by rank', () => {
  for (const t of tracks) {
    assert.ok(t.top > t.salary, t.name)
    assert.ok(skillNames.includes(t.talent), `${t.name} uses a known skill`)
    const pay = t.ranks.map((_, level) => rankPay(t, level))
    assert.equal(Math.round(pay[0]), t.salary)
    assert.equal(Math.round(pay.at(-1)!), t.top)
    for (let i = 1; i < pay.length; i++) assert.ok(pay[i] > pay[i - 1], `${t.name} rank ${i} pays more`)
  }
})

test('careers of the same standing pay about the same', () => {
  const peers = [
    ['Healthcare', 'Law'],
    ['Technology', 'Cybersecurity', 'Data science'],
    ['Accounting', 'Finance', 'Marketing'],
    ['Firefighting', 'Policing'],
    ['Skilled trades', 'Carpentry', 'Auto repair'],
    ['Hospitality', 'Pastry'],
    ['Science', 'Psychology', 'Architecture'],
    ['Nursing', 'Government'],
  ]
  for (const group of peers) {
    const found = group.map(findTrack)
    assert.ok(spread(found.map(t => t.salary)) <= 1.2, `${group} start within 20%`)
    assert.ok(spread(found.map(t => t.top)) <= 1.2, `${group} top within 20%`)
  }
  // Dangerous public service earns at least what the desk version of it does.
  assert.ok(findTrack('Policing').top >= findTrack('Park ranger').top)
})

test('star careers are unequal by design: fame multiplies pay, and the climb is steep', () => {
  const stars = tracks.filter(t => t.star)
  assert.ok(stars.length >= 5)
  for (const t of stars) assert.ok((t.climb ?? 1) > 1, `${t.name} is hard to climb`)
  const l = worker('Entertainment')
  l.job!.level = 3
  l.fame = 0
  const unknown = salary(l)
  l.fame = 90
  assert.ok(salary(l) > unknown * 5, 'a famous star earns many times an unknown one')
  assert.ok(pointsNeeded(l.job!) > pointsNeeded({track: 'Business', level: 3}))
})

test('star promotions past the second rank need fame as well as points', () => {
  const l = worker('Music')
  l.job!.level = 1
  l.job!.points = 1000
  l.skills[findTrack('Music').talent] = 100
  l.fame = 10
  assert.equal(fameNeeded(l.job!), 25)
  withRandom(0.999, () => careerYear(l))
  assert.equal(l.job!.level, 1, 'not famous enough yet')
  l.fame = 40
  withRandom(0.999, () => careerYear(l))
  assert.equal(l.job!.level, 2)
  assert.equal(fameNeeded({track: 'Healthcare', level: 1}), 0)
})

test('fame grows in public careers and fades outside them', () => {
  const l = worker('Music')
  withRandom(0.5, () => careerYear(l))
  assert.ok(l.fame > 0)
  leaveJob(l)
  l.fame = 40
  l.pending = null
  advance(l)
  assert.ok(l.fame < 40)
})

test('work uses the job’s skill: it trains it, and a skilled worker does more per press', () => {
  const l = worker('Technology')
  assert.equal(workUnits(l), 1)
  l.skills.technology = 60
  assert.equal(workUnits(l), 2)
  l.stats.stress = 85
  assert.equal(workUnits(l), 1, 'burnout costs a unit')
  l.stats.stress = 20
  l.skills.technology = 10
  findAction(l, 'work')!.perform()
  assert.equal(l.skills.technology, 12)
})

test('burned-out workers get nothing done on a press', () => {
  const l = worker('Business')
  l.stats.stress = 90
  const before = structuredClone(l.job!.project)
  const text = findAction(l, 'work')!.perform()
  assert.match(text, /burned out/)
  assert.deepEqual({step: l.job!.project.step, work: l.job!.project.work}, {step: before.step, work: before.work})
})

test('dangerous jobs can injure; public service pays a stronger pension', () => {
  const l = worker('Firefighting')
  const health = l.stats.health
  withRandom(0.01, () => careerYear(l))
  assert.ok(l.entries.some(e => e.title === 'Hurt on the job'))
  assert.ok(l.stats.health < health)
  const clerk = worker('Government')
  clerk.age = 62
  const pay = salary(clerk)
  findAction(clerk, 'retire')!.perform()
  assert.equal(clerk.pension, Math.round(pay * 0.6))
})

test('every story names a known person type, and named stories need that person', () => {
  for (const s of stories.filter(s => s.about)) assert.ok(cast[s.about!], `${s.id} is about a known person type`)
  const l = worker('Business')
  const story = findStory('rival_took_idea')!
  assert.equal(eligible(story, l), false, 'no rival yet')
  const rival = team(l)[0]
  rival.bond = 20
  assert.equal(eligible(story, l), true)
  assert.equal(castMember(l, story), rival)
  const told = tell(l, story)
  assert.ok(told.description.includes(rival.name))
  assert.ok(!told.choices.some(c => c.text.includes('{')))
})

test('choices change what a person remembers, and follow-ups come back to them', () => {
  const l = worker('Business')
  const rival = team(l)[0]
  rival.bond = 20
  l.pending = 'rival_took_idea'
  decide(l, 2)
  assert.ok(rival.bond > 20)
  assert.ok(rival.memories?.includes('ally'))
  // {first} is the given name, which comes last in family-first regions.
  assert.ok(l.entries[0].text.includes(givenOf(rival)))
  assert.deepEqual(l.followups, ['ally_returns'])
  assert.equal(castMember(l, findStory('ally_returns')!), rival)
})

test('work leaves memories: stolen credit, rivals, covering and old coworkers', () => {
  const l = worker('Business')
  const [a, b] = team(l)
  interactions(l, a).find(i => i.id === 'work-credit')!.perform()
  assert.ok(a.memories?.includes('credit'))
  b.bond = 30
  for (const p of team(l)) if (p !== b) p.bond = 60
  withRandom(0.05, () => officeYear(l))
  assert.ok(b.memories?.includes('rival') || !team(l).includes(b))
  // The yearly step can send away the first coworker whose dream lies in another line of work, so
  // the friend who covers is chosen from whoever is still on the team.
  const c = team(l).find(p => p !== b && p !== a) ?? team(l).find(p => p !== b)!
  c.bond = 80
  for (const p of team(l)) if (p !== c) p.bond = 50
  Object.assign(l.job!, {misses: 2, warned: true})
  boss(l)!.bond = 20
  l.job!.project.yearsLeft = 1
  withRandom(0, () => checkDeadline(l))
  assert.ok(c.memories?.includes('covered'))
  leaveJob(l)
  assert.equal(c.role, 'Friend')
  assert.ok(c.memories?.includes('coworker'))
})

test('version 7 saves recover rivals and coworkers who covered from the journal', () => {
  const l = worker('Business')
  const [rival, friend] = team(l)
  l.entries.unshift(
    {id: 'r', age: 29, category: 'Career', title: 'A rival at work', text: `${rival.name} has started competing with you for the boss's attention.`},
    {id: 'c', age: 29, category: 'Career', title: 'A friend at work', text: `${friend.name} covered for you with your boss. You kept your job, for now.`},
  )
  const upgraded = migrate({version: 7, active: l.id, lives: [l], earned: ['birth']}) as {version: number; lives: Life[]}
  assert.equal(upgraded.version, 13)
  assert.ok(validSave(upgraded))
  const people = upgraded.lives[0].family
  assert.deepEqual(people.find(p => p.id === rival.id)!.memories, ['rival'])
  assert.deepEqual(people.find(p => p.id === friend.id)!.memories, ['covered'])
  const sibling = newcomer(l, 'Sibling', 30)
  sibling.memories = [7 as unknown as string]
  l.family.push(sibling)
  assert.equal(validSave({version: 13, active: l.id, lives: [l], earned: ['birth']}), false)
})

test('buying and reselling cannot farm money or stats', () => {
  const l = worker('Business')
  Object.assign(l, {age: 30, money: 100_000})
  // Mystery boxes are worth a little less than they cost, and count three times a year.
  const box = () => findAction(l, stocked(l, 'pawn', 'mystery'))!
  for (let i = 0; i < 3; i++) box().perform()
  assert.equal(box().remaining, 0)
  // A kept item's effects count once a year.
  const smarts = l.stats.smarts = 40
  const encyclopedia = stocked(l, 'books', 'encyclopedia')
  findAction(l, encyclopedia)!.perform()
  const once = l.stats.smarts
  findAction(l, encyclopedia)!.perform()
  assert.equal(l.stats.smarts, once)
  assert.ok(once >= smarts)
})

test('bankruptcy takes retirement savings too, and records the cash in the ledger', () => {
  const l = worker('Business')
  Object.assign(l, {money: 3000, debt: 25_000, retirement: 9000})
  findAction(l, 'insolvency')!.perform()
  assert.deepEqual({money: l.money, debt: l.debt, retirement: l.retirement}, {money: 0, debt: 0, retirement: 0})
  assert.deepEqual(l.ledger[0], {age: l.age, label: 'Bankruptcy', amount: -3000})
})

test('shop profit has diminishing returns on staff, and expanding costs part of its price', () => {
  const avg = (staff: number, price: number) => withRandom(0.5, () => businessProfit({name: 'Shop', capital: 0, staff, price}))
  assert.ok(avg(14, 2) > avg(40, 2), 'too many staff lose money')
  assert.ok(avg(5, 2) > avg(1, 2))
  const l = worker('Business')
  l.money = 20_000
  findAction(l, 'found')!.perform()
  findAction(l, 'expand')!.perform()
  assert.equal(l.business!.capital, 12_000)
})

test('stats have diminishing returns near the top, and setbacks count in full', () => {
  assert.equal(statChange('happiness', 50, 8), 8)
  assert.equal(statChange('happiness', 75, 8), 4)
  assert.equal(statChange('happiness', 90, 8), 2)
  assert.equal(statChange('happiness', 90, 3), 0)
  assert.equal(statChange('happiness', 90, -8), -8)
  assert.equal(statChange('stress', 10, -8), -2)
  assert.equal(statChange('stress', 10, 8), 8)
})

test('happiness and karma matter: energy, health and how people respond', () => {
  const l = worker('Business')
  leaveJob(l)
  l.stats.happiness = 60
  const base = energyMax(l)!
  l.stats.happiness = 85
  assert.equal(energyMax(l), base + 1)
  l.stats.happiness = 20
  assert.equal(energyMax(l), base - 1)
  const friend = newcomer(l, 'Friend', 30)
  friend.trait = 'Unlike the player'
  l.stats.karma = 80
  assert.equal(warmth(l, friend), 1)
  l.stats.karma = 20
  assert.equal(warmth(l, friend), -2)
})

test('arguing relieves stress, and an affair is a gamble', () => {
  const l = worker('Business')
  const partner = newcomer(l, 'Partner', 30)
  l.family.push(partner)
  l.stats.stress = 50
  interactions(l, partner).find(a => a.id === 'argue')!.perform()
  assert.ok(l.stats.stress < 50)
  partner.bond = 70
  withRandom(0.9, () => interactions(l, partner).find(a => a.id === 'affair')!.perform())
  assert.equal(partner.bond, 70, 'kept secret')
  withRandom(0.1, () => interactions(l, partner).find(a => a.id === 'affair')!.perform())
  assert.equal(partner.bond, 35, 'found out')
})

test('named stories never show a raw placeholder', () => {
  const l = worker('Business')
  const told = tell(l, findStory('rival_took_idea')!)
  assert.ok(!JSON.stringify(told).includes('{name}') && !JSON.stringify(told).includes('{first}'))
})

test('a decided story logs its scene before the outcome, for the journal', () => {
  const l = createLife('Journal Tester', 'Female')
  const story = findStory('rain_on_the_roof')!
  l.pending = story.id
  assert.ok(decide(l, 0))
  const entry = l.entries.find(e => e.title === story.title)!
  assert.equal(entry.text, `${story.description} ${story.choices[0].outcome}`)
})
