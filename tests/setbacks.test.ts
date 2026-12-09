import assert from 'node:assert/strict'
import test from 'node:test'
import type {Tone} from '../src/data/tones.ts'
import {log} from '../src/sim/effects.ts'
import {createLife} from '../src/sim/life.ts'
import {findTrack, salary} from '../src/sim/queries.ts'
import {economyYear, finalWarning, layOff, layoffChance, passOver, reviewYear, setbackNotes} from '../src/sim/setbacks.ts'
import {storyTraits} from '../src/sim/director.ts'
import {storyConditions, stories} from '../src/sim/stories.ts'
import type {Life} from '../src/sim/types.ts'
import {boss, pointsNeeded, progress, startJob, talentNeeded, team, workOn} from '../src/sim/work.ts'
import {businessProfit, promotionYear, shopProfit} from '../src/sim/year.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

/** A 30-year-old in a job, with a neutral boss and calm stats. */
function worker(track = 'Business', tone: Tone = 'Standard'): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin', tone)
  Object.assign(l, {age: 30, entries: [], tension: 50})
  Object.assign(l.stats, {happiness: 60, karma: 50, stress: 20, discipline: 50})
  startJob(l, track)
  boss(l)!.bond = 50
  return l
}

test('a downturn starts, lasts one to three years and ends with a journal entry', () => {
  const l = worker('Underworld')
  withRandom(0, () => economyYear(l))
  assert.equal(l.economy.downturn, 1)
  assert.equal(l.entries[0].title, 'A downturn')
  assert.equal(l.tension, 70)
  withRandom(0.99, () => economyYear(l))
  assert.equal(l.economy.downturn, 0)
  assert.equal(l.entries[0].title, 'The economy recovers')
  withRandom(0.999, () => economyYear(l))
  assert.equal(l.economy.downturn, 0, 'no downturn on a high roll')
})

test('layoff chance follows the career, the boss and the tone', () => {
  const l = worker('Business')
  assert.equal(layoffChance(l), 0, 'no layoffs without a downturn')
  l.economy.downturn = 2
  assert.ok(Math.abs(layoffChance(l) - 0.15) < 1e-9)
  boss(l)!.bond = 70
  assert.ok(Math.abs(layoffChance(l) - 0.075) < 1e-9)
  const gentle = worker('Business', 'Gentle')
  gentle.economy.downturn = 2
  assert.ok(Math.abs(layoffChance(gentle) - 0.075) < 1e-9)
  const crook = worker('Underworld')
  crook.economy.downturn = 2
  assert.equal(layoffChance(crook), 0)
  const nurse = worker('Nursing')
  nurse.economy.downturn = 2
  assert.ok(Math.abs(layoffChance(nurse) - 0.03) < 1e-9)
})

test('a layoff pays a quarter year of severance and ends the job', () => {
  const l = worker('Business')
  const pay = salary(l)
  layOff(l)
  assert.equal(l.job, null)
  assert.deepEqual(l.ledger[0], {age: 30, label: 'Severance', amount: Math.round(pay * 0.25)})
  assert.equal(l.entries[0].title, 'Laid off')
  assert.equal(l.tension, 15)
})

test('no layoffs in custody, in retirement or without a job', () => {
  for (const setup of [(l: Life) => (l.sentence = 2), (l: Life) => (l.retired = true)]) {
    const l = worker('Business')
    setup(l)
    l.economy.downturn = 2
    withRandom(0, () => economyYear(l))
    assert.ok(l.job, 'still employed')
    assert.ok(!l.entries.some(e => e.title === 'Laid off'))
  }
  const idle = createLife('Sam Rivera', 'Female', 'United States', 'Austin')
  Object.assign(idle, {age: 30, economy: {downturn: 2}})
  withRandom(0, () => economyYear(idle))
  assert.ok(!idle.entries.some(e => e.title === 'Laid off'))
})

test('downturns shrink bonuses and shop profits, and feed story conditions', () => {
  const calm = worker('Business')
  const slump = structuredClone(calm)
  slump.economy.downturn = 2
  for (const l of [calm, slump]) workOn(l, progress(l.job!.project).total)
  const bonus = (l: Life) => l.ledger.find(t => t.label === 'Project bonus')!.amount
  assert.equal(bonus(slump), Math.round(bonus(calm) * 0.6))

  const shops = [worker('Business'), worker('Business')]
  for (const l of shops) l.business = {name: 'Shop', staff: 4, price: 1, capital: 0}
  shops[1].economy.downturn = 2
  const [good, bad] = shops.map(l => withRandom(0.5, () => shopProfit(l)))
  assert.ok(good > 0)
  assert.equal(bad, Math.round(good * 0.7))
  shops[1].business!.staff = 80
  assert.ok(withRandom(0.5, () => businessProfit(shops[1].business!)) < 0)
  assert.equal(withRandom(0.5, () => shopProfit(shops[1])), withRandom(0.5, () => businessProfit(shops[1].business!)), 'losses are not softened')

  assert.equal(storyConditions(slump).downturn, true)
  assert.equal(storyConditions(calm).downturn, false)
  layOff(slump)
  assert.equal(storyConditions(slump).laidoff, true)
  assert.equal(storyConditions(slump).jobless, true)
  slump.age += 3
  assert.equal(storyConditions(slump).laidoff, false)
})

