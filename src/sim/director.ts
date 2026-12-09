import content from '../data/events.json' with {type: 'json'}
import {clamp} from './random.ts'
import {knobs} from './tone.ts'
import type {Effects, Intensity, Life, Mood, Story} from './types.ts'

const byId = new Map((content as Story[]).map(s => [s.id, s]))

/** How big a choice is: stat changes, plus money per $1,000, bond at half and performance at a fifth. */
function size(e: Effects) {
  let total = Math.abs(e.money ?? 0) / 1000 + Math.abs(e.bond ?? 0) / 2 + Math.abs(e.performance ?? 0) / 5
  for (const key of ['happiness', 'health', 'smarts', 'looks', 'discipline', 'karma', 'stress', 'fame', 'popularity'] as const) total += Math.abs(e[key] ?? 0)
  return total
}

/** Whether a choice leaves the player better off: stress counts against, money per $1,000. */
function net(e: Effects) {
  let total = (e.money ?? 0) / 1000 + (e.bond ?? 0) / 2 + (e.performance ?? 0) / 5 - (e.stress ?? 0)
  for (const key of ['happiness', 'health', 'smarts', 'looks', 'discipline', 'karma', 'fame', 'popularity'] as const) total += e[key] ?? 0
  return total
}

/** The same measure, for the choice audit in tests. */
export const choiceNet = net

export const storySize = (s: Story) => Math.max(...s.choices.map(c => size(c.effects)))
export const storyNet = (s: Story) => s.choices.reduce((sum, c) => sum + net(c.effects), 0) / s.choices.length

const labels = new Map<Story, {theme: string; intensity: Intensity; mood: Mood}>()

/**
 * A story's theme, intensity and mood. Worked out from its category and effects unless the story
 * sets them: about 60% of stories are everyday (size 6 or less), 27% notable and 13% dramatic (11 or more).
 */
export function storyTraits(s: Story) {
  let found = labels.get(s)
  if (!found) {
    const big = storySize(s)
    const mean = storyNet(s)
    found = {
      theme: s.theme ?? s.category,
      intensity: s.intensity ?? (big >= 11 ? 'dramatic' : big > 6 ? 'notable' : 'everyday'),
      mood: s.mood ?? (mean >= 4 ? 'hopeful' : mean < 1 ? 'hard' : 'mixed'),
    }
    labels.set(s, found)
  }
  return found
}

/** How many journal entries of each theme the player has from this year and last. */
export function recentThemes(l: Life) {
  const counts: Record<string, number> = {}
  for (const e of l.entries) {
    if (e.age < l.age - 1) break
    counts[e.category] = (counts[e.category] ?? 0) + 1
  }
  return counts
}

/**
 * How much more (or less) likely a story is right now: recent actions on its theme, variety
 * from the last two stories, tension for notable and dramatic stories, and the tone's mood
 * and liking for stories about the player's own people.
 */
/** Karma tilts what happens to the player: high karma makes hopeful stories likelier, low karma hard ones. 1 at karma 50. */
export function karmaTilt(karma: number, mood: Mood) {
  const k = karma / 100
  return mood === 'hopeful' ? 0.6 + 0.8 * k : mood === 'hard' ? 1.4 - 0.8 * k : 1
}

export function directorWeight(l: Life, s: Story) {
  const {theme, intensity, mood} = storyTraits(s)
  const tone = knobs(l)
  const recent = Math.min(2, 1 + 0.25 * (recentThemes(l)[theme] ?? 0))
  const lastTwo = l.seen.slice(-2).map(id => byId.get(id)).filter(x => x !== undefined)
  const variety = lastTwo.some(x => storyTraits(x).theme === theme) ? 0.5 : 1
  const t = l.tension / 100
  const pacing = intensity === 'dramatic' ? 0.2 + 2.3 * t ** (1 / tone.swing) : intensity === 'notable' ? 0.6 + 0.8 * t : 1
  const tilt = mood === 'hopeful' ? tone.mood : mood === 'hard' ? 1 / tone.mood : 1
  return recent * variety * pacing * tilt * karmaTilt(l.stats.karma, mood) * (s.about ? tone.personal : 1)
}

/** Tension builds a little every year, faster in tones with bigger swings. */
export function tensionYear(l: Life) {
  l.tension = clamp(Math.round(l.tension + 8 * knobs(l).swing))
}

/** A warning sign (a downturn, a poor review) raises tension. */
export function raiseTension(l: Life, amount: number) {
  l.tension = clamp(l.tension + amount)
}

/** After a big moment (a dramatic story, a loss, losing a job) the story eases off. */
export function release(l: Life) {
  l.tension = 15
}
