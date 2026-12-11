// Test helper (not a test file): put a given item into a store's stock so a test can buy it, whatever the draw gave.
import {findStore} from '../src/data/stores.ts'
import {buyId, homeListing, vehicleListing} from '../src/sim/market.ts'
import {uid} from '../src/sim/random.ts'
import type {Life, Listing} from '../src/sim/types.ts'

/** Makes sure `itemId` is listed in `storeId` (at `price` if given) and returns the action id that buys it. */
export function stocked(l: Life, storeId: string, itemId: string, price?: number): string {
  const store = findStore(storeId)!
  const stock = l.market.stores[storeId]
  let listing = stock.listings.find(x => x.item === itemId)
  if (!listing) {
    const item = store.pool?.find(i => i.id === itemId)
    const home = store.homes?.find(h => h.id === itemId)
    const make = store.makes?.find(m => m.models.some(x => x.id === itemId))
    listing = item ? {id: uid(), item: item.id, name: item.name, emoji: item.emoji, kind: item.kind ?? '', price: item.price, upkeep: item.upkeep ?? 0} as Listing
      : home ? homeListing(l, home, new Set())
      : vehicleListing(l, make!, make!.models.find(x => x.id === itemId)!)
    stock.listings.push(listing)
  }
  if (price !== undefined) listing.price = price
  return buyId(storeId, listing)
}
