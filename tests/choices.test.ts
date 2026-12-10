import assert from 'node:assert/strict'
import test from 'node:test'
import {storyTemplates} from '../src/data/storyTemplates.ts'
import {choiceNet, storyTraits} from '../src/sim/director.ts'
import {stories} from '../src/sim/stories.ts'
import type {Effects, Story} from '../src/sim/types.ts'

// The rules every story's choices follow (CLAUDE.md, Stories). A choice's vector counts every
// effect as given, with stress against; one choice dominates another when it is at least as good
// on every count and better on one, and two choices with the same effects are as bad.
const counts = ['happiness', 'health', 'smarts', 'looks', 'discipline', 'karma', 'fame', 'popularity', 'money', 'bond', 'performance'] as const
const vector = (e: Effects) => [...counts.map(k => e[k] ?? 0), -(e.stress ?? 0)]

function dominated(s: Pick<Story, 'choices'>) {
  const vs = s.choices.map(c => vector(c.effects))
  return vs.some((a, i) => vs.some((b, j) => i !== j && b.every((y, k) => y >= a[k]) && (b.some((y, k) => y > a[k]) || i > j)))
}
const free = (s: Pick<Story, 'choices'>) => s.choices.every(c => vector(c.effects).every(v => v >= 0))
const all: Pick<Story, 'id' | 'choices' | 'gift'>[] = [...stories, ...storyTemplates]

test('no story has a choice that is never worth picking', () => {
  const bad = all.filter(dominated).map(s => s.id)
  assert.deepEqual(bad, [], `${bad.length} stories: ${bad.join(', ')}`)
})

test('free stories are marked gifts, and gifts are rare', () => {
  const unmarked = all.filter(s => free(s) && !s.gift).map(s => s.id)
  assert.deepEqual(unmarked, [], `${unmarked.length} stories: ${unmarked.join(', ')}`)
  for (const list of [stories, storyTemplates] as Pick<Story, 'gift'>[][]) {
    const gifts = list.filter(s => s.gift).length
    assert.ok(gifts <= list.length * 0.15, `${gifts} gifts of ${list.length}`)
  }
})

test('kindness is not always best', () => {
  const differ = stories.filter(s => new Set(s.choices.map(c => c.effects.karma ?? 0)).size > 1)
  const kindestBest = differ.filter(s => {
    const kindest = s.choices.reduce((a, b) => ((b.effects.karma ?? 0) > (a.effects.karma ?? 0) ? b : a))
    return s.choices.every(c => choiceNet(c.effects) <= choiceNet(kindest.effects))
  })
  assert.ok(kindestBest.length <= differ.length / 2, `kindest is best in ${kindestBest.length} of ${differ.length}`)
})

test('moods and intensities hold', () => {
  const tally: Record<string, number> = {}
  for (const s of stories) {
    const t = storyTraits(s)
    tally[t.mood] = (tally[t.mood] ?? 0) + 1
    tally[t.intensity] = (tally[t.intensity] ?? 0) + 1
  }
  assert.equal(tally.hopeful, 192)
  assert.equal(tally.mixed, 111)
  assert.equal(tally.hard, 80)
  assert.equal(tally.everyday, 187)
  assert.equal(tally.notable, 123)
  assert.equal(tally.dramatic, 73)
})

test('an outcome that says it felt bad does not relieve stress', () => {
  const distress = /felt terrible|guilt lasted|not improved|which was worse|lesson learned|still look tall|hung in the air/i
  const bad = all.flatMap(s => s.choices.filter(c => distress.test(c.outcome ?? '') && (c.effects.stress ?? 0) < 0).map(c => `${s.id}: ${c.text}`))
  assert.deepEqual(bad, [])
})
