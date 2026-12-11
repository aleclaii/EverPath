import assert from 'node:assert/strict'
import test from 'node:test'
import {tracks} from '../src/data/careers.ts'
import {motives} from '../src/data/agendas/index.ts'
import {careerId} from '../src/data/agendas/careers.ts'
import {lifeAims} from '../src/data/agendas/life.ts'
import {agendaStage} from '../src/sim/agenda.ts'
import {continueLife, createLife} from '../src/sim/life.ts'
import {newcomer, parentRoles} from '../src/sim/people.ts'
import {personYear, qualifies, reportNews, type News} from '../src/sim/peopleYear.ts'
import {findTrack} from '../src/sim/queries.ts'
import {giveCareer, occupationOf} from '../src/sim/sheet.ts'
import {decide} from '../src/sim/stories.ts'
import {statNames, type Agenda, type Life, type Person, type Role} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {startJob, team} from '../src/sim/work.ts'
import {advance, familyYear} from '../src/sim/year.ts'
import {householdYear} from '../src/sim/growingUp.ts'
import {migrate} from '../src/sim/migrate.ts'
import {deathNotice, diedLabel, loveLine} from '../src/ui/relationships.ts'
import {discover} from '../src/sim/achievements.ts'
import {acceptCandidate, meetCandidate} from '../src/sim/dating.ts'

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
  assert.ok(validSave({version: 13, active: l.id, lives: [l], earned: []}))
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

const householdRoles: Role[] = ['Mother', 'Father', 'Parent', 'Stepparent']

test('a separated household stays in step with the real family', () => {
  let weddings = 0, widowed = 0
  for (let i = 0; i < 200; i++) {
    const l = fresh()
    l.parentsTogether = false
    for (let year = 0; year < 40; year++) {
      l.age++
      familyYear(l)
      householdYear(l)
      const real = new Set([l.name, ...l.family.map(p => p.name)])
      const dead = new Set(l.family.filter(p => !p.alive).map(p => p.name))
      for (const p of l.family.filter(p => p.alive)) {
        const who = `${p.name} (${p.role}) at player age ${l.age}`
        if (householdRoles.includes(p.role)) {
          for (const child of p.children) assert.ok(real.has(child), `${who} has a child, ${child}, who isn't in the family`)
          assert.ok(!p.timeline.some(e => e.text.startsWith('Welcomed a baby')), `${who} had a baby no one in the family is`)
        }
        if (p.love.partner && dead.has(p.love.partner)) assert.fail(`${who} is still ${p.love.status} to ${p.love.partner}, who has died`)
        if (p.role === 'Stepparent' && p.love.status === 'married') {
          const wedding = l.entries.find(e => e.title === 'A blended family' && e.text.includes(` married ${p.name},`))
          assert.ok(wedding?.text.startsWith(`${p.love.partner} married `), `${who} is married to ${p.love.partner}, not the parent they wed`)
        }
        if (p.role === 'Stepparent' && p.love.status === 'widowed') widowed++
      }
      for (const half of l.family.filter(p => p.role === 'Half-sibling')) {
        assert.ok(l.family.some(p => p.role === 'Stepparent' && p.children.includes(half.name)), `${half.name} is on a stepparent's sheet`)
      }
    }
    for (const wedding of l.entries.filter(e => e.title === 'A blended family')) {
      weddings++
      const parent = wedding.text.slice(0, wedding.text.indexOf(' married '))
      const before = l.entries.filter(e => e !== wedding && e.age <= wedding.age && e.text.startsWith(parent + ' married '))
      assert.equal(before.length, 0, `${parent} married twice: ${before.map(e => e.text).join(' / ')}`)
    }
  }
  assert.ok(weddings > 100, `${weddings} blended families`)
  assert.ok(widowed > 0, 'some stepparents outlive the parent they married')
})

test('couples who are both in the family stay together until one dies', () => {
  for (let i = 0; i < 150; i++) {
    const old = fresh()
    Object.assign(old, {alive: false, age: 40})
    for (const p of old.family) if (parentRoles.includes(p.role)) p.age = 66
    const child = newcomer(old, 'Child', 12)
    old.family.push(child)
    const heir = continueLife(old, child.id)
    for (let year = 0; year < 30; year++) {
      heir.age++
      familyYear(heir)
      for (const p of heir.family.filter(p => p.alive)) {
        const partner = heir.family.find(f => f !== p && f.name === p.love.partner)
        if (partner) assert.ok(partner.alive && partner.love.partner === p.name, `${p.name} (${p.role}) is ${p.love.status} to ${partner.name}, who isn't with them`)
        const wasWith = heir.family.find(f => f !== p && f.alive && f.love.partner === p.name)
        if (wasWith) assert.equal(p.love.partner, wasWith.name, `${p.name} (${p.role}) left ${wasWith.name} without a word`)
      }
    }
  }
})

test('a quiet death still says when it happened', () => {
  const l = fresh()
  l.age = 50
  const friend = newcomer(l, 'Friend', 104)
  friend.bond = 20
  l.family.push(friend)
  familyYear(l)
  assert.equal(friend.alive, false)
  assert.ok(!l.entries.some(e => e.title === 'Remembering ' + friend.name), 'not close enough for the journal')
  assert.equal(diedLabel(l, friend), 'Died this year')
  l.age += 3
  assert.equal(diedLabel(l, friend), 'Died 3 years ago')
  assert.equal(deathNotice(l, friend), 'Died 3 years ago.')

  const aunt = newcomer(l, 'Aunt', 104)
  l.family.push(aunt)
  familyYear(l)
  assert.equal(deathNotice(l, aunt), 'Died this year. Remembered in your family journal.')
})

