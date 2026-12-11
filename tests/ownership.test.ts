import assert from 'node:assert/strict'
import test from 'node:test'
import {findAction} from '../src/sim/actions/index.ts'
import {createLife} from '../src/sim/life.ts'
import {drawMarket, stockOf} from '../src/sim/market.ts'
import {homeIssues} from '../src/data/issues.ts'
import {appreciation} from '../src/data/stores.ts'
import {countries} from '../src/data/countries.ts'
import {categoryOf, conditionFactor, mortgageFor, ownershipYear} from '../src/sim/ownership.ts'
import {netWorth} from '../src/sim/queries.ts'
import type {Holding, Life} from '../src/sim/types.ts'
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

const pinned = <T,>(value: number, fn: () => T): T => {
  const real = Math.random
  Math.random = () => value
  try { return fn() } finally { Math.random = real }
}
const home = (l: Life, condition: number, built: number, extra: Partial<Holding> = {}): Holding => {
  const h: Holding = {id: `h${l.assets.length}`, name: 'Family house', kind: 'Home', value: 300_000, upkeep: 5000, item: 'house', condition,
    home: {address: `${l.assets.length + 1} Cedar Lane`, type: 'Family house', beds: 3, baths: 2, sqft: 1800, built}, use: 'empty', city: l.city, country: l.country, ...extra}
  l.assets.push(h)
  return h
}
const car = (l: Life, condition: number, mileage: number): Holding => {
  const h: Holding = {id: `c${l.assets.length}`, name: 'Johnda Civet', kind: 'Car', value: 5000, upkeep: 550, item: 'hatchback', condition,
    vehicle: {make: 'Johnda', model: 'Civet', year: 2050, mileage}, city: l.city, country: l.country}
  l.assets.push(h)
  return h
}

test('homes and vehicles wear each year, faster when old, broken or driven hard', () => {
  const l = adult()
  const year = l.birthYear + l.age
  const fresh = home(l, 80, year)
  const old = home(l, 80, year - 60)
  const broken = home(l, 80, year, {issue: {text: 'The roof leaks', cost: 900}})
  const hatch = car(l, 80, 10_000)
  const worn = car(l, 80, 150_000)
  pinned(0.5, () => ownershipYear(l))
  const lost = (h: Holding) => 80 - h.condition!
  assert.ok(lost(fresh) >= 1 && lost(fresh) <= 3, `new home lost ${lost(fresh)}`)
  assert.ok(lost(old) > lost(fresh))
  assert.equal(lost(broken), lost(fresh) * 2)
  assert.ok(lost(hatch) >= 3 && lost(hatch) <= 7, `car lost ${lost(hatch)}`)
  assert.ok(lost(worn) > lost(hatch))
  const driven = hatch.vehicle!.mileage - 10_000
  assert.ok(driven >= 8000 && driven <= 15000, `drove ${driven}`)
})

test('value follows condition', () => {
  const l = adult()
  const year = l.birthYear + l.age
  const good = home(l, 90, year, {value: Math.round(300_000 * conditionFactor(90))})
  const poor = home(l, 30, year, {value: Math.round(300_000 * conditionFactor(30))})
  pinned(0.5, () => ownershipYear(l))
  const expected = conditionFactor(good.condition!) / conditionFactor(poor.condition!)
  assert.ok(Math.abs(good.value / poor.value - expected) / expected < 0.02)
})

test('low condition brings issues', () => {
  const l = adult()
  const year = l.birthYear + l.age
  const shabby = home(l, 20, year)
  const fine = home(l, 80, year)
  const already = home(l, 20, year, {issue: {text: 'The boiler is dead', cost: 2000}})
  pinned(0.01, () => ownershipYear(l))
  assert.ok(shabby.issue && homeIssues.some(i => i.text === shabby.issue!.text))
  assert.ok(shabby.issue!.cost >= 150)
  assert.ok(l.entries.some(e => e.text.includes(shabby.issue!.text.toLowerCase()) || e.text.includes(shabby.issue!.text)))
  assert.equal(fine.issue, undefined)
  assert.equal(already.issue!.text, 'The boiler is dead')
})

test('rent is taxed income, and tenants can be trouble', () => {
  const l = adult()
  const year = l.birthYear + l.age
  const let1 = home(l, 80, year, {use: 'rented'})
  home(l, 80, year, {use: 'empty'})
  const before = l.money
  pinned(0.5, () => ownershipYear(l))
  const rent = l.money - before
  const tax = countries[l.country].tax
  assert.ok(rent >= Math.floor(let1.value * 0.05 * (1 - tax)) - 1000 && rent <= Math.ceil(300_000 * 0.06 * (1 - tax)), `rent ${rent}`)
  assert.ok(l.ledger.some(e => e.label === `Rent from ${let1.home!.address}`))
  const l2 = adult()
  const troubled = home(l2, 80, year, {use: 'rented'})
  const money = l2.money
  pinned(0.01, () => ownershipYear(l2))
  assert.equal(l2.money, money, 'a bad tenant pays nothing')
  assert.ok(troubled.condition! < 80 - 3)
})

test('everyday items keep today\'s yearly value change', () => {
  const l = adult()
  l.assets.push({id: 't', name: 'Teddy bear', kind: 'Toy', value: 100, upkeep: 0}, {id: 's', name: 'Index fund', kind: 'Stocks', value: 1000, upkeep: 0})
  finances(l)
  assert.equal(l.assets[0].value, Math.round(100 * appreciation.Toy))
  assert.ok(l.assets[1].value >= 840 && l.assets[1].value <= 1230)
})
