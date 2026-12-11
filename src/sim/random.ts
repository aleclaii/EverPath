export const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(value)))
/** Random integer from lo to hi, inclusive. */
export const roll = (lo: number, hi: number) => Math.floor(Math.random() * (hi - lo + 1)) + lo
export const chance = (probability: number) => Math.random() < probability
export const pick = <T,>(items: readonly T[]): T => items[roll(0, items.length - 1)]

/** One item, picked in proportion to its weight (negative weights count as 0). */
export function weighted<T>(items: readonly T[], weight: (item: T) => number): T {
  const weights = items.map(i => Math.max(0, weight(i)))
  let at = Math.random() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < items.length; i++) {
    at -= weights[i]
    if (at < 0) return items[i]
  }
  return items[items.length - 1]
}
export const uid = () => crypto.randomUUID()

/** A repeatable random number generator for a seed string (so a choice stays the same until the seed changes). */
export function seeded(seed: string) {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 3432918353), h = (h << 13) | (h >>> 19)
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

/** Up to `count` distinct items, in random order. */
export function sample<T>(items: readonly T[], count: number, random = Math.random): T[] {
  const pool = [...items]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}

/** `count` items picked in proportion to their `weight` (default 1); with `distinct`, each at most once (so no more than the pool holds). */
export function drawWeighted<T extends {weight?: number}>(pool: readonly T[], count: number, distinct: boolean, random = Math.random): T[] {
  const left = [...pool]
  const out: T[] = []
  while (out.length < count && left.length) {
    const total = left.reduce((sum, i) => sum + Math.max(0, i.weight ?? 1), 0)
    let at = random() * total
    let index = left.length - 1
    for (let i = 0; i < left.length; i++) {
      at -= Math.max(0, left[i].weight ?? 1)
      if (at < 0) { index = i; break }
    }
    out.push(left[index])
    if (distinct) left.splice(index, 1)
  }
  return out
}
