import assert from 'node:assert/strict'
import test from 'node:test'
import {findAction} from '../src/sim/actions/index.ts'
import {createLife} from '../src/sim/life.ts'
import {drawMarket, stockOf} from '../src/sim/market.ts'
import {categoryOf, mortgageFor} from '../src/sim/ownership.ts'
import {netWorth} from '../src/sim/queries.ts'
import type {Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {startJob} from '../src/sim/work.ts'
import {finances} from '../src/sim/year.ts'
import {stocked} from './stockHelper.ts'

const adult = (money = 200_000) => {
  const l = createLife('Sam Rivera', 'Male', 'United States')
  Object.assign(l, {age: 30, money})
  drawMarket(l)
  return l
}
const buy = (l: Life, store: string, item: string, price?: number) => findAction(l, stocked(l, store, item, price))!

test('categories follow the spec table', () => {
  assert.equal(categoryOf('Home'), 'Properties')
  for (const k of ['Car', 'Motorcycle', 'Boat', 'Aircraft', 'Bike']) assert.equal(categoryOf(k), 'Vehicles', k)
  for (const k of ['Luxury', 'Art', 'Collectible', 'Stocks', 'Bonds']) assert.equal(categoryOf(k), 'Valuables', k)
  for (const k of ['Item', 'Toy', 'Instrument', 'Gizmo']) assert.equal(categoryOf(k), 'Items', k)
})

test('buying a home makes a lived-in holding with its own mortgage', () => {
  const l = adult()
  const listing = [...stockOf(l, 'realestate')!.listings].sort((a, b) => a.price - b.price)[0]
  const price = listing.price
  const down = Math.round(price * 0.2)
  findAction(l, stocked(l, 'realestate', listing.item))
  findAction(l, `buy-realestate-${listing.id}`)!.perform()
  assert.equal(l.money, 200_000 - down)
  const h = l.assets[0]
  assert.deepEqual(h.home, listing.home)
  assert.equal(h.condition, listing.condition)
  assert.equal(h.value, Math.round(price * 0.92))
  assert.equal(h.use, 'home')
  assert.deepEqual(h.mortgage, mortgageFor(price - down))
  assert.equal(l.debt, 0)
  assert.equal(h.city, l.city)
  assert.equal(h.country, l.country)
  assert.ok(!stockOf(l, 'realestate')!.listings.some(x => x.id === listing.id), 'the listing left the stock')
  assert.ok(validSave(JSON.parse(JSON.stringify({version: 13, active: l.id, lives: [l], earned: ['birth']}))))
})

test('a second home is not lived in', () => {
  const l = adult(1_000_000)
  buy(l, 'realestate', 'studio', 80_000).perform()
  buy(l, 'realestate', 'condo', 150_000).perform()
  assert.deepEqual(l.assets.map(a => a.use), ['home', 'empty'])
})

test('buying a vehicle needs the license and pays in full', () => {
  const l = adult(100_000)
  assert.equal(buy(l, 'cars', 'hatchback').reason, 'Requires a driving license.')
  l.licenses.push('car')
  const action = buy(l, 'cars', 'hatchback', 6000)
  action.perform()
  assert.equal(l.money, 94_000)
  const car = l.assets[0]
  assert.ok(car.vehicle?.make)
  assert.equal(car.value, Math.round(6000 * 0.92))
  assert.equal(car.kind, 'Car')
})

test('mortgage payments are part of the year\'s costs', () => {
  const l = adult(1_000_000)
  startJob(l, 'Business')
  buy(l, 'realestate', 'house', 400_000).perform()
  const h = l.assets[0]
  const {balance, payment} = h.mortgage!
  finances(l)
  assert.equal(h.mortgage!.balance, balance - (payment - Math.round(balance * 0.04)))
  const lived = l.lastExpense
  assert.ok(lived >= payment)
  // The same year with the home empty costs full housing instead.
  const again = adult(1_000_000)
  startJob(again, 'Business')
  buy(again, 'realestate', 'house', 400_000).perform()
  again.assets[0].use = 'empty'
  finances(again)
  assert.ok(again.lastExpense > lived)
})

test('net worth subtracts mortgages', () => {
  const l = adult(1_000_000)
  buy(l, 'realestate', 'house', 400_000).perform()
  const withLoan = netWorth(l)
  const owed = l.assets[0].mortgage!.balance
  delete l.assets[0].mortgage
  assert.equal(netWorth(l) - withLoan, owed)
})

test('bankruptcy clears mortgages too', () => {
  const l = adult(1_000_000)
  buy(l, 'realestate', 'house', 400_000).perform()
  l.money = 0
  l.debt = 50_000
  findAction(l, 'insolvency')!.perform()
  assert.equal(l.assets.length, 0)
  assert.equal(l.debt, 0)
})
