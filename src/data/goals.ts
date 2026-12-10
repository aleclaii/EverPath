import {skillNames, type Life} from '../sim/types.ts'
import {currentTrack, degreeRank, netWorth} from '../sim/queries.ts'

/**
 * A family of three achievements (data/achievements.ts makes `goal-<id>-1` to `-3` from each).
 * `stage` says how many the life reaches right now. To add one, add an entry here: the id must be
 * unique, `stage` must return 0 to 3, and `notes` says in plain words what each stage takes
 * (no numbers for hidden stats).
 */
export interface LifeGoal {
  id: string
  name: string
  emoji: string
  description: string
  /** Names for reaching stage 1, 2 and 3. */
  stages: [string, string, string]
  stage: (l: Life) => number
  /** What reaching stage 1, 2 and 3 takes, in words. */
  notes: [string, string, string]
}

/** Stages reached: how many of the three targets `value` meets. */
const reached = (value: number, targets: number[]) => targets.filter(t => value >= t).length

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

export const goals: LifeGoal[] = [
  {
    id: 'wealth', name: 'A fortune', emoji: '💰', description: 'Build wealth that outlasts you.',
    stages: ['Six figures', 'Well off', 'A millionaire'],
    notes: ['Reach a net worth of 100,000.', 'Reach a net worth of 400,000.', 'Reach a net worth of one million.'],
    stage: l => reached(netWorth(l), wealth),
  },
  {
    id: 'family', name: 'A close family', emoji: '🏡', description: 'A partner, children and grandchildren who love you.',
    stages: ['A family of your own', 'A full house', 'A family tree in bloom'],
    notes: ['Have one close family member: a partner, child or grandchild.', 'Have three close family members.', 'Have six close family members.'],
    stage: l => reached(closeFamily(l), family),
  },
  {
    id: 'fame', name: 'A household name', emoji: '🌟', description: 'Be known far beyond your hometown.',
    stages: ['Locally known', 'Famous', 'A legend'],
    notes: ['Reach 30 fame.', 'Reach 60 fame.', 'Reach 90 fame.'],
    stage: l => reached(l.fame, fame),
  },
  {
    id: 'career', name: 'Climb to the top', emoji: '🏆', description: 'Reach the highest rank in your field.',
    stages: ['A real career', 'Halfway up', 'The top job'],
    notes: ['Hold a full-time job.', 'Rise to the middle of your career ladder.', 'Reach the top rank in your career.'],
    stage: l => {
      const track = currentTrack(l)
      if (!l.job || !track) return 0
      const top = track.ranks.length - 1
      return l.job.level === top ? 3 : l.job.level >= Math.ceil(top / 2) ? 2 : 1
    },
  },
  {
    id: 'mastery', name: 'Master of a craft', emoji: '🎨', description: 'Become truly great at one thing.',
    stages: ['Skilled', 'Expert', 'A master'],
    notes: ['Reach 40 in a skill.', 'Reach 70 in a skill.', 'Reach 95 in a skill.'],
    stage: l => reached(bestSkill(l), mastery),
  },
  {
    id: 'friends', name: 'Surrounded by friends', emoji: '🤝', description: 'A wide circle of close friends.',
    stages: ['A few good friends', 'A real circle', 'Friends everywhere'],
    notes: ['Keep two close friends.', 'Keep five close friends.', 'Keep ten close friends.'],
    stage: l => reached(closeFriends(l), friends),
  },
  {
    id: 'kindness', name: 'A kind heart', emoji: '🕊️', description: 'Leave the world a little better.',
    stages: ['Thoughtful', 'Generous', 'A saint'],
    notes: ['Become known as a kind person.', 'Become well loved for your kindness.', 'Become a truly saintly soul.'],
    stage: l => reached(l.stats.karma, karma),
  },
  {
    id: 'scholar', name: 'A life of learning', emoji: '📜', description: 'Go as far as school can take you.',
    stages: ['A university degree', 'Graduate school', 'Professional school'],
    notes: ['Earn a university degree.', 'Finish graduate school.', 'Finish professional school.'],
    stage: l => degreeRank(l.degree),
  },
  {
    id: 'longevity', name: 'Live to 100', emoji: '🧓', description: 'A long, healthy life.',
    stages: ['Eighty candles', 'Ninety candles', 'A century'],
    notes: ['Reach your 80th birthday.', 'Reach your 90th birthday.', 'Reach your 100th birthday.'],
    stage: l => reached(l.age, longevity),
  },
]

export const findGoal = (id: string) => goals.find(g => g.id === id)
