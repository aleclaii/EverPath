import assert from 'node:assert/strict'
import test from 'node:test'
import {achievements} from '../src/data/achievements.ts'
import {actionSections, available, gigChoices, interactions, partTimeChoices, petInteractions} from '../src/sim/actions/index.ts'
import {createLife} from '../src/sim/life.ts'
import {newcomer} from '../src/sim/people.ts'
import {startJob} from '../src/sim/work.ts'
import type {Role} from '../src/sim/types.ts'
import {emojiFor} from '../src/ui/theme.ts'

test('every action has its own emoji and every action group has a heading emoji', () => {
  const missing = new Set<string>()
  for (const age of [0, 4, 7, 11, 14, 17, 18, 25, 40, 70]) {
    for (const job of [false, true]) {
      const l = createLife('Emoji Tester', 'Female')
      l.age = age
      l.money = 1e6
      if (job && age >= 18) startJob(l, 'Entertainment')
      for (const role of ['Friend', 'Partner', 'Sibling', 'Colleague', 'Boss', 'Classmate', 'Teacher'] as Role[]) {
        const p = newcomer(l, role, Math.max(1, age))
        if (role === 'Colleague' || role === 'Boss') p.groups = ['work']
        if (role === 'Classmate' || role === 'Teacher') p.groups = ['class']
        l.family.push(p)
      }
      l.pets.push({id: 'pet', name: 'Pip', species: 'Dog', age: 3, bond: 50, alive: true})
      const actions = [
        ...actionSections.flatMap(s => available(l, s)),
        ...l.family.flatMap(p => interactions(l, p)),
        ...petInteractions(l, l.pets[0]),
        ...partTimeChoices(l),
        ...gigChoices(l),
      ]
      for (const a of actions) {
        if (!a.emoji) missing.add(`${a.id} has no emoji`)
        if (a.group !== 'Relationships' && !emojiFor(a.group) && !a.id.startsWith('buy-')) missing.add(`group "${a.group}" has no heading emoji`)
      }
    }
  }
  assert.deepEqual([...missing], [])
})

test('every achievement has an emoji', () => {
  assert.deepEqual(achievements.filter(a => !a.emoji).map(a => a.id), [])
})
