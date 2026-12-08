export interface Country {
  flag: string
  /** Story requirement tag, so events.json can target this country (e.g. "requires": ["japan"]). */
  tag: string
  cities: string[]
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
}

export const countries: Record<string, Country> = {
  'United States': {flag: '🇺🇸', tag: 'usa', cities: ['Portland', 'Austin', 'Seattle', 'Boston'], currency: 'USD', exchange: 1, tax: 0.2, cost: 1, wages: 1, medical: 250},
  'Canada': {flag: '🇨🇦', tag: 'canada', cities: ['Vancouver', 'Halifax', 'Ottawa', 'Calgary'], currency: 'CAD', exchange: 1.35, tax: 0.23, cost: 0.94, wages: 0.96, medical: 35},
  'United Kingdom': {flag: '🇬🇧', tag: 'uk', cities: ['Bristol', 'York', 'Leeds', 'Cardiff'], currency: 'GBP', exchange: 0.78, tax: 0.21, cost: 0.92, wages: 0.93, medical: 25},
  'Japan': {flag: '🇯🇵', tag: 'japan', cities: ['Kyoto', 'Kobe', 'Sapporo', 'Sendai'], currency: 'JPY', exchange: 145, tax: 0.18, cost: 0.82, wages: 0.88, medical: 60},
}

export const countryNames = Object.keys(countries)
