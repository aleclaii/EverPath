import assert from 'node:assert/strict'
import test from 'node:test'
import {worldKinds} from '../src/data/worldEvents.ts'
import {createLife} from '../src/sim/life.ts'
import type {Life} from '../src/sim/types.ts'
import {applyWorld, inBoom, startEvent, worldConditions, worldCost, worldYear} from '../src/sim/world.ts'
import {bonusFactor} from '../src/sim/work.ts'
import {storyTraits} from '../src/sim/director.ts'
import {decide, eligible, stories} from '../src/sim/stories.ts'
import {economyYear, inDownturn} from '../src/sim/setbacks.ts'
import {advance} from '../src/sim/year.ts'
import {person} from '../src/sim/people.ts'

function pinned<T>(value: number, run: () => T): T {
  const random = Math.random
  Math.random = () => value
  try { return run() } finally { Math.random = random }
}

const year = (l: Life) => l.birthYear + l.age

function life(country = 'Canada'): Life {
  const l = createLife('Sam Rivera', 'Female', country)
  Object.assign(l, {age: 30, entries: []})
  l.stats.stress = 50
  l.stats.happiness = 50
  return l
}

/** Another country than the player's. */
const elsewhere = (l: Life, n = 0) => ['Fiji', 'Iceland', 'Chile', 'Japan'].filter(c => c !== l.country)[n]

test('kinds come in matched pairs', () => {
  const bad = worldKinds.filter(k => k.sign === -1)
  const good = worldKinds.filter(k => k.sign === 1)
  assert.equal(bad.length, 6)
  assert.equal(good.length, 6)
  for (const k of bad) {
    const o = worldKinds.find(x => x.kind === k.opposite)
    assert.ok(o, `${k.kind} has no opposite`)
    assert.equal(o!.sign, 1)
    assert.equal(o!.scope, k.scope)
    assert.deepEqual(o!.years, k.years)
    assert.equal(o!.weight, k.weight, `${k.kind} and ${o!.kind} weigh the same`)
  }
  for (const k of worldKinds) assert.ok(k.start.length >= 2 && (k.kind === 'news' || k.end.length >= 1), k.kind)
})

test('never more than three headlines a year', () => {
  const l = life()
  let total = 0
  for (let i = 0; i < 200; i++) {
    l.age++
    worldYear(l)
    const count = l.entries.filter(e => e.age === l.age && e.category === 'World').length
    assert.ok(count <= 3, `${count} headlines at ${l.age}`)
    total += count
  }
  assert.ok(total / 200 >= 1, `average ${total / 200}`)
  for (const e of l.entries) assert.ok(!e.title.includes('{') && !e.text.includes('{'), `${e.title} ${e.text}`)
})

test('a war never pits a country against itself', () => {
  const l = life()
  for (let i = 0; i < 500; i++) {
    const e = startEvent(l, 'war')
    assert.equal(e.countries.length, 2)
    assert.notEqual(e.countries[0], e.countries[1])
  }
})

test('events end and say so', () => {
  const l = life()
  const war = startEvent(l, 'war', [l.country, elsewhere(l)])
  war.ends = year(l) + 1
  assert.equal(worldConditions(l).wartime, true)
  l.age++
  worldYear(l)
  assert.equal(worldConditions(l).wartime, false)
  assert.equal(worldConditions(l).peacetime, true)
  assert.ok(l.entries.some(e => e.category === 'World' && e.age === l.age && (e.title + e.text).includes(elsewhere(l)) && e.text.endsWith('This is your country.')), 'an ending headline')
})

