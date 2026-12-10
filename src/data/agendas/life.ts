import {schools} from '../careers.ts'
import type {Person} from '../../sim/types.ts'
import {trackStage} from './careers.ts'
import type {Aim, AimFamily, HelpId, Steer} from './types.ts'

const progressOf = (p: Person) => p.agenda?.progress ?? 0
/** Aims the yearly life moves forward by hand: 0–100 progress becomes the three stages. */
const byProgress = (p: Person) => progressOf(p) >= 90 ? 3 : progressOf(p) >= 55 ? 2 : progressOf(p) >= 20 ? 1 : 0
const bySkill = (p: Person, skills: string[]) => {
  const best = Math.max(0, ...skills.map(s => p.skills[s as keyof Person['skills']] ?? 0))
  return best >= 85 ? 3 : best >= 65 ? 2 : best >= 40 ? 1 : 0
}
const byWealth = (p: Person) => p.wealth >= 5 ? 3 : p.wealth >= 4 ? 2 : p.wealth >= 3 ? 1 : 0
const degreeRank = (p: Person) => schools.findIndex(s => s.stage === p.degree)
const grown = (min: number, max = 200) => (p: Person) => p.age >= min && p.age <= max ? 1 : 0
const always = () => 1
const parentRoles = ['Mother', 'Father', 'Parent']

interface LifeAim {
  id: string; family: AimFamily; emoji: string; confirmed: string; clues: [string, string]
  stages: [string, string, string]; stage: Aim['stage']; steer: Steer; help: HelpId[]; weight?: Aim['weight']
}

const make = (a: LifeAim): Aim => ({
  ...a, weight: a.weight ?? always,
  clues: [...a.clues, '{first} hints at why it matters: {motive}.'],
})

const moneyHelp: HelpId[] = ['encourage', 'discourage', 'lend', 'give', 'introduce', 'hire']
const heartHelp: HelpId[] = ['encourage', 'discourage', 'matchmake', 'give', 'introduce']
const craftHelp: HelpId[] = ['encourage', 'discourage', 'coach', 'tuition', 'introduce', 'promote']
const roamHelp: HelpId[] = ['encourage', 'discourage', 'lend', 'give', 'introduce']
const causeHelp: HelpId[] = ['encourage', 'discourage', 'introduce', 'give', 'hire']

