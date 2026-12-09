// The live world: events between real countries start, last for years and end, each with a
// headline in the journal. Events that touch the player's country nudge their life (light
// effects) and open stories (worldConditions). Kinds and headlines: src/data/worldEvents.ts.
import {countries, countryNames, countryPhrase} from '../data/countries.ts'
import {findNaming, namingRegions} from '../data/naming/index.ts'
import {disasterNouns, disasterTitles, findWorldKind, homeShare, lightEffect, worldKinds, type WorldKind, type WorldKindData} from '../data/worldEvents.ts'
import {applyEffects, log} from './effects.ts'
import {flavorOf, namingOf} from './naming.ts'
import {chance, pick, roll, uid} from './random.ts'
import {knobs} from './tone.ts'
import type {Life, WorldEvent} from './types.ts'

const currentYear = (l: Life) => l.birthYear + l.age
const baseRegions = namingRegions.filter(r => !r.parent)

/** Whether an event is still going this year. */
const active = (l: Life, e: WorldEvent) => e.started <= currentYear(l) && currentYear(l) < e.ends

/** Whether an event reaches the player: their country is involved, it covers their naming region, or it covers the world. */
export function touches(l: Life, e: WorldEvent) {
  if (findWorldKind(e.kind).scope === 'world') return true
  if (e.countries.includes(l.country)) return true
  if (!e.region) return false
  const own = namingOf(l.country)
  return e.region === own || e.region === findNaming(own).parent
}

/** World events going on now that reach the player. */
export const touching = (l: Life) => l.world.events.filter(e => active(l, e) && touches(l, e))
const signOf = (e: WorldEvent) => findWorldKind(e.kind).sign

/** Living costs: 10% up for each harmful event touching the player, 10% down for each helpful one, within 20%. */
export function worldCost(l: Life) {
  const shift = touching(l).reduce((sum, e) => sum - signOf(e) * lightEffect.cost, 0)
  return 1 + Math.max(-lightEffect.costCap, Math.min(lightEffect.costCap, shift))
}

/** A boom in the player's country makes bonuses bigger (work.ts). */
export const inBoom = (l: Life) => touching(l).some(e => e.kind === 'boom')

/** Story conditions from the world; every key is always present. */
export function worldConditions(l: Life): Record<string, boolean> {
  const now = touching(l)
  const has = (kind: WorldKind) => now.some(e => e.kind === kind)
  const year = currentYear(l)
  const recentPeace = l.world.events.some(e => e.kind === 'war' && touches(l, e) && e.ends <= year && year - e.ends <= 2)
  return {
    wartime: has('war'),
    peacetime: !has('war') && recentPeace,
    disaster: has('disaster'),
    bumper: has('bumper'),
    unrest: has('unrest'),
    celebration: has('celebration'),
    crisis: has('crisis'),
    strongcurrency: has('strong-currency'),
    pandemic: has('pandemic'),
    breakthrough: has('breakthrough'),
    boom: has('boom'),
  }
}

/** Two different countries, never a pair already at war. */
function pickPair(l: Life, home: boolean, kind: WorldKind): string[] {
  for (let tries = 0; tries < 50; tries++) {
    const a = home ? l.country : pick(countryNames)
    const b = pick(countryNames.filter(c => c !== a))
    const pair = chance(0.5) ? [a, b] : [b, a]
    const clash = kind === 'war' && l.world.events.some(e => e.kind === 'war' && active(l, e) && e.countries.includes(a) && e.countries.includes(b))
    if (!clash) return pair
  }
  return [pick(countryNames.filter(c => c !== l.country)), l.country]
}

/** Start an event. Countries (and a region) are picked at random unless given; `home` aims it at the player. */
export function startEvent(l: Life, kind: WorldKind, given?: string[], region?: string, home = false): WorldEvent {
  const data = findWorldKind(kind)
  let picked: string[] = []
  let place = region
  if (given) picked = given
  else if (data.scope === 'pair') picked = pickPair(l, home, kind)
  else if (data.scope === 'country') picked = [home ? l.country : pick(countryNames)]
  else if (data.scope === 'place') {
    const own = findNaming(namingOf(l.country))
    if (chance(0.5)) place = home ? own.parent ?? own.id : pick(baseRegions).id
    else picked = [home ? l.country : pick(countryNames)]
  }
  const started = currentYear(l)
  const event: WorldEvent = {id: uid(), kind, countries: picked, ...(place ? {region: place} : {}), started, ends: started + roll(...data.years)}
  l.world.events.push(event)
  return event
}