test('only touching events change the player', () => {
  const l = life()
  startEvent(l, 'war', [elsewhere(l), elsewhere(l, 1)])
  applyWorld(l)
  assert.equal(l.stats.stress, 50)
  assert.equal(worldCost(l), 1)

  l.world.events = []
  startEvent(l, 'war', [l.country, elsewhere(l)])
  applyWorld(l)
  assert.equal(l.stats.stress, 55)
  assert.equal(l.stats.happiness, 46)
  assert.ok(Math.abs(worldCost(l) - 1.1) < 1e-9)

  l.world.events = []
  l.stats.stress = 50
  startEvent(l, 'alliance', [l.country, elsewhere(l)])
  applyWorld(l)
  assert.equal(l.stats.stress, 45)
  assert.ok(Math.abs(worldCost(l) - 0.9) < 1e-9)

  l.world.events = []
  for (let i = 0; i < 4; i++) startEvent(l, 'crisis', [l.country])
  assert.ok(Math.abs(worldCost(l) - 1.2) < 1e-9)
  l.world.events = []
  for (let i = 0; i < 4; i++) startEvent(l, 'strong-currency', [l.country])
  assert.ok(Math.abs(worldCost(l) - 0.8) < 1e-9)
})

test('a region-wide event touches every country in the region, and the world touches everyone', () => {
  const l = life('Indonesia')
  startEvent(l, 'disaster', [], 'southeast-asian')
  assert.equal(worldConditions(l).disaster, true)
  l.world.events = []
  startEvent(l, 'pandemic')
  assert.equal(worldConditions(l).pandemic, true)
})

test('moving away ends the effects', () => {
  const l = life()
  startEvent(l, 'war', [l.country, elsewhere(l)])
  assert.equal(worldConditions(l).wartime, true)
  l.country = 'Brazil'
  assert.equal(worldConditions(l).wartime, false)
  applyWorld(l)
  assert.equal(l.stats.stress, 50)
  assert.equal(worldCost(l), 1)
})

test('recessions and booms reach the economy', () => {
  const l = life()
  l.economy.downturn = 0
  startEvent(l, 'recession', [l.country])
  applyWorld(l)
  assert.ok(l.economy.downturn > 0)
  const calm = bonusFactor(l)
  l.world.events = []
  startEvent(l, 'boom', [l.country])
  applyWorld(l)
  assert.equal(l.economy.downturn, 0)
  assert.equal(inBoom(l), true)
  assert.ok(Math.abs(bonusFactor(l) / calm - 1.25 / 0.6) < 1e-9)
})

test('every condition key is always present', () => {
  const keys = Object.keys(worldConditions(life())).sort()
  assert.deepEqual(keys, ['boom', 'breakthrough', 'bumper', 'celebration', 'crisis', 'disaster', 'pandemic', 'peacetime', 'strongcurrency', 'unrest', 'wartime'])
})

test('tones scale the world', () => {
  const started = (tone: Life['tone']) => {
    const l = life()
    l.tone = tone
    const ids = new Set<string>()
    for (let i = 0; i < 300; i++) {
      l.age++
      worldYear(l)
      for (const e of l.world.events) ids.add(e.id)
    }
    return ids.size
  }
  assert.ok(started('Eventful') > started('Quiet'))
})

const negative = ['wartime', 'disaster', 'unrest', 'crisis', 'pandemic']
const positive = ['peacetime', 'bumper', 'celebration', 'boom', 'strongcurrency', 'breakthrough']

test('heavy stories balance and need a touching event', () => {
  const needs = (keys: string[]) => stories.filter(s => s.requires?.some(r => keys.includes(r)))
  const bad = needs(negative)
  const good = needs(positive)
  assert.equal(bad.length, 8)
  assert.equal(good.length, 8)
  for (const key of [...negative, ...positive]) assert.ok(stories.some(s => s.requires?.includes(key)), `no story needs ${key}`)
  const dramatic = (list: typeof stories) => list.filter(s => storyTraits(s).intensity === 'dramatic').length
  assert.equal(dramatic(bad), dramatic(good))
  for (const s of [...bad, ...good]) {
    assert.notEqual(storyTraits(s).intensity, 'everyday', s.id)
    for (const c of s.choices) assert.ok((c.effects.health ?? 0) >= -15, `${s.id}: ${c.text}`)
  }
  for (const s of good) assert.equal(storyTraits(s).mood, 'hopeful', s.id)
  for (const s of bad) assert.notEqual(storyTraits(s).mood, 'hopeful', s.id)
  const l = life()
  l.world.events = []
  for (const s of [...bad, ...good]) assert.equal(eligible(s, l), false, s.id)
})

