import assert from 'node:assert/strict'
import test from 'node:test'
import {tracks} from '../src/data/careers.ts'
import {motives} from '../src/data/agendas/index.ts'
import {careerId} from '../src/data/agendas/careers.ts'
import {lifeAims} from '../src/data/agendas/life.ts'
import {agendaStage} from '../src/sim/agenda.ts'
import {createLife} from '../src/sim/life.ts'
import {newcomer} from '../src/sim/people.ts'
import {personYear, qualifies, reportNews, type News} from '../src/sim/peopleYear.ts'
import {findTrack} from '../src/sim/queries.ts'
import {giveCareer, occupationOf} from '../src/sim/sheet.ts'
import {decide} from '../src/sim/stories.ts'
import {statNames, type Agenda, type Life, type Person, type Role} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {startJob, team} from '../src/sim/work.ts'
import {advance, familyYear} from '../src/sim/year.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

const fresh = () => createLife('Test Person', 'Female', 'United States', 'Portland')

const withAim = (p: Person, aim: string, extra: Partial<Agenda> = {}) => {
  p.agenda = {aim, motive: motives[0].id, progress: 0, drive: 60, since: p.age, ...extra}
  return p
}

/** Age up once and decide every story that comes up (a second story can follow the first). */
function ageUp(l: Life) {
  advance(l)
  for (let n = 0; l.pending && n < 10; n++) decide(l, 0)
}

/** Live a person's years on their own, up to `age`. */
function liveTo(l: Life, p: Person, age: number, each?: (p: Person) => void) {
  while (p.age < age) {
    p.age++
    personYear(l, p, [])
    each?.(p)
  }
}

test('a year keeps every sheet consistent', () => {
  const l = fresh()
  const roles: Role[] = ['Friend', 'Cousin', 'Friend', 'Uncle', 'Friend']
  for (let i = 0; l.family.length < 20; i++) l.family.push(newcomer(l, roles[i % roles.length], (i * 7) % 72))
  for (let year = 0; year < 40; year++) {
    ageUp(l)
    for (const p of l.family.filter(p => p.alive)) {
      const who = `${p.name} (${p.role}, ${p.age})`
      for (const stat of statNames) assert.ok(p.stats[stat] >= 0 && p.stats[stat] <= 100, `${who}: ${stat} ${p.stats[stat]}`)
      assert.equal(p.occupation, occupationOf(p), who)
      assert.equal(!!p.career, p.status === 'working', `${who}: one career or a status (${p.status})`)
      if (p.career) assert.ok(tracks.some(t => t.name === p.career!.track) && p.career.level >= 0, who)
      if (p.love.partner !== undefined) assert.ok(['dating', 'married'].includes(p.love.status), `${who}: ${p.love.status} with ${p.love.partner}`)
      assert.ok(p.timeline.every(e => e.age <= p.age), `${who}: timeline from the future`)
      assert.ok(Number.isInteger(p.wealth) && p.wealth >= 0 && p.wealth <= 5, who)
      if (p.age >= 14) assert.ok(p.agenda, `${who}: an agenda from 14`)
      if (p.status === 'student') assert.ok(p.studying, who)
    }
  }
  assert.ok(validSave({version: 12, active: l.id, lives: [l], earned: []}))
})

test('agendas steer careers', () => {
  const l = fresh()
  const plain = lifeAims.filter(a => !a.steer.tracks)
  let aimed = 0, other = 0
  for (let i = 0; i < 300; i++) {
    const track = tracks[i % tracks.length]
    const dreamer = newcomer(l, 'Friend', 17)
    const twin = structuredClone(dreamer)
    withAim(dreamer, careerId(track.name))
    withAim(twin, plain[i % plain.length].id)
    liveTo(l, dreamer, 30)
    liveTo(l, twin, 30)
    if (dreamer.career?.track === track.name) aimed++
    if (twin.career?.track === track.name) other++
  }
  assert.ok(aimed >= 90, `${aimed} of 300 reached their dream track`)
  assert.ok(aimed >= 3 * other, `${aimed} with the aim, ${other} without`)
})

test('a dream out of reach falls back or redraws', () => {
  const l = fresh()
  for (let i = 0; i < 25; i++) {
    const p = withAim(newcomer(l, 'Friend', 18), careerId('Healthcare'))
    Object.assign(p, {career: null, status: 'looking', degree: '', studying: ''})
    p.stats.smarts = 30
    p.occupation = occupationOf(p)
    let settled = false, looking = 0, longest = 0
    liveTo(l, p, 30, () => {
      looking = p.status === 'looking' ? looking + 1 : 0
      longest = Math.max(longest, looking)
      if (p.career) assert.ok(qualifies(p, findTrack(p.career.track)), `${p.occupation} needs more than they have`)
      if ((p.career && qualifies(p, findTrack(p.career.track))) || p.agenda?.aim !== careerId('Healthcare')) settled = true
    })
    assert.ok(settled, `still ${p.occupation} at 30`)
    assert.ok(longest <= 5, `looking for work ${longest} years in a row`)
  }
  // Licenses: flying is open to someone already flying, or to a dreamer after two adult years.
  const pilot = withAim(newcomer(l, 'Friend', 19), careerId('Aviation'), {since: 14})
  Object.assign(pilot, {career: null, status: 'looking'})
  pilot.stats.smarts = 70
  assert.equal(qualifies(pilot, findTrack('Aviation')), false)
  pilot.age = 20
  assert.equal(qualifies(pilot, findTrack('Aviation')), true)
  withAim(pilot, 'fortune')
  assert.equal(qualifies(pilot, findTrack('Aviation')), false)
  giveCareer(pilot, 'Aviation', 0)
  assert.equal(qualifies(pilot, findTrack('Aviation')), true)
})

