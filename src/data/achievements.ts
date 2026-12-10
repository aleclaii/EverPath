import {newlyMarried} from '../sim/cast.ts'
import type {Life} from '../sim/types.ts'
import {goals} from './goals.ts'
import {currentTrack, netWorth} from '../sim/queries.ts'

export interface Achievement {
  id: string
  name: string
  emoji: string
  description: string
  unlocked: (l: Life) => boolean
}

/** Someone the player helped, who then reached what they wanted. */
const madeItWithHelp = (p: Life['family'][number]) => !!p.memories?.includes('helped') && !!p.memories.includes('madeIt')

export const achievements: Achievement[] = [
  {id: 'birth', name: 'First page', emoji: '📖', description: 'Begin a life.', unlocked: () => true},
  {id: 'friend', name: 'Kindred spirits', emoji: '🤝', description: 'Build a friendship with a bond of 90.', unlocked: l => l.family.some(p => p.role === 'Friend' && p.bond >= 90)},
  {id: 'graduate', name: 'Cap and gown', emoji: '🎓', description: 'Earn a university degree.', unlocked: l => !!l.degree},
  {id: 'senior', name: 'Moving up', emoji: '📈', description: 'Earn a promotion.', unlocked: l => !!l.job && l.job.level > 0},
  {id: 'nest', name: 'A place of your own', emoji: '🏡', description: 'Buy your first home.', unlocked: l => l.assets.some(a => a.kind === 'Home')},
  {id: 'parent', name: 'Family roots', emoji: '👶', description: 'Welcome a child.', unlocked: l => l.family.some(p => p.role === 'Child')},
  {id: 'married', name: 'Silver anniversary', emoji: '💍', description: 'Celebrate 25 years of marriage.', unlocked: l => l.family.some(p => p.alive && p.role === 'Spouse' && l.age - (p.marriedAt ?? l.age) >= 25)},
  {id: 'million', name: 'Seven figures', emoji: '💰', description: 'Reach a net worth of one million.', unlocked: l => netWorth(l) >= 1e6},
  {id: 'billion', name: 'Ten figures', emoji: '💎', description: 'Reach a net worth of one billion.', unlocked: l => netWorth(l) >= 1e9},
  {id: 'ten', name: 'A full house', emoji: '👨‍👩‍👧‍👦', description: 'Raise ten children.', unlocked: l => l.family.filter(p => p.role === 'Child').length >= 10},
  {id: 'famous', name: 'In the spotlight', emoji: '🌟', description: 'Reach 75 fame.', unlocked: l => l.fame >= 75},
  {id: 'founder', name: 'Open for business', emoji: '🏪', description: 'Own a business.', unlocked: l => !!l.business},
  {id: 'centenary', name: 'A century of stories', emoji: '💯', description: 'Celebrate your 100th birthday.', unlocked: l => l.age >= 100},
  {id: 'legacy', name: 'The next chapter', emoji: '🌳', description: 'Continue a family legacy.', unlocked: l => l.generation > 1},
  {id: 'captain', name: 'Team captain', emoji: '🎖️', description: 'Be named captain of a club.', unlocked: l => l.clubs.some(c => c.captain)},
  {id: 'joiner', name: 'Joiner', emoji: '🏅', description: 'Belong to three clubs at once.', unlocked: l => l.clubs.length >= 3},
  {id: 'honor', name: 'Honor roll', emoji: '📜', description: 'Reach a 90% average in school.', unlocked: l => Object.keys(l.subjects).length > 0 && l.grade >= 90},
  {id: 'polymath', name: 'Renaissance kid', emoji: '🧠', description: 'Reach 50 in three different skills.', unlocked: l => Object.values(l.skills).filter(v => (v ?? 0) >= 50).length >= 3},
  {id: 'paycheck', name: 'First paycheck', emoji: '💵', description: 'Get a part-time job.', unlocked: l => !!l.partTime},
  {id: 'pet', name: 'Furry family', emoji: '🐾', description: 'Welcome a pet.', unlocked: l => l.pets.length > 0},
  {id: 'licensed', name: 'Behind the wheel', emoji: '🚗', description: 'Earn your driving license.', unlocked: l => l.licenses.includes('car')},
  {id: 'leader', name: 'Top of the ladder', emoji: '🏆', description: 'Reach the highest rank in a career.', unlocked: l => !!l.job && l.job.level === currentTrack(l)!.ranks.length - 1},
  {id: 'confidant', name: 'Trusted confidant', emoji: '🗝️', description: 'Learn what someone truly wants from life.', unlocked: l => l.family.some(p => p.confirmed)},
  {id: 'mind-reader', name: 'Mind reader', emoji: '🔮', description: 'Learn what ten people truly wanted from life.', unlocked: l => l.family.filter(p => p.confirmed).length >= 10},
  {id: 'patron', name: 'Patron', emoji: '🌱', description: 'Help someone reach the dream you helped them chase.', unlocked: l => l.family.some(madeItWithHelp)},
  {id: 'kingmaker', name: 'Kingmaker', emoji: '👑', description: 'Help three people reach their dreams.', unlocked: l => l.family.filter(madeItWithHelp).length >= 3},
  {id: 'benefactor', name: 'Benefactor', emoji: '🎁', description: 'Help ten people reach their dreams.', unlocked: l => l.family.filter(madeItWithHelp).length >= 10},
  {id: 'matchmaker', name: 'Matchmaker', emoji: '💘', description: 'Introduce two people who go on to marry each other.', unlocked: l => {
    const matched = l.family.filter(p => p.memories?.includes('matched'))
    return matched.some(p => p.love.status === 'married' && matched.some(q => q !== p && q.name === p.love.partner && q.love.status === 'married' && q.love.partner === p.name))
  }},
  {id: 'proud-guest', name: 'Proud guest', emoji: '🥂', description: 'Celebrate the wedding of a friend you helped.', unlocked: l => l.family.some(p => p.role === 'Friend' && p.memories?.includes('helped') && p.bond >= 60 && newlyMarried(p))},
  // Each of the nine goal families gives three achievements, one per stage.
  ...goals.flatMap(g => g.stages.map((stage, i): Achievement => ({
    id: `goal-${g.id}-${i + 1}`, name: `${g.name}: ${stage}`, emoji: g.emoji, description: g.notes[i], unlocked: l => g.stage(l) >= i + 1,
  }))),
  // After the goal families, so one pass of discover() sees their last stages first.
  {id: 'dream', name: 'A dream come true', emoji: '🎯', description: 'Reach the final stage of any of the life achievements.', unlocked: l => l.achievements.some(id => /^goal-.+-3$/.test(id))},
]

export const achievementName = (id: string) => achievements.find(a => a.id === id)?.name