test('upper ranks need the career skill, rising to 80 at the top', () => {
  assert.equal(talentNeeded({track: 'Business', level: 0}), 0)
  assert.equal(talentNeeded({track: 'Business', level: 2}), 16)
  assert.equal(talentNeeded({track: 'Business', level: 4}), 80)
  assert.equal(talentNeeded({track: 'Law', level: 0}), 0, 'a three-rank career: the first promotion is free')
  assert.equal(talentNeeded({track: 'Law', level: 1}), 80)

  const l = worker('Law')
  Object.assign(l.job!, {level: 1, points: 1000})
  const talent = findTrack('Law').talent
  l.skills = {[talent]: 50}
  withRandom(0.99, () => promotionYear(l))
  assert.equal(l.job!.level, 1, 'held back by the ceiling')
  assert.ok(setbackNotes(l).some(n => n.text === `Next rank needs ${talent} 80`))
  l.skills = {[talent]: 80}
  withRandom(0.99, () => promotionYear(l))
  assert.equal(l.job!.level, 2, 'promoted once the skill is there')
  const top = worker('Law')
  Object.assign(top.job!, {level: 2, points: 1000})
  promotionYear(top)
  assert.equal(top.job!.level, 2, 'no rank above the top')
})

test('a cold boss can pass you over for a coworker, who becomes a rival', () => {
  const l = worker('Business')
  l.job!.points = pointsNeeded(l.job!)
  boss(l)!.bond = 30
  withRandom(0, () => promotionYear(l))
  assert.equal(l.job!.level, 0)
  assert.equal(l.job!.points, Math.round(pointsNeeded(l.job!) * 0.6))
  assert.ok(team(l).some(p => p.memories?.includes('rival')))
  assert.equal(l.entries[0].title, 'Passed over')
  assert.equal(l.tension, 70)
  assert.equal(storyConditions(l).passedover, true)
  assert.ok(setbackNotes(l).some(n => n.text.includes('rates you poorly')))

  const liked = worker('Business')
  liked.job!.points = pointsNeeded(liked.job!)
  boss(liked)!.bond = 60
  withRandom(0, () => promotionYear(liked))
  assert.equal(liked.job!.level, 1)
  assert.equal(typeof passOver, 'function')
})

test('a year with no finished project and a cold boss brings a warning, then the sack', () => {
  const l = worker('Business')
  Object.assign(l.job!, {years: 2, finished: 1, reviewed: 1})
  boss(l)!.bond = 30
  withRandom(0, () => reviewYear(l))
  assert.equal(l.job!.warned, true)
  assert.equal(l.entries[0].title, 'A poor review')
  assert.equal(l.tension, 65)
  withRandom(0, () => reviewYear(l))
  assert.equal(l.job, null)
  assert.equal(l.entries[0].title, 'Let go')
  assert.equal(l.tension, 15)

  const busy = worker('Business')
  Object.assign(busy.job!, {years: 2, finished: 2, reviewed: 1})
  boss(busy)!.bond = 30
  withRandom(0, () => reviewYear(busy))
  assert.equal(busy.job!.warned, false, 'finished a project this year')
  assert.equal(busy.job!.reviewed, 2)
  const fine = worker('Business')
  Object.assign(fine.job!, {years: 2, finished: 1, reviewed: 1})
  withRandom(0, () => reviewYear(fine))
  assert.equal(fine.job!.warned, false, 'the boss is happy enough')
  const fresh = worker('Business')
  boss(fresh)!.bond = 30
  withRandom(0, () => reviewYear(fresh))
  assert.equal(fresh.job!.warned, false, 'a new job is not reviewed yet')
})

test('the work panel notes explain each setback', () => {
  const l = worker('Business')
  assert.deepEqual(setbackNotes(l), [])
  l.economy.downturn = 2
  assert.ok(setbackNotes(l).some(n => n.text === 'Downturn: 2 more years. Layoffs are likelier and bonuses smaller'))
})

test('each setback has stories that can follow it', () => {
  for (const condition of ['downturn', 'laidoff', 'passedover', 'jobless']) {
    const found = stories.filter(s => s.requires?.includes(condition))
    assert.ok(found.length >= 3, condition)
    assert.ok(new Set(found.map(s => storyTraits(s).mood)).size >= 2, `${condition} stories vary in mood`)
    assert.ok(found.every(s => s.minAge >= 18), `${condition} stories are for adults`)
  }
})

test('a final warning for deadlines always leaves a year before a review can end the job', () => {
  const l = worker('Business')
  Object.assign(l.job!, {years: 2, finished: 1, reviewed: 1, warned: true})
  log(l, 'Career', 'A final warning', 'One more missed deadline and you are out.')
  boss(l)!.bond = 30
  withRandom(0, () => reviewYear(l))
  assert.ok(l.job, 'warned this very year, so the review waits')
  l.age++
  withRandom(0, () => reviewYear(l))
  assert.equal(l.job, null, 'a year later the review can let you go')
})

test('the final warning names both ways to lose the job', () => {
  const l = worker('Business')
  assert.equal(finalWarning(l), null)
  l.job!.warned = true
  const text = finalWarning(l)!
  assert.match(text, /deadline/)
  assert.match(text, /finishing a project/)
})

test('stories about the days after a layoff wait for someone still out of work', () => {
  for (const id of ['box_of_desk_things', 'severance_plans']) {
    assert.ok(stories.find(s => s.id === id)!.requires!.includes('jobless'), id)
  }
})