// Fixes from the final review.

test('a world recession lasts as long as its headlines say, through the age-up', () => {
  const l = life()
  l.economy.downturn = 0
  const start = year(l) + 1
  l.world.events.push({id: 'r1', kind: 'recession', countries: [l.country], started: start, ends: start + 2})
  const recovered = () => l.entries.some(e => e.age === l.age && e.title === 'The economy recovers')
  const ageUp = () => { l.pending = null; l.generated = null; pinned(0.99, () => advance(l)) }
  ageUp()
  assert.ok(inDownturn(l), 'in recession in its first year')
  assert.ok(!recovered())
  ageUp()
  assert.ok(inDownturn(l), 'in recession in its last year')
  assert.ok(!recovered())
  ageUp()
  assert.ok(!inDownturn(l))
  assert.ok(recovered(), 'recovers the year the headline says it ends')
})

test('a war at home can start a downturn that outlasts its first age-up', () => {
  const l = life()
  l.economy.downturn = 0
  startEvent(l, 'war', [l.country, elsewhere(l)])
  // A random value of 0 hits the 30% chance and the shortest roll.
  pinned(0, () => applyWorld(l))
  pinned(0.99, () => economyYear(l))
  assert.ok(inDownturn(l))
  assert.ok(l.entries.some(e => e.title === 'A downturn'))
})

test('every year starts at least one world event, even in a quiet life', () => {
  const l = life()
  l.tone = 'Quiet'
  for (let i = 0; i < 200; i++) {
    l.age++
    worldYear(l)
    assert.ok(l.world.events.some(e => e.started === year(l)), `no event at ${l.age}`)
  }
})

test('headlines give "the" to countries that take it', () => {
  for (let i = 0; i < 30; i++) {
    const l = life()
    const war = startEvent(l, 'war', ['United States', 'Netherlands'])
    war.ends = year(l) + 1
    l.age++
    worldYear(l)
    const text = l.entries.filter(e => e.category === 'World').map(e => e.title + ' | ' + e.text).join(' / ')
    assert.match(text, /United States/)
    assert.doesNotMatch(text, /(?<![Tt]he )(United States|Netherlands)/, text)
  }
})

test('war stories reach only the people they fit', () => {
  const byId = (id: string) => stories.find(s => s.id === id)!
  assert.ok((byId('called_up').maxAge ?? 150) <= 50)
  for (const id of ['peace_new_job', 'boom_side_work']) assert.ok((byId(id).maxAge ?? 150) <= 70, id)
  for (const id of ['korean_hagwon_nights', 'chinese_gaokao_pressure']) {
    assert.ok(byId(id).requires!.includes('student'), id)
    assert.ok((byId(id).maxAge ?? 150) <= 18, id)
  }
  const l = life()
  l.family = l.family.filter(p => !['Sibling', 'Half-sibling', 'Stepsibling'].includes(p.role))
  const sibling = person('Sibling', 12, l.naming)
  l.family.push(sibling)
  startEvent(l, 'war', [l.country, elsewhere(l)])
  assert.equal(eligible(byId('sibling_called_up'), l), false, 'a child is never called up')
  sibling.age = 25
  assert.equal(eligible(byId('sibling_called_up'), l), true)
  l.pending = 'sibling_called_up'
  pinned(0.99, () => decide(l, 0))
  assert.ok(sibling.memories?.includes('serving'))

  // Only a sibling who went to war comes home from it.
  l.world.events = [{id: 'w', kind: 'war', countries: [l.country, elsewhere(l)], started: year(l) - 3, ends: year(l) - 1}]
  assert.equal(worldConditions(l).peacetime, true)
  sibling.memories = []
  assert.equal(eligible(byId('home_safe'), l), false, 'no sibling went to war')
  sibling.memories = ['serving']
  assert.equal(eligible(byId('home_safe'), l), true)
})
