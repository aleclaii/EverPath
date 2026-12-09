import {africa} from './world/africa.ts'
import {asia} from './world/asia.ts'
import {europe} from './world/europe.ts'
import {northAmerica} from './world/northAmerica.ts'
import {oceania} from './world/oceania.ts'
import {southAmerica} from './world/southAmerica.ts'

export const continents = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'] as const
export type Continent = (typeof continents)[number]

/**
 * One country as written in `src/data/world/`. A detailed country sets `tax` and `medical` and
 * has at least four cities; a scaffold gives only its basics and gets the rest from `income`.
 */
export interface CountrySeed {
  name: string
  /** ISO 3166 two-letter code; the flag is drawn from it. */
  iso: string
  /** ISO 4217 currency code. */
  currency: string
  /** Local currency units per game dollar (approximate, mid-2025). */
  exchange: number
  /** Rough income per person in thousands of US dollars, adjusted for prices. Sets wages and living costs. */
  income: number
  /** A list of cities, or cities grouped by region (state, province, nation). */
  cities: string[] | Record<string, string[]>
  /** Income tax rate. Leave out for a scaffold. */
  tax?: number
  /** Price of an adult doctor visit in game dollars. Leave out for a scaffold. */
  medical?: number
  /** Overrides for the countries tuned before wages came from income. */
  wages?: number
  cost?: number
  /** Story requirement tag; defaults to the name in lower case with underscores. */
  tag?: string
  /** The naming region (src/data/naming/) its people's names come from. */
  naming: string
  /** Many immigrants: 30% of new people have names from another region instead of 15%. */
  diverse?: boolean
}

export interface Country {
  name: string
  iso: string
  flag: string
  /** Story requirement tag, so events.json can target this country (e.g. "requires": ["japan"]). */
  tag: string
  continent: Continent
  /** Cities in display order, each with its region (empty when the country lists none). */
  cities: string[]
  regions: {name: string; cities: string[]}[]
  currency: string
  /** Local currency units per game dollar. All game values are stored in game dollars. */
  exchange: number
  /** Income tax rate. */
  tax: number
  /** Living-cost multiplier. */
  cost: number
  /** Salary multiplier. */
  wages: number
  /** Price of a doctor visit for adults, in game dollars. */
  medical: number
  /** False for a scaffold: playable, with its economy estimated from income and only a few cities. */
  detailed: boolean
  /** The naming region its people's names come from. */
  naming: string
  diverse: boolean
}

const round2 = (n: number) => Math.round(n * 100) / 100
const clampTo = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

/**
 * Wages and living costs from income relative to the United States (85). Both are compressed
 * (a country with a tenth of the income pays about 40% of US wages) because store prices are the
 * same everywhere, and costs fall a little faster than wages so poorer countries stay playable.
 */
export function economy(income: number) {
  const ratio = income / 85
  return {wages: round2(clampTo(ratio ** 0.4, 0.2, 1.15)), cost: round2(clampTo(ratio ** 0.45, 0.2, 1.2))}
}

const flagOf = (iso: string) => String.fromCodePoint(...[...iso.toUpperCase()].map(c => 0x1f1e6 + c.charCodeAt(0) - 65))
export const tagOf = (name: string) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')

function build(seed: CountrySeed, continent: Continent): Country {
  const regions = Array.isArray(seed.cities) ? [{name: '', cities: seed.cities}] : Object.entries(seed.cities).map(([name, cities]) => ({name, cities}))
  const estimate = economy(seed.income)
  const wages = seed.wages ?? estimate.wages
  return {
    name: seed.name,
    iso: seed.iso,
    flag: flagOf(seed.iso),
    tag: seed.tag ?? tagOf(seed.name),
    continent,
    cities: regions.flatMap(r => r.cities),
    regions,
    currency: seed.currency,
    exchange: seed.exchange,
    tax: seed.tax ?? (seed.income >= 40 ? 0.24 : seed.income >= 15 ? 0.17 : 0.11),
    cost: seed.cost ?? estimate.cost,
    wages,
    medical: seed.medical ?? Math.round(10 + 40 * wages),
    detailed: seed.tax !== undefined && seed.medical !== undefined,
    naming: seed.naming,
    diverse: seed.diverse ?? false,
  }
}

const seeds: [Continent, CountrySeed[]][] = [
  ['Africa', africa], ['Asia', asia], ['Europe', europe],
  ['North America', northAmerica], ['South America', southAmerica], ['Oceania', oceania],
]

export const countries: Record<string, Country> = Object.fromEntries(
  seeds.flatMap(([continent, list]) => list.map(seed => [seed.name, build(seed, continent)])),
)

/** Every country name, alphabetical. */
export const countryNames = Object.keys(countries).sort((a, b) => a.localeCompare(b))

/** Countries whose name takes "the" in a sentence. */
const takesThe = new Set([
  'Bahamas', 'Central African Republic', 'Comoros', 'Democratic Republic of the Congo', 'Dominican Republic', 'Gambia', 'Maldives',
  'Marshall Islands', 'Netherlands', 'Philippines', 'Republic of the Congo', 'Seychelles', 'Solomon Islands', 'United Arab Emirates',
  'United Kingdom', 'United States',
])

/** A country's name as it reads in a sentence: "the Netherlands", "France". */
export const countryPhrase = (name: string) => takesThe.has(name) ? `the ${name}` : name

/** Countries with full detail; random new lives start in one of these. */
export const detailedCountries = countryNames.filter(n => countries[n].detailed)

/** The countries of one continent, alphabetical. */
export const countriesIn = (continent: Continent) => countryNames.map(n => countries[n]).filter(c => c.continent === continent)

/** The region (state, province…) a city is in, or '' when the country lists no regions. */
export const regionOf = (country: string, city: string) => countries[country]?.regions.find(r => r.cities.includes(city))?.name ?? ''
