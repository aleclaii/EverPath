import {stores} from '../../data/stores.ts'
import {applyEffects, transfer} from '../effects.ts'
import {formatMoney, isAdult} from '../queries.ts'
import type {Holding} from '../types.ts'
import {inGroup, unlimited, type ActionSource, type ActionSpec} from './action.ts'

/** Money moves have no yearly limit; prices and credit limits keep them in check. */
const unlimitedIn = (group: string, category: string) => {
  const add = inGroup(group, category)
  return (spec: Parameters<typeof add>[0]) => add({limit: unlimited, ...spec})
}
const banking = unlimitedIn('Banking', 'Finances')
const business = unlimitedIn('Business', 'Career')

export const bankingActions: ActionSource = l => {
  if (!isAdult(l)) return []
  const out: ActionSpec[] = [banking({
    id: 'loan', emoji: '🏦', name: 'Take a small loan', description: `Borrow ${formatMoney(l, 2000)} at 4% annual interest.`, icon: 'wallet',
    locked: l.debt > 30000 ? 'Credit limit reached.' : '',
    run: () => {
      l.debt += 2000
      transfer(l, 2000, 'Personal loan')
      return `You borrowed ${formatMoney(l, 2000)}.`
    },
  })]
  if (l.debt > 0) {
    const payment = Math.min(l.debt, 500)
    out.push(banking({
      id: 'repay', emoji: '💳', name: 'Make a loan payment', description: 'Reduce your outstanding debt.', icon: 'wallet', cost: payment,
      run: () => {
        l.debt -= payment
        return `You paid ${formatMoney(l, payment)} toward outstanding debt.`
      },
    }))
  }
  out.push(banking({
    id: 'retirement', emoji: '🐷', name: 'Save for retirement', description: `Set aside ${formatMoney(l, 250)} with annual growth.`, icon: 'bank', cost: 250,
    run: () => {
      l.retirement += 250
      return `Your retirement balance grew by ${formatMoney(l, 250)}.`
    },
  }))
  if (l.retirement > 0 && l.age >= 60) out.push(banking({
    id: 'withdraw', emoji: '💰', name: 'Draw retirement savings', description: 'Move your savings into your bank balance.', icon: 'bank',
    run: () => {
      transfer(l, l.retirement, 'Retirement withdrawal')
      l.retirement = 0
      return 'Your retirement savings are available to spend.'
    },
  }))
  if (l.debt > 20000) out.push(banking({
    id: 'insolvency', emoji: '⚖️', name: 'File for bankruptcy', description: 'Give up your cash, savings and assets to discharge your debts.', icon: 'scale',
    run: () => {
      // Retirement savings go too, so borrowing into them before filing gains nothing.
      if (l.money > 0) transfer(l, -l.money, 'Bankruptcy')
      Object.assign(l, {debt: 0, retirement: 0, assets: [], business: null})
      applyEffects(l, {stress: 15})
      return 'Your cash, savings and assets were liquidated and your debts discharged.'
    },
  }))
  return out
}

/** A holding's emoji: the store item it was bought as, else one for its kind. */
const holdingEmoji = (a: Holding) => stores.flatMap(s => s.pool ?? []).find(i => i.name === a.name)?.emoji ?? (a.kind === 'Home' ? '🏠' : a.kind === 'Car' ? '🚗' : '📦')

/** Selling what the player owns. Buying happens in the marketplace (market.ts). */
export const holdingActions: ActionSource = l => l.assets.map(a => unlimitedIn('Your holdings', 'Finances')({
  id: 'sell-' + a.id, emoji: holdingEmoji(a), name: 'Sell ' + a.name, description: 'Market value ' + formatMoney(l, a.value), icon: 'coins',
  run: () => {
    transfer(l, a.value, 'Asset sale')
    l.assets = l.assets.filter(h => h.id !== a.id)
    return `You sold ${a.name} for ${formatMoney(l, a.value)}.`
  },
}))

const priceTiers = ['', 'budget', 'standard', 'premium']

export const businessActions: ActionSource = l => {
  if (!isAdult(l)) return []
  const shop = l.business
  if (!shop) return [business({
    id: 'found', emoji: '🏪', name: 'Open a neighborhood shop', description: 'Found a business and earn annual profits.', icon: 'shop', cost: 9000,
    run: () => {
      l.business = {name: 'Corner Market', capital: 9000, staff: 1, price: 2}
      return 'You opened Corner Market with one employee.'
    },
  })]
  return [
    business({
      id: 'hire', emoji: '🧑‍💼', name: 'Hire an employee', description: 'More staff sell more, but each adds less than the last.', icon: 'people', cost: 1200,
      run: () => {
        shop.staff++
        shop.capital += 800
        return `Your shop now employs ${shop.staff} people.`
      },
    }),
    business({
      id: 'price', emoji: '🏷️', name: 'Adjust shop prices', description: `Now ${priceTiers[shop.price]}. Budget is steady; premium is a gamble with a slight edge.`, icon: 'coins',
      run: () => {
        shop.price = (shop.price % 3) + 1
        return `Your prices are now ${priceTiers[shop.price]}.`
      },
    }),
    business({
      id: 'expand', emoji: '🏗️', name: 'Expand your shop', description: 'Add selling space and two employees. Building work adds only part of its cost to the shop’s value.', icon: 'shop', cost: 5000,
      run: () => {
        shop.capital += 3000
        shop.staff += 2
        return 'You opened a larger floor and hired two employees.'
      },
    }),
    business({
      id: 'sellbiz', emoji: '🤝', name: 'Sell the business', description: `Receive ${formatMoney(l, shop.capital)}.`, icon: 'wallet',
      run: () => {
        transfer(l, shop.capital, 'Business sale')
        l.business = null
        return `You sold ${shop.name}.`
      },
    }),
  ]
}
