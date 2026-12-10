// People who come to the player. About three times every four years, someone in the player's life
// brings a moment of their own: a loan, a wedding, a big night, a fight to settle. A moment is a
// story with `about` (stories.ts, cast.ts), drawn for one person and queued after the year's story.
// Moments are decided one card at a time, and age up waits until the queue is empty (year.ts).
import {cast, castMember} from './cast.ts'
import {activePeople} from './people.ts'
import {chance, weighted} from './random.ts'
import {allowed, findStory, pendingStory, stories, storyConditions} from './stories.ts'
import {knobs} from './tone.ts'
import type {Life, Moment, Story} from './types.ts'

/** The chance of a first moment in a year (times the tone's `moments`), and of a second after a first: 0.75 a year at Standard. */
export const firstChance = 0.6
export const secondChance = 0.25
/** A story told within this many years doesn't come back as a moment. */
const recentYears = 10

/** Whether the waiting story is a person's moment. */
export const isMoment = (l: Life) => !!l.pending && !!l.momentPerson

/** A story's title with its slots as wildcards, to find it in the journal whoever it named. */
const titles = new Map<string, RegExp>()
function titlePattern(s: Story) {
  let found = titles.get(s.id)
  if (!found) {
    found = new RegExp('^' + s.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{\w+\\\}/g, '.+') + '$')
    titles.set(s.id, found)
  }
  return found
}

/** Whether the journal (newest first) has told this story in the last ten years. */
function toldRecently(l: Life, s: Story) {
  const pattern = titlePattern(s)
  for (const e of l.entries) {
    if (e.age <= l.age - recentYears) break
    if (e.category === s.category && pattern.test(e.title)) return true
  }
  return false
}

/**
 * Queue one moment: a story with `about` that fits now and wasn't told lately, about someone who
 * isn't already in this year's cards. False when nothing fits.
 */
function queueOne(l: Life) {
  const taken = new Set(l.moments.map(m => m.person))
  const waiting = pendingStory(l)
  const busy = waiting ? castMember(l, waiting) : undefined
  if (busy) taken.add(busy.id)
  const queued = new Set([l.pending, ...l.moments.map(m => m.story)])
  const people = activePeople(l).filter(p => !taken.has(p.id))
  const conditions = storyConditions(l)
  const options: (Moment & {weight: number})[] = []
  for (const s of stories) {
    if (!s.about || queued.has(s.id) || !allowed(s, l, conditions)) continue
    const p = cast[s.about]?.(l, people)
    if (p && !taken.has(p.id) && !toldRecently(l, s)) options.push({story: s.id, person: p.id, weight: s.weight || 1})
  }
  if (!options.length) return false
  const {story, person} = weighted(options, o => o.weight)
  l.moments.push({story, person})
  return true
}

/** Draw this year's moments: a first with chance 0.6 × the tone's `moments`, a second with chance 0.25 after a first. None in custody or before a hearing. */
export function drawMoments(l: Life) {
  if (!l.alive || l.sentence || l.charge) return
  if (chance(firstChance * knobs(l).moments) && queueOne(l) && chance(secondChance)) queueOne(l)
}

/**
 * When nothing is waiting, bring up the next queued moment whose person is alive, in contact and
 * still fits the story; moments that can no longer be told are skipped. A pending charge holds the
 * queue until the hearing.
 */
export function nextMoment(l: Life) {
  if (l.pending || l.charge || !l.alive) return
  while (l.moments.length) {
    const {story, person} = l.moments.shift()!
    const s = findStory(story)
    const p = activePeople(l).find(f => f.id === person)
    if (!s?.about || !p || !allowed(s, l) || cast[s.about]?.(l, [p]) !== p || toldRecently(l, s)) continue
    l.pending = s.id
    l.momentPerson = p.id
    return
  }
}
