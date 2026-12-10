import assert from 'node:assert/strict'
import test from 'node:test'
import {yearCauses} from '../src/sim/causes.ts'
import {createLife} from '../src/sim/life.ts'
import type {Life} from '../src/sim/types.ts'
import {startJob} from '../src/sim/work.ts'
import {startEvent} from '../src/sim/world.ts'

function life(): Life {
  const l = createLife('Sam Rivera', 'Female', 'Canada')
  Object.assign(l, {age: 30, entries: []})
  l.stats.stress = 30
  l.economy.downturn = 0
  l.world.events = []
  return l
}
const text = (l: Life) => yearCauses(l).map(c => `${c.title}: ${c.text}`).join('\n')
const year = (l: Life) => l.birthYear + l.age

test('a war at home shows why prices rose', () => {
  const l = life()
  startEvent(l, 'war', [l.country, 'Chile'])
  const causes = yearCauses(l)
  assert.ok(causes.every(c => c.group === 'Why' && c.title))
  assert.match(text(l), /Prices up 10%: The war between (Canada and Chile|Chile and Canada)/)
})

test('distant and ended events say nothing', () => {
  const l = life()
  startEvent(l, 'war', ['Fiji', 'Iceland'])
  assert.deepEqual(yearCauses(l), [])
  l.world.events = []
  const war = startEvent(l, 'war', [l.country, 'Chile'])
  war.started = year(l) - 3
  war.ends = year(l)
  assert.deepEqual(yearCauses(l), [])
})

test('economy and burnout lines', () => {
  const l = life()
  startEvent(l, 'recession', [l.country])
  l.economy.downturn = 2
  assert.match(text(l), /Smaller bonuses: A recession/)
  l.world.events = []
  l.economy.downturn = 0
  startEvent(l, 'boom', [l.country])
  assert.match(text(l), /Bigger bonuses: A boom in Canada/)
  assert.doesNotMatch(text(l), /Smaller bonuses/)
  l.world.events = []
  l.stats.stress = 85
  assert.equal(text(l), '')
  startJob(l, 'Business')
  assert.match(text(l), /Less done at work: You’re burning out/)
})

test('at most five lines, no hidden numbers', () => {
  const l = life()
  for (const kind of ['war', 'alliance', 'unrest', 'crisis', 'boom', 'celebration'] as const) startEvent(l, kind, kind === 'war' || kind === 'alliance' ? [l.country, 'Chile'] : [l.country])
  l.economy.downturn = 1
  l.stats.stress = 90
  startJob(l, 'Business')
  const causes = yearCauses(l)
  assert.ok(causes.length <= 5, `${causes.length} lines`)
  for (const c of causes) assert.doesNotMatch(c.title + ' ' + c.text, /(stress|karma|discipline)\D{0,3}\d/i, c.text)
})

test('a boom during a downturn still means smaller bonuses', () => {
  const l = life()
  startEvent(l, 'boom', [l.country])
  l.economy.downturn = 2
  assert.match(text(l), /Smaller bonuses: A recession, even with a boom in Canada/)
  assert.doesNotMatch(text(l), /Bigger bonuses/)
})
