import type {Holding, Life} from './types.ts'

/** The four asset pages under Assets → Your assets. */
export type AssetCategory = 'Items' | 'Valuables' | 'Properties' | 'Vehicles'
export const assetCategories: AssetCategory[] = ['Items', 'Valuables', 'Properties', 'Vehicles']

const categoryByKind: Record<string, AssetCategory> = {
  Home: 'Properties',
  Car: 'Vehicles', Motorcycle: 'Vehicles', Boat: 'Vehicles', Aircraft: 'Vehicles', Bike: 'Vehicles',
  Luxury: 'Valuables', Art: 'Valuables', Collectible: 'Valuables', Stocks: 'Valuables', Bonds: 'Valuables',
}
/** Which page a kind of holding is shown on; anything unlisted is an item. */
export const categoryOf = (kind: string): AssetCategory => categoryByKind[kind] ?? 'Items'

/** Homes and vehicles have a condition that wears; everything else keeps a simple value. */
export const wears = (h: Holding) => categoryOf(h.kind) === 'Properties' || categoryOf(h.kind) === 'Vehicles'

/** What condition does to a home's or vehicle's value: 55% when ruined, 100% when perfect. */
export const conditionFactor = (condition: number) => 0.55 + 0.45 * condition / 100

const rate = 0.04
const years = 25
/** A 25-year mortgage at 4% on `principal`, paid once a year. */
export function mortgageFor(principal: number) {
  return {balance: principal, payment: Math.round(principal * rate / (1 - (1 + rate) ** -years))}
}

/** The home the player lives in, if they own one. */
export const livedIn = (l: Life) => l.assets.find(a => a.use === 'home')