test('progress and setbacks move happiness', () => {
  const l = fresh()
  const base = newcomer(l, 'Friend', 34)
  giveCareer(base, 'Business', 1)
  Object.assign(base, {wealth: 3, status: 'working'})
  base.stats.happiness = 60
  withAim(base, 'a-home')
  const rising = structuredClone(base)
  rising.agenda!.progress = 19
  const missing = structuredClone(base)
  missing.agenda!.deadline = 35
  const steady = structuredClone(base)
  withRandom(0.5, () => {
    for (const p of [rising, missing, steady]) {
      p.age++
      personYear(l, p, [])
    }
  })
  assert.equal(agendaStage(rising, l), 1, 'reached the first stage')
  assert.ok(rising.timeline.some(e => e.milestone && e.age === 35), 'a milestone on the timeline')
  assert.equal(rising.news, l.birthYear + l.age, 'good news this year')
  assert.equal(missing.agenda?.deadline, undefined, 'the deadline has passed')
  assert.ok(rising.stats.happiness > steady.stats.happiness, `${rising.stats.happiness} after progress, ${steady.stats.happiness} without`)
  assert.ok(missing.stats.happiness < steady.stats.happiness, `${missing.stats.happiness} after a missed deadline`)
})

test('the journal hears at most three people stories a year', () => {
  const l = fresh()
  l.age = 40
  l.family = []
  for (let i = 0; i < 30; i++) {
    const p = newcomer(l, 'Friend', 25 + (i % 20))
    p.bond = 80
    l.family.push(p)
  }
  const news: News[] = []
  withRandom(0.01, () => {
    for (const p of l.family) {
      p.age++
      personYear(l, p, news)
    }
  })
  assert.ok(news.length > 3, `${news.length} news`)
  const before = l.entries.length
  reportNews(l, news)
  assert.ok(l.entries.length > before && l.entries.length - before <= 3, `${l.entries.length - before} entries`)
  const heard = l.entries.slice(0, l.entries.length - before).reverse()
  const loudest = Math.max(...news.map(n => n.weight))
  assert.ok(news.some(n => n.title === heard[0].title && n.weight === loudest), 'the weightiest first')

  const again = l.entries.length
  withRandom(0.01, () => familyYear(l))
  assert.ok(l.entries.length - again <= 3, `${l.entries.length - again} entries from a year`)

  // Someone outside the family is heard about only for a big moment, and only when close.
  const friend = l.family[0]
  const small = (p: Person, weight: number): News => ({person: p, emoji: '💼', title: 'Small news ' + weight, text: 'Something happened.', weight})
  const count = l.entries.length
  friend.bond = 80
  reportNews(l, [small(friend, 1)])
  friend.bond = 50
  reportNews(l, [small(friend, 2)])
  assert.equal(l.entries.length, count)
  friend.bond = 60
  reportNews(l, [small(friend, 2)])
  friend.role = 'Cousin'
  friend.bond = 10
  reportNews(l, [small(friend, 1)])
  assert.equal(l.entries.length, count + 2)
})

test('partners follow the player and coworkers stay in the player\'s track', () => {
  const l = fresh()
  l.age = 30
  const spouse = newcomer(l, 'Spouse', 31)
  l.family.push(spouse)
  startJob(l, 'Business')
  const colleague = team(l)[0]
  for (let year = 0; year < 10; year++) {
    ageUp(l)
    if (!l.job) continue
    for (const p of l.family.filter(p => p.alive && p.groups?.includes('work'))) assert.equal(p.career?.track, l.job.track, `${p.name} (${p.role})`)
    if (!colleague.groups?.includes('work')) assert.ok(team(l).length >= 4, 'a replacement was hired')
  }
  assert.equal(spouse.love.status, 'married')
  assert.equal(spouse.love.partner, l.name)
})

test('aging up stays fast', t => {
  const l = fresh()
  for (let i = 0; l.family.filter(p => p.alive).length < 40; i++) l.family.push(newcomer(l, 'Friend', (i * 11) % 60))
  const start = performance.now()
  for (let year = 0; year < 60; year++) ageUp(l)
  const ms = performance.now() - start
  t.diagnostic(`60 years with 40 people: ${Math.round(ms)} ms`)
  assert.ok(ms < 2000, `${Math.round(ms)} ms`)
})
