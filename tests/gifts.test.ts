import assert from 'node:assert/strict'
import test from 'node:test'
import {gifts, giftTiers, type Gift} from '../src/data/gifts.ts'
import {takeBars} from '../src/sim/bars.ts'
import {giftAction, giftActions, giftChoices, likesOf} from '../src/sim/gifts.ts'
import {createLife} from '../src/sim/life.ts'
import {newcomer} from '../src/sim/people.ts'
import {catalogActions} from '../src/sim/interact.ts'
import {energyLeft} from '../src/sim/energy.ts'
import {statNames} from '../src/sim/types.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

function setup(personAge = 30) {
  const l = createLife('Test Giver', 'Female', 'United States', 'Portland')
  l.age = 30
  l.money = 100000
  l.trait = 'Patient'
  for (const s of statNames) l.stats[s] = 50
  const p = newcomer(l, 'Friend', personAge)
  p.trait = 'Curious'
  p.bond = 50
  p.stats.happiness = 50
  p.memories = []
  p.agenda = null
  p.interests = []
  p.skills = {}
  l.family.push(p)
  return {l, p}
}

test('the data has enough original gifts, priced by tier', () => {
  assert.ok(gifts.length >= 40)
  assert.equal(new Set(gifts.map(g => g.id)).size, gifts.length)
  const range = {free: [0, 0], small: [5, 30], medium: [35, 150], big: [180, 700], splurge: [800, 2500]}
  for (const g of gifts) {
    assert.ok(g.price >= range[g.tier][0] && g.price <= range[g.tier][1], `${g.id} $${g.price}`)
    assert.match(g.name, /^(A|An|Two|Some) /, g.id)
    assert.ok(g.emoji && g.likes.length, g.id)
  }
})

test('the picker offers six gifts from free to costly, the same all year', () => {
  const l = createLife('Test Giver', 'Female', 'United States', 'Portland')
  l.age = 30
  const people = Array.from({length: 10}, () => newcomer(l, 'Friend', 30))
  l.family.push(...people)
  let changed = false
  for (const p of people) {
    const first = giftChoices(l, p)
    assert.equal(first.length, 6)
    assert.deepEqual(giftTiers.flatMap(t => first.filter(g => g.tier === t).map(() => t)), ['free', 'small', 'medium', 'medium', 'big', 'splurge'])
    for (let i = 1; i < 6; i++) assert.ok(first[i].price >= first[i - 1].price)
    assert.equal(first[0].price, 0)
    assert.deepEqual(giftChoices(l, p).map(g => g.id), first.map(g => g.id))
    l.age++
    if (giftChoices(l, p).map(g => g.id).join() !== first.map(g => g.id).join()) changed = true
    l.age--
  }
  assert.ok(changed)
})

test("gifts suit the person's age", () => {
  const {l, p} = setup()
  for (const age of [3, 15, 40]) {
    p.age = age
    for (const g of giftChoices(l, p)) assert.ok(age >= (g.minAge ?? 0) && age <= (g.maxAge ?? Infinity), `${age} ${g.id}`)
  }
})

test('every age gets a full picker', () => {
  for (const age of [1, 6, 12, 16, 30, 70]) {
    for (const tier of giftTiers) {
      const fitting = gifts.filter(g => g.tier === tier && age >= (g.minAge ?? 0) && age <= (g.maxAge ?? Infinity))
      assert.ok(fitting.length >= 2, `age ${age} ${tier}: ${fitting.length}`)
    }
  }
})

test('likes come from the aim, interests, personality and strong skills', () => {
  const {p} = setup()
  p.agenda = {aim: 'fortune', motive: 'security', progress: 0, drive: 50, since: 12}
  p.interests = ['mastery']
  p.skills = {music: 60, art: 49}
  const likes = likesOf(p)
  for (const x of ['money', 'fortune', 'craft', 'Curious', 'music']) assert.ok(likes.has(x), x)
  assert.ok(!likes.has('art'))
})

test('a gift they like lands better', () => {
  const {l, p} = setup()
  const mk = (id: string, likes: string[]): Gift => ({id, name: 'A test gift', emoji: '🎁', tier: 'medium', price: 500, likes})
  const bar = (g: Gift) => {
    l.thisYear = []
    p.bond = 50
    takeBars()
    withRandom(0.5, () => giftAction(l, p, g).perform())
    return takeBars()[0].value
  }
  // Curious is the person's own personality. Price 500 adds 5 for the price; liking adds 15 more.
  const fits = bar(mk('fits', ['Curious']))
  const misses = bar(mk('misses', ['Generous']))
  assert.equal(misses, 55)
  assert.equal(fits, 70)
})

test('a costlier tier is worth more bond, so the free gift is not always best', () => {
  const bond = (tier: Gift['tier']) => {
    const {l, p} = setup()
    // Under 50, the price adds nothing to the score: 50 at the pinned random, a strength of 0.72.
    withRandom(0.5, () => giftAction(l, p, {id: tier, name: 'A test gift', emoji: '🎁', tier, price: 40, likes: []}).perform())
    return p.bond - 50
  }
  // Full-strength bonds 6, 8, 10, 12 and 14 at 0.72.
  assert.deepEqual(giftTiers.map(bond), [4, 6, 7, 9, 10])
})

test('giving spends the price and shares the gift limit', () => {
  const {l, p} = setup()
  l.thisYear = []
  const choices = giftActions(l, p)
  const medium = choices.find(a => a.cost >= 35 && a.cost <= 150)!
  const before = l.money
  withRandom(0.5, () => medium.perform())
  assert.equal(l.money, before - medium.cost)
  const others = giftActions(l, p).filter(a => a.id !== medium.id)
  withRandom(0.5, () => {
    others[0].perform()
    others[1].perform()
  })
  const money = l.money
  const bond = p.bond
  const text = withRandom(0.5, () => giftActions(l, p)[2].perform())
  assert.equal(l.money, money)
  assert.equal(p.bond, bond)
  assert.match(text, /won't make any more difference/)
  assert.deepEqual(l.ledger.find(e => e.label === medium.name)?.amount, -medium.cost)
})

test("the picker greys what the player can't afford, and the free gift still works", () => {
  const {l, p} = setup()
  l.thisYear = []
  l.money = 10
  const choices = giftActions(l, p)
  for (const a of choices) {
    if (a.cost > 10) assert.match(a.reason, /^You need /, a.id)
    else assert.equal(a.reason, '', a.id)
  }
  const free = choices[0]
  assert.equal(free.cost, 0)
  const bond = p.bond
  withRandom(0.5, () => free.perform())
  assert.notEqual(p.bond, bond)
  // With no energy left, every gift says so.
  const tired = setup()
  tired.l.money = 100000
  tired.l.thisYear = Array(energyLeft(tired.l)!).fill('energy')
  assert.equal(energyLeft(tired.l), 0)
  for (const a of giftActions(tired.l, tired.p)) assert.match(a.reason, /out of energy/, a.id)
})

test('the gift row opens the picker and its own run gives a free gift', () => {
  const {l, p} = setup()
  const row = catalogActions(l, p).find(a => a.id === 'gift')!
  assert.equal(row.opens, 'gift')
  assert.equal(row.cost, 0)
  l.thisYear = []
  // The free tier's 6 at a strength of 0.72.
  withRandom(0.5, () => row.perform())
  assert.equal(p.bond, 54)
})