export const lifeAims: Aim[] = [
  make({
    id: 'fortune', family: 'money', emoji: '💰', confirmed: 'Wants to get rich',
    clues: ['{first} reads about other people’s fortunes and takes notes.', '{first} counts the cost of everything, twice.'],
    stages: ['Comfortable', 'Well off', 'Rich'], stage: byWealth, steer: {tracks: ['Business', 'Finance', 'Real estate'], risk: 65, spend: 20}, help: moneyHelp,
    weight: p => p.age >= 18 ? 1.5 : 0.5,
  }),
  make({
    id: 'own-business', family: 'money', emoji: '🏪', confirmed: 'Wants to run a business of {their} own',
    clues: ['{first} sketches shop signs on napkins.', '{first} says “when I’m the boss” more than is wise.'],
    stages: ['Working toward it', 'Nearly there', 'Owns the place'],
    stage: p => p.career && p.career.level >= 1 ? 1 + (p.career.level >= 2 ? 1 : 0) + (p.career.level >= 4 ? 1 : 0) : 0,
    steer: {tracks: ['Hairstyling', 'Pastry', 'Hospitality', 'Auto repair', 'Real estate', 'Fitness coaching'], risk: 70, spend: 30}, help: moneyHelp,
    weight: p => p.age >= 20 ? 1 : 0.3,
  }),
  make({
    id: 'early-retirement', family: 'money', emoji: '🏖️', confirmed: 'Plans to retire early',
    clues: ['{first} has a spreadsheet counting down to a quiet life.', '{first} saves almost everything, and says no to a lot.'],
    stages: ['Saving hard', 'Close to free', 'Free at last'], stage: byProgress, steer: {tracks: ['Finance', 'Technology', 'Business'], risk: 30, spend: 10}, help: moneyHelp,
    weight: grown(25, 55),
  }),
  make({
    id: 'a-home', family: 'money', emoji: '🏡', confirmed: 'Wants a home to call {their} own',
    clues: ['{first} saves clippings of houses for sale.', '{first} walks the same street on weekends, looking at windows.'],
    stages: ['Saving for it', 'Looking', 'Home owner'], stage: byProgress, steer: {risk: 15, spend: 15}, help: moneyHelp,
    weight: grown(20, 60),
  }),
  make({
    id: 'big-family', family: 'family', emoji: '👨‍👩‍👧‍👦', confirmed: 'Wants a big, loud family',
    clues: ['{first} is always the one who volunteers to babysit.', '{first} dreams of a table that needs extra chairs.'],
    stages: ['A first child', 'A growing family', 'A full house'],
    stage: p => Math.min(3, p.children.length), steer: {marryBy: 30, children: 3, spend: 45}, help: heartHelp,
    weight: grown(18, 42),
  }),
  make({
    id: 'early-marriage', family: 'family', emoji: '💍', confirmed: 'Wants to settle down young',
    clues: ['{first} brings up weddings more than most.', '{first} is quietly checking who is single.'],
    stages: ['Seeing someone', 'Married', 'Settled with a family'],
    stage: p => p.love.status === 'married' ? (p.children.length ? 3 : 2) : p.love.status === 'dating' ? 1 : 0,
    steer: {marryBy: 26, children: 2}, help: heartHelp,
    weight: p => p.age >= 16 && p.age <= 30 && p.love.status !== 'married' ? 1.4 : 0.1,
  }),
  make({
    id: 'find-love', family: 'family', emoji: '💞', confirmed: 'Is looking for real love',
    clues: ['{first} sighs at other people’s anniversaries.', '{first} keeps rewriting the same dating profile.'],
    stages: ['Dating', 'In love', 'Lasting love'],
    stage: p => p.love.status === 'married' ? 3 : p.love.status === 'dating' ? 2 : progressOf(p) >= 40 ? 1 : 0,
    steer: {marryBy: 40}, help: heartHelp,
    weight: p => p.age >= 18 && p.love.status !== 'married' ? 1.3 : 0.2,
  }),
  make({
    id: 'champion-child', family: 'family', emoji: '🥇', confirmed: 'Is pinning every hope on a child’s success',
    clues: ['{first} brags about a child’s report cards to strangers.', '{first} plans every weekend around lessons and practice.'],
    stages: ['Proud of the effort', 'Watching it pay off', 'Basking in the glory'],
    // The player is the child for a parent; for anyone else, progress is moved by hand.
    stage: (p, l) => parentRoles.includes(p.role) ? (l.fame >= 80 ? 3 : l.fame >= 50 ? 2 : l.fame >= 20 ? 1 : 0) : byProgress(p),
    steer: {spend: 55}, help: ['encourage', 'discourage', 'give', 'coach'],
    weight: p => parentRoles.includes(p.role) ? 2 : p.age >= 28 && p.age <= 55 ? 0.4 : 0,
  }),
  make({
    id: 'beat-sibling', family: 'family', emoji: '⚔️', confirmed: 'Is out to do better than a sibling',
    clues: ['{first} keeps score of who got what, and when.', '{first} goes quiet whenever a sibling’s good news comes up.'],
    stages: ['Catching up', 'Level', 'Ahead'],
    stage: (p, l) => {
      if (!p.career) return 0
      const theirs = p.career.level, mine = l.job?.level ?? -1
      return theirs > mine + 1 && p.wealth >= 3 ? 3 : theirs >= mine ? 2 : 1
    },
    steer: {risk: 45, spend: 40}, help: ['encourage', 'discourage', 'sabotage', 'introduce'],
    weight: p => p.role === 'Sibling' || p.role === 'Half-sibling' ? 2.5 : p.role === 'Cousin' ? 0.6 : 0.05,
  }),
  make({
    id: 'fame', family: 'fame', emoji: '🌟', confirmed: 'Wants to be famous',
    clues: ['{first} practices an autograph in the margins.', '{first} films everything, and watches it back.'],
    stages: ['Getting noticed', 'Well known', 'A household name'],
    stage: p => trackStage(p, ['Entertainment', 'Music', 'Content creation', 'Politics', 'Sports', 'Fashion design']),
    steer: {tracks: ['Entertainment', 'Music', 'Content creation'], risk: 75, spend: 50}, help: ['encourage', 'discourage', 'introduce', 'coach', 'promote', 'sabotage'],
    weight: p => p.age <= 45 ? 1.3 : 0.4,
  }),
  make({
    id: 'be-remembered', family: 'fame', emoji: '🗿', confirmed: 'Wants to be remembered',
    clues: ['{first} asks what people will say at the end.', '{first} keeps a box of notes and photos “for later”.'],
    stages: ['Making a name', 'Known for something', 'Remembered'], stage: byProgress,
    steer: {tracks: ['Writing', 'Politics', 'Architecture', 'Science'], risk: 40}, help: ['encourage', 'discourage', 'introduce', 'give', 'promote'],
    weight: p => p.age >= 30 ? 1.2 : 0.5,
  }),
  make({
    id: 'local-hero', family: 'fame', emoji: '📣', confirmed: 'Wants to be the face of the town',
    clues: ['{first} never misses a ribbon cutting.', '{first} knows every shopkeeper by name, and the favor is returned.'],
    stages: ['A familiar face', 'Well liked', 'Town favorite'], stage: byProgress,
    steer: {tracks: ['Politics', 'Hospitality', 'Real estate'], spend: 40}, help: ['encourage', 'discourage', 'introduce', 'promote', 'sabotage'],
    weight: p => p.age >= 25 ? 1 : 0.3,
  }),
  make({
    id: 'mastery', family: 'craft', emoji: '🎯', confirmed: 'Wants to master one skill',
    clues: ['{first} repeats the same small task until it is perfect.', '{first} would rather be great at one thing than fine at ten.'],
    stages: ['Skilled', 'Expert', 'Master'], stage: p => bySkill(p, Object.keys(p.skills)),
    steer: {risk: 20}, help: craftHelp,
    weight: p => 1 + p.stats.discipline / 80,
  }),
  make({
    id: 'creative-work', family: 'craft', emoji: '🎨', confirmed: 'Is working on a great creative piece',
    clues: ['{first} has a project nobody is allowed to see yet.', '{first} stays up late, then looks pleased about it.'],
    stages: ['A first draft', 'Taking shape', 'Finished'], stage: byProgress,
    steer: {skills: ['art', 'writing', 'music'], risk: 35}, help: craftHelp,
    weight: p => 1 + Math.max(p.skills.art ?? 0, p.skills.writing ?? 0, p.skills.music ?? 0) / 60,
  }),
  make({
    id: 'sports-title', family: 'craft', emoji: '🏅', confirmed: 'Is chasing a sports title',
    clues: ['{first} has a training plan on the fridge.', '{first} is up before everyone else, every day.'],
    stages: ['Competing', 'Contending', 'Champion'], stage: p => Math.max(bySkill(p, ['athletics']), trackStage(p, ['Sports'])),
    steer: {tracks: ['Sports', 'Fitness coaching'], skills: ['athletics'], risk: 55, spend: 35}, help: ['encourage', 'discourage', 'coach', 'tuition', 'introduce', 'promote'],
    weight: p => p.age <= 38 ? 1 + (p.skills.athletics ?? 0) / 50 : 0.15,
  }),
  make({
    id: 'live-abroad', family: 'place', emoji: '🌍', confirmed: 'Wants to live in {place}',
    clues: ['{first} is learning a language nobody around here speaks.', '{first} has a map of {place} pinned up.'],
    stages: ['Planning the move', 'Settling in', 'At home abroad'], stage: byProgress,
    steer: {abroad: true, skills: ['languages'], risk: 50, spend: 40}, help: roamHelp,
    weight: p => p.age >= 18 && p.age <= 55 ? 1.2 : 0.2,
  }),
  make({
    id: 'see-the-world', family: 'place', emoji: '🧭', confirmed: 'Wants to see the whole world',
    clues: ['{first} collects postcards and bus tickets.', '{first} is never quite unpacked.'],
    stages: ['A few trips', 'Well traveled', 'Seen it all'], stage: byProgress,
    steer: {tracks: ['Aviation', 'Journalism', 'Marine biology'], abroad: true, risk: 60, spend: 70}, help: roamHelp,
    weight: p => p.age <= 60 ? 1.2 : 0.4,
  }),
  make({
    id: 'quiet-country', family: 'place', emoji: '🌄', confirmed: 'Longs for a quiet life in the country',
    clues: ['{first} keeps checking the weather in far-off valleys.', '{first} tends a windowsill of herbs with great care.'],
    stages: ['Planning it', 'Out of the city', 'At peace'], stage: byProgress,
    steer: {tracks: ['Farming', 'Park ranger'], risk: 10, spend: 15}, help: roamHelp,
    weight: p => p.age >= 25 ? 1.1 : 0.4,
  }),
  make({
    id: 'serve-community', family: 'cause', emoji: '🤝', confirmed: 'Wants to serve the community',
    clues: ['{first} is always on a sign-up sheet.', '{first} knows which neighbors need a hand.'],
    stages: ['Volunteering', 'A trusted helper', 'A pillar of the community'], stage: byProgress,
    steer: {tracks: ['Education', 'Nursing', 'Government', 'Firefighting', 'Psychology'], risk: 25, spend: 30}, help: causeHelp,
    weight: p => p.age >= 18 ? 1 + (p.stats.karma - 50) / 100 : 0.3,
  }),
  make({
    id: 'campaign', family: 'cause', emoji: '🪧', confirmed: 'Is devoted to a cause',
    clues: ['{first} has stickers, a petition and strong views.', '{first} brings a clipboard to dinner.'],
    stages: ['Speaking up', 'Gathering support', 'Winning the change'], stage: byProgress,
    steer: {tracks: ['Politics', 'Journalism', 'Law', 'Park ranger'], risk: 55, spend: 25}, help: causeHelp,
    weight: p => p.age >= 18 ? 1 : 0.3,
  }),
  make({
    id: 'degree', family: 'learning', emoji: '🎓', confirmed: 'Wants a degree of {their} own',
    clues: ['{first} keeps a stack of library books on the bedside table.', '{first} looks up school programs “just to see”.'],
    stages: ['Studying', 'Graduated', 'The highest degree'],
    stage: p => p.degree ? (degreeRank(p) >= 1 ? 3 : 2) : p.studying ? 1 : 0,
    steer: {degree: 'Graduate school', skills: ['writing']}, help: ['encourage', 'discourage', 'tuition', 'lend', 'introduce'],
    weight: p => p.stats.smarts / 55 * (p.age <= 40 ? 1 : 0.4),
  }),
  make({
    id: 'scholar', family: 'learning', emoji: '🔭', confirmed: 'Wants to understand something no one has yet',
    clues: ['{first} fills margins with questions.', '{first} reads the footnotes, then the sources.'],
    stages: ['Learning the ropes', 'Finding something new', 'A new discovery'],
    stage: p => Math.max(trackStage(p, ['Science', 'Data science', 'Marine biology']), byProgress(p)),
    steer: {tracks: ['Science', 'Data science', 'Marine biology'], degree: 'Graduate school', skills: ['science'], risk: 30}, help: craftHelp,
    weight: p => Math.max(0.2, (p.stats.smarts - 40) / 30),
  }),
  make({
    id: 'simple-life', family: 'lifestyle', emoji: '🍵', confirmed: 'Wants a simple, slow life',
    clues: ['{first} turns down every promotion talk with a smile.', '{first} is happiest with tea and nowhere to be.'],
    stages: ['Slowing down', 'Content', 'Perfectly still'], stage: byProgress,
    steer: {risk: 5, spend: 15}, help: ['encourage', 'discourage', 'give'],
    weight: p => p.age >= 25 ? 1 + p.stats.stress / 100 : 0.4,
  }),
  make({
    id: 'good-times', family: 'lifestyle', emoji: '🎉', confirmed: 'Wants a life full of good times',
    clues: ['{first} is in every group photo.', '{first} says yes to every invitation.'],
    stages: ['Out most nights', 'Always the host', 'Life of every party'], stage: byProgress,
    steer: {risk: 55, spend: 80}, help: ['encourage', 'discourage', 'introduce', 'lend'],
    weight: p => p.age <= 50 ? 1.1 : 0.4,
  }),
  make({
    id: 'animals', family: 'lifestyle', emoji: '🐕', confirmed: 'Wants a home full of animals',
    clues: ['{first} has a photo of every pet {they} ever met.', '{first} feeds the strays on the corner, and names them.'],
    stages: ['A pet or two', 'A busy household', 'A little zoo'], stage: byProgress,
    steer: {tracks: ['Veterinary medicine', 'Park ranger', 'Farming'], spend: 40}, help: ['encourage', 'discourage', 'give', 'introduce'],
    weight: always,
  }),
]
