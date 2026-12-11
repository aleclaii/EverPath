import assert from 'node:assert/strict'
import test from 'node:test'
import {findStore, stores} from '../src/data/stores.ts'
import {available, findAction} from '../src/sim/actions/index.ts'
import {createLife} from '../src/sim/life.ts'
import {calendarYear, drawMarket, stockOf, vehicleListing} from '../src/sim/market.ts'
import {migrate} from '../src/sim/migrate.ts'
import {validSave} from '../src/sim/validation.ts'
import {advance} from '../src/sim/year.ts'
import type {Life} from '../src/sim/types.ts'

const adult = () => {
  const l = createLife('Sam Rivera', 'Male', 'United States')
  l.age = 30
  l.money = 50_000
  drawMarket(l)
  return l
}
const ids = (l: Life) => Object.values(l.market.stores).flatMap(s => s.listings.map(x => x.id))
const pinned = <T,>(value: number, fn: () => T): T => {
  const real = Math.random
  Math.random = () => value
  try { return fn() } finally { Math.random = real }
}

test('every store has a named stock of about ten listings', () => {
  const l = adult()
  const names = new Set<string>()
  for (const s of stores) {
    const stock = stockOf(l, s.id)!
    assert.ok(stock, s.id)
    assert.ok(!names.has(stock.name), `duplicate store name ${stock.name}`)
    names.add(stock.name)
    if (s.pool) {
      assert.equal(stock.listings.length, Math.min(10, s.pool.length), s.id)
      assert.equal(new Set(stock.listings.map(x => x.item)).size, stock.listings.length, `${s.id} repeats an item`)
    } else assert.equal(stock.listings.length, 10, s.id)
  }
})

test('home listings carry every fact, with unique addresses', () => {
  const l = adult()
  const types = findStore('realestate')!.homes!
  const addresses = Object.values(l.market.stores).flatMap(s => s.listings.flatMap(x => x.home ? [x.home.address] : []))
  assert.equal(new Set(addresses).size, addresses.length)
  for (const x of stockOf(l, 'realestate')!.listings) {
    const type = types.find(t => t.id === x.item)!
    const h = x.home!
    assert.ok(h.beds >= type.beds[0] && h.beds <= type.beds[1], `${x.item} beds`)
    assert.ok(h.baths >= type.baths[0] && h.baths <= type.baths[1], `${x.item} baths`)
    assert.ok(h.sqft >= type.sqft[0] && h.sqft <= type.sqft[1], `${x.item} sqft`)
    const age = calendarYear(l) - h.built
    assert.ok(age >= type.age[0] && age <= type.age[1], `${x.item} age ${age}`)
    assert.ok(x.condition! >= 0 && x.condition! <= 100)
    assert.ok(x.price > 0)
    assert.equal(x.kind, 'Home')
  }
})

test('vehicle listings carry make, model, year and mileage', () => {
  const l = adult()
  for (const x of stockOf(l, 'cars')!.listings) {
    assert.ok(x.vehicle!.year <= calendarYear(l))
    assert.ok(x.vehicle!.mileage >= 0)
    assert.ok(x.name.startsWith(x.vehicle!.make))
  }
  const make = findStore('cars')!.makes![0]
  const fresh = pinned(0.05, () => vehicleListing(l, make, make.models[0]))
  const worn = pinned(0.95, () => vehicleListing(l, make, make.models[0]))
  assert.ok(fresh.vehicle!.year > worn.vehicle!.year)
  assert.ok(fresh.price > worn.price)
})

test('stock is redrawn at age-up and on a move, never on its own', () => {
  const l = adult()
  const before = ids(l)
  stockOf(l, 'cars')
  available(l, 'Assets')
  assert.deepEqual(ids(l), before)
  advance(l)
  const afterYear = ids(l)
  l.pending = null
  l.moments = []
  assert.ok(afterYear.every(id => !before.includes(id)))
  findAction(l, 'move-canada')!.perform()
  assert.equal(l.market.city, l.city)
  assert.ok(ids(l).every(id => !afterYear.includes(id)))
})

test('a version 12 save upgrades with stock and converted holdings', () => {
  const l = adult() as unknown as Record<string, unknown>
  delete l.market
  l.assets = [
    {id: 'a', name: 'Family house', kind: 'Home', value: 390000, upkeep: 5500},
    {id: 'b', name: 'Used hatchback', kind: 'Car', value: 4000, upkeep: 550},
    {id: 'c', name: 'Brass telescope', kind: 'Collectible', value: 300, upkeep: 0},
  ]
  const save = migrate({version: 12, active: l.id, lives: [l], earned: ['birth']}) as {version: number; lives: Life[]}
  assert.ok(validSave(save))
  assert.equal(save.version, 13)
  const [home, car, scope] = save.lives[0].assets
  assert.equal(home.item, 'house')
  assert.equal(home.condition, 70)
  assert.equal(home.use, 'home')
  assert.ok(home.home?.address)
  assert.equal(home.mortgage, undefined)
  assert.equal(car.condition, 60)
  assert.ok(car.vehicle?.make)
  assert.equal(scope.item, undefined)
  assert.ok(save.lives[0].market)
})

test('validation rejects a broken market or holding', () => {
  const l = adult()
  const save = {version: 13, active: l.id, lives: [l], earned: ['birth']}
  assert.ok(validSave(save))
  const noPrice = structuredClone(save)
  delete (noPrice.lives[0].market.stores.cars.listings[0] as {price?: number}).price
  assert.ok(!validSave(noPrice))
  const castle = structuredClone(save)
  castle.lives[0].assets.push({id: 'x', name: 'Odd', kind: 'Home', value: 1, upkeep: 0, use: 'castle' as never})
  assert.ok(!validSave(castle))
})