/** A headline for an event starting or ending: [title, text]. */
function headline(l: Life, e: WorldEvent, ending: boolean): [string, string] {
  const data = findWorldKind(e.kind)
  const region = e.region ? findNaming(e.region) : undefined
  const regionCountries = region ? countryNames.filter(c => countries[c].naming === region.id || findNaming(countries[c].naming).parent === region.id) : []
  const cityOf = (c: string) => countries[c].cities.length ? pick(countries[c].cities) : c
  const host = e.countries[0] ?? (regionCountries.length ? pick(regionCountries) : l.country)
  const disaster = pick(flavorOf(region?.id ?? countries[host].naming).disasters)
  const length = e.ends - e.started
  const words: Record<string, string> = {
    a: countryPhrase(e.countries[0] ?? host),
    b: e.countries[1] ? countryPhrase(e.countries[1]) : '',
    place: region?.place ?? countryPhrase(host),
    city: cityOf(host),
    disaster: disasterNouns[disaster],
    years: length === 1 ? 'a year' : `${length} years`,
  }
  words.title = disasterTitles[disaster].replace('{place}', words.place)
  const [title, text] = pick(ending ? data.end : data.start).replace(/\{(\w+)\}/g, (_, slot: string) => words[slot] ?? slot).split('|')
  const capitalized = title[0].toUpperCase() + title.slice(1)
  const said = text[0].toUpperCase() + text.slice(1)
  if (!touches(l, e) || data.sign === 0) return [capitalized, said]
  return [capitalized, said + (data.scope === 'pair' || data.scope === 'country' ? ' This is your country.' : ' This reaches your country.')]
}

/**
 * Start (or lengthen) a downturn lasting `years` age-ups from this one. economyYear counts a year
 * off later in this same age-up, so one is added back.
 */
function worldDownturn(l: Life, years: number) {
  l.economy.downturn = Math.max(l.economy.downturn, years + 1)
}

/** The effects of every event touching the player this year. */
export function applyWorld(l: Life) {
  const year = currentYear(l)
  for (const e of touching(l)) {
    const sign = signOf(e)
    if (!sign) continue
    applyEffects(l, {stress: -sign * lightEffect.stress, happiness: sign * lightEffect.happiness})
    // A recession lasts as long as its headlines say: through the year before it ends.
    if (e.kind === 'recession') worldDownturn(l, e.ends - year)
    if ((e.kind === 'war' || e.kind === 'disaster') && e.started === year && chance(0.3)) {
      if (!l.economy.downturn) log(l, 'Finances', 'A downturn', `The ${e.kind === 'war' ? 'war' : 'disaster'} has hit the economy. Companies are cutting costs, and some jobs are at risk.`)
      worldDownturn(l, roll(1, 2))
    }
    if (e.kind === 'boom' || e.kind === 'bumper') l.economy.downturn = 0
  }
}

/** How many events start this year: one for sure, then each further one with falling chance (about 1.2 in all, scaled by the tone). */
function newEventCount(l: Life) {
  let count = 1
  for (let extra = 1.2 * knobs(l).world - 1; extra > 0 && count < 3; extra--) if (chance(extra)) count++
  return count
}

function pickKind(): WorldKindData {
  let r = Math.random() * worldKinds.reduce((sum, k) => sum + k.weight, 0)
  for (const k of worldKinds) if ((r -= k.weight) < 0) return k
  return worldKinds[worldKinds.length - 1]
}

/** The world's year: endings, new events, at most three headlines, then the effects on the player. */
export function worldYear(l: Life) {
  const year = currentYear(l)
  const endings = l.world.events.filter(e => e.ends === year && e.started < year)
  l.world.events = l.world.events.filter(e => e.ends >= year - 2)
  const fresh: WorldEvent[] = []
  for (let i = newEventCount(l); i > 0; i--) {
    const data = pickKind()
    const home = data.scope !== 'world' && data.sign !== 0 && chance(homeShare * (data.sign < 0 ? knobs(l).homeHarm : 1))
    fresh.push(startEvent(l, data.kind, undefined, undefined, home))
  }
  // Headlines: events touching the player first, then endings, then the rest at random.
  const candidates = [
    ...fresh.map(e => ({e, ending: false})),
    ...endings.filter(e => e.kind !== 'news').map(e => ({e, ending: true})),
  ]
  const rank = (c: {e: WorldEvent; ending: boolean}) => (touches(l, c.e) && signOf(c.e) !== 0 ? 0 : c.ending ? 1 : 2) + Math.random() * 0.5
  const chosen = candidates.map(c => ({...c, r: rank(c)})).sort((a, b) => a.r - b.r).slice(0, 3)
  for (const {e, ending} of chosen) log(l, 'World', ...headline(l, e, ending))
  applyWorld(l)
}