test('an old save keeps when people died and a household in step', () => {
  const l = fresh()
  l.age = 30
  const gran = l.family.find(p => p.role === 'Grandparent')!
  gran.alive = false
  l.entries.unshift({id: 'gone', age: 12, category: 'Family', title: 'Remembering ' + gran.name, text: ''})
  const lostTrack = newcomer(l, 'Friend', 80)
  lostTrack.alive = false
  l.family.push(lostTrack)
  const sheetFields = ['stats', 'skills', 'degree', 'studying', 'career', 'status', 'wealth', 'love', 'children', 'agenda', 'interests', 'known', 'confirmed', 'timeline', 'news']
  const family = l.family.map(p => {
    const old = {...p, health: p.stats.health, occupation: 'Retired'} as Record<string, unknown>
    for (const key of sheetFields) delete old[key]
    return old
  })
  const up = migrate({version: 11, active: l.id, earned: ['birth'], lives: [{...l, family}]}) as {lives: Life[]}
  assert.ok(validSave(up))
  const people = up.lives[0].family
  assert.equal(people.find(p => p.name === gran.name)!.died, l.birthYear + 12)
  assert.equal(people.find(p => p.name === lostTrack.name)!.died, undefined)
  const mother = people.find(p => p.role === 'Mother')!, father = people.find(p => p.role === 'Father')!
  assert.deepEqual(mother.love, {status: 'married', partner: father.name})
  assert.deepEqual(father.love, {status: 'married', partner: mother.name})
  assert.ok(mother.children.includes(l.name))

  // A separated family: the mother has died, and the journal says the father remarried.
  const split = fresh()
  split.age = 12
  split.parentsTogether = false
  const mum = split.family.find(p => p.role === 'Mother')!, dad = split.family.find(p => p.role === 'Father')!
  mum.alive = false
  const step = newcomer(split, 'Stepparent', dad.age)
  const half = newcomer(split, 'Half-sibling', 2)
  split.family.push(step, half)
  split.entries.unshift({id: 'wed', age: 8, category: 'Family', title: 'A blended family', text: `${dad.name} married ${step.name}, who became your stepparent.`})
  const oldFamily = split.family.map(p => {
    const old = {...p, health: p.stats.health} as Record<string, unknown>
    for (const key of sheetFields) delete old[key]
    return old
  })
  const upSplit = (migrate({version: 11, active: split.id, earned: ['birth'], lives: [{...split, family: oldFamily}]}) as {lives: Life[]}).lives[0].family
  const named = (name: string) => upSplit.find(p => p.name === name)!
  assert.deepEqual(named(step.name).love, {status: 'married', partner: dad.name})
  assert.deepEqual(named(dad.name).love, {status: 'married', partner: step.name})
  assert.ok(named(step.name).children.includes(half.name) && named(dad.name).children.includes(half.name))
})

test('a person\'s page names their partner', () => {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  l.age = 30
  // The player's partner is with "you".
  const date = meetCandidate(l, 'date')
  acceptCandidate(l)
  assert.deepEqual(loveLine(l, date), {words: 'Dating', partner: {name: 'you'}})
  date.role = 'Spouse'
  date.love = {status: 'married', partner: l.name}
  assert.deepEqual(loveLine(l, date), {words: 'Married to', partner: {name: 'you'}})
  // A partner in the family links to their page; anyone else is named.
  const mother = l.family.find(p => p.role === 'Mother')!
  const father = l.family.find(p => p.role === 'Father')!
  assert.deepEqual(loveLine(l, mother), {words: 'Married to', partner: {name: father.name, personId: father.id}})
  const friend = newcomer(l, 'Friend', 30)
  friend.love = {status: 'dating', partner: 'Robin Vale'}
  assert.deepEqual(loveLine(l, friend), {words: 'Dating', partner: {name: 'Robin Vale'}})
  friend.love = {status: 'single'}
  assert.deepEqual(loveLine(l, friend), {words: 'Single'})
  friend.love = {status: 'widowed'}
  assert.deepEqual(loveLine(l, friend), {words: 'Widowed'})
})

test('couples the player matched move on together: they marry, split or have babies as one', () => {
  const l = fresh()
  l.age = 30
  l.family = l.family.filter(p => p.role === 'Mother' || p.role === 'Father')
  const pairs: [Person, Person][] = []
  for (let n = 0; n < 30; n++) {
    const a = newcomer(l, 'Friend', 24)
    const b = newcomer(l, 'Colleague', 24)
    a.stats.happiness = b.stats.happiness = 70
    a.stats.health = b.stats.health = 95
    a.love = {status: 'dating', partner: b.name}
    b.love = {status: 'dating', partner: a.name}
    a.memories = ['matched']
    b.memories = ['matched']
    l.family.push(a, b)
    pairs.push([a, b])
  }
  for (let year = 0; year < 20; year++) {
    familyYear(l)
    // While they are together, both halves always tell the same story.
    for (const [a, b] of pairs) {
      if (a.love.partner !== b.name && b.love.partner !== a.name) continue
      assert.equal(a.love.status, b.love.status)
      assert.equal(a.love.partner, b.name)
      assert.equal(b.love.partner, a.name)
      assert.deepEqual(a.children, b.children)
    }
  }
  const married = pairs.filter(([a]) => a.love.status === 'married').length
  assert.ok(married >= 6, `${married} of 30 matched pairs married in 20 years`)
  // So the Matchmaker achievement can be earned by play.
  discover(l)
  assert.ok(l.achievements.includes('matchmaker'))
})
