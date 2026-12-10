// Why the year went as it did: world events that reach the player, the economy and burnout.
// Worked out from the life as it stands, so nothing extra is saved. Shown after the year's events
// on the first story's result card and on the plain age-up card. Hidden stats appear only as words.
import {findNaming} from '../data/naming/index.ts'
import {findWorldKind, lightEffect, type WorldKind} from '../data/worldEvents.ts'
import {inDownturn} from './setbacks.ts'
import {inBoom, touching} from './world.ts'
import type {Life, WorldEvent} from './types.ts'

/** A titled line for the result card, such as "Prices up 10%" over "The war between Canada and Chile". */
export interface Cause {emoji: string; title: string; text: string; group: 'Why'}

/** What each kind is called in a cause line. */
const nouns: Partial<Record<WorldKind, string>> = {
  war: 'the war', alliance: 'the pact', disaster: 'the disaster', bumper: 'a bumper season', recession: 'a recession',
  unrest: 'the unrest', celebration: 'the celebrations', crisis: 'a currency crisis', 'strong-currency': 'a strong currency',
  pandemic: 'the pandemic', breakthrough: 'the medical breakthrough',
}

/** Where an event happens: its countries, or its naming region's place. */
function where(e: WorldEvent) {
  if (findWorldKind(e.kind).scope === 'world') return ''
  if (e.countries.length === 2) return ` between ${e.countries[0]} and ${e.countries[1]}`
  if (e.countries.length === 1) return ` in ${e.countries[0]}`
  return e.region ? ` in ${findNaming(e.region).place}` : ''
}

const percent = Math.round(lightEffect.cost * 100)
const cause = (emoji: string, title: string, text: string): Cause => ({emoji, title, text: text[0].toUpperCase() + text.slice(1), group: 'Why'})

export function yearCauses(l: Life): Cause[] {
  const out: Cause[] = []
  const events = touching(l).filter(e => findWorldKind(e.kind).sign !== 0)
  // Harmful events first, then helpful ones; a boom is said through bonuses below.
  const priced = events.filter(e => e.kind !== 'boom').sort((a, b) => findWorldKind(a.kind).sign - findWorldKind(b.kind).sign)
  for (const e of priced.slice(0, 3)) {
    const up = findWorldKind(e.kind).sign < 0
    out.push(cause(up ? '💸' : '🏷️', `Prices ${up ? 'up' : 'down'} ${percent}%`, `${nouns[e.kind as WorldKind]}${where(e)}`))
  }
  const boom = events.find(e => e.kind === 'boom')
  const boomWhere = boom && inBoom(l) ? `a boom${where(boom) || ' in ' + l.country}` : ''
  // A downturn cuts bonuses by more than a boom adds (bonusFactor), so it wins.
  if (inDownturn(l)) out.push(cause('📉', 'Smaller bonuses', boomWhere ? `a recession, even with ${boomWhere}` : 'a recession'))
  else if (boomWhere) out.push(cause('📈', 'Bigger bonuses', boomWhere))
  if (l.job && l.stats.stress >= 80) out.push(cause('🔥', 'Less done at work', 'you’re burning out'))
  return out.slice(0, 5)
}

