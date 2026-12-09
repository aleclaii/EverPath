import {statWord} from './statWords.ts'
import {skillNames, type Life} from '../sim/types.ts'
import {currentTrack, degreeRank, education, formatMoney, jobTitle, netWorth} from '../sim/queries.ts'

/**
 * What a life is for. The player picks one at 18. Each goal has three stages; `stage` says how
 * many the player reaches right now, and the best reached is kept even if it slips later.
 * To add a goal, add an entry here: the id must be unique and `stage` must return 0 to 3.
 */
export interface LifeGoal {
  id: string
  name: string
  emoji: string
  description: string
  /** Names for reaching stage 1, 2 and 3. */
  stages: [string, string, string]
  stage: (l: Life) => number
  /** Where the player stands, shown on the goal card. */
  detail: (l: Life) => string
}

/** Stages reached: how many of the three targets `value` meets. */
const reached = (value: number, targets: number[]) => targets.filter(t => value >= t).length
const nextOf = (value: number, targets: number[]) => targets.find(t => value < t)

const wealth = [100_000, 400_000, 1_000_000]
const family = [1, 3, 6]
const fame = [30, 60, 90]
const mastery = [40, 70, 95]
const friends = [2, 5, 10]
// At the edges of the karma words Kind, Well loved and Saintly (data/statWords.ts).
const karma = [60, 75, 90]
const longevity = [80, 90, 100]

const closeFamily = (l: Life) => l.family.filter(p => p.alive && ['Partner', 'Spouse', 'Child', 'Grandchild'].includes(p.role) && p.bond >= 60).length
const closeFriends = (l: Life) => l.family.filter(p => p.alive && p.role === 'Friend' && p.bond >= 70).length
const bestSkill = (l: Life) => Math.max(0, ...skillNames.map(s => l.skills[s] ?? 0))

/** "Next: 5" or "All stages reached". */
const next = (value: number, targets: number[], show: (n: number) => string = String) => {
  const target = nextOf(value, targets)
  return target === undefined ? 'All stages reached' : 'Next: ' + show(target)
}

export const goals: LifeGoal[] = [
  {
    id: 'wealth', name: 'A fortune', emoji: '💰', description: 'Build wealth that outlasts you.',
    stages: ['Six figures', 'Well off', 'A millionaire'],
    stage: l => reached(netWorth(l), wealth),
    detail: l => `Net worth ${formatMoney(l, netWorth(l))} · ${next(netWorth(l), wealth, n => formatMoney(l, n))}`,
  },
  {
    id: 'family', name: 'A close family', emoji: '🏡', description: 'A partner, children and grandchildren who love you.',
    stages: ['A family of your own', 'A full house', 'A family tree in bloom'],
    stage: l => reached(closeFamily(l), family),
    detail: l => `Close family ${closeFamily(l)} · ${next(closeFamily(l), family)}`,
  },
  {
    id: 'fame', name: 'A household name', emoji: '🌟', description: 'Be known far beyond your hometown.',
    stages: ['Locally known', 'Famous', 'A legend'],
    stage: l => reached(l.fame, fame),
    detail: l => `Fame ${l.fame}% · ${next(l.fame, fame, n => n + '%')}`,
  },
  {
    id: 'career', name: 'Climb to the top', emoji: '🏆', description: 'Reach the highest rank in your field.',
    stages: ['A real career', 'Halfway up', 'The top job'],
    stage: l => {
      const track = currentTrack(l)
      if (!l.job || !track) return 0
      const top = track.ranks.length - 1
      return l.job.level === top ? 3 : l.job.level >= Math.ceil(top / 2) ? 2 : 1
    },
    detail: l => l.job ? `${jobTitle(l)} · rank ${l.job.level + 1} of ${currentTrack(l)!.ranks.length}` : 'No full-time job right now',
  },
  {
    id: 'mastery', name: 'Master of a craft', emoji: '🎨', description: 'Become truly great at one thing.',
    stages: ['Skilled', 'Expert', 'A master'],
    stage: l => reached(bestSkill(l), mastery),
    detail: l => `Best skill ${bestSkill(l)} · ${next(bestSkill(l), mastery)}`,
  },
  {
    id: 'friends', name: 'Surrounded by friends', emoji: '🤝', description: 'A wide circle of close friends.',
    stages: ['A few good friends', 'A real circle', 'Friends everywhere'],
    stage: l => reached(closeFriends(l), friends),
    detail: l => `Close friends ${closeFriends(l)} · ${next(closeFriends(l), friends)}`,
  },
  {
    id: 'kindness', name: 'A kind heart', emoji: '🕊️', description: 'Leave the world a little better.',
    stages: ['Thoughtful', 'Generous', 'A saint'],
    stage: l => reached(l.stats.karma, karma),
    detail: l => `${statWord('karma', l.stats.karma)} · ${next(l.stats.karma, karma, n => statWord('karma', n))}`,
  },
  {
    id: 'scholar', name: 'A life of learning', emoji: '📜', description: 'Go as far as school can take you.',
    stages: ['A university degree', 'Graduate school', 'Professional school'],
    stage: l => degreeRank(l.degree),
    detail: l => `Education: ${education(l)}`,
  },
  {
    id: 'longevity', name: 'Live to 100', emoji: '🧓', description: 'A long, healthy life.',
    stages: ['Eighty candles', 'Ninety candles', 'A century'],
    stage: l => reached(l.age, longevity),
    detail: l => `Age ${l.age} · ${next(l.age, longevity, n => 'age ' + n)}`,
  },
]

export const findGoal = (id: string) => goals.find(g => g.id === id)
