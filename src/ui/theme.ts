import {relationshipGroups, rolePlural} from './relationships.ts'
import type {Stat} from '../sim/types.ts'

/** What each stat does in the rules, shown in the character profile. Keep in step with sim/. */
export const statHelp: Record<Stat, string> = {
  happiness: '80 or more gives an adult 1 extra energy; below 30 costs 1, and below 25 wears down health. Drifts back toward 60 each year.',
  health: 'Below 40 costs an adult 2 energy. Low health shortens your life.',
  smarts: 'Opens schools and careers, and helps with pitches, exams and license tests.',
  looks: 'Raises popularity at school and the chance of a date at a dance. At 80 or more, fame grows faster in public careers.',
  discipline: 'Focused or better: grades improve each year and work goes further. Steady or better helps club training.',
  karma: 'Well loved or better makes people warm to you faster; cold-hearted, slower. Kinder lives meet more hopeful stories, and harder ones more hard stories. Below decent, squabbles come to blows more often. Fades toward decent over time.',
  stress: 'Frazzled costs an adult energy and can start to wear down your health; burning out hurts your work. The more stressed you are, the likelier a squabble turns physical. Eases toward steady each year.',
}

/** Improvements count for half above 70 and a quarter above 85 (see statChange in sim/effects.ts). */
export const diminishingNote = 'Gains count for less once a stat is high.'

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const statEmoji: Record<Stat, string> = {happiness: '😊', health: '❤️', smarts: '🧠', looks: '✨', discipline: '🎯', karma: '🍀', stress: '🌩️'}

/** The four stats shown in the footer; the profile shows all seven. */
export const primaryStats = ['happiness', 'health', 'smarts', 'looks'] as const

/** Emoji and color for each journal category. Unknown categories fall back to a green sprout. */
const categoryThemes: Record<string, {emoji: string; tone: string}> = {
  Milestone: {emoji: '🎉', tone: 'gold'},
  Education: {emoji: '🎓', tone: 'blue'},
  Family: {emoji: '🏡', tone: 'coral'},
  Relationships: {emoji: '💞', tone: 'purple'},
  Lifestyle: {emoji: '🌿', tone: 'green'},
  Career: {emoji: '💼', tone: 'blue'},
  Finances: {emoji: '💰', tone: 'gold'},
  Health: {emoji: '❤️', tone: 'coral'},
  Travel: {emoji: '🗺️', tone: 'blue'},
  Legal: {emoji: '⚖️', tone: 'coral'},
  Community: {emoji: '🤝', tone: 'green'},
  // Journal entries from before achievements replaced the life goal.
  'Life goal': {emoji: '🎯', tone: 'gold'},
  World: {emoji: '🌍', tone: 'blue'},
}
export const categoryTheme = (category: string) => categoryThemes[category] ?? {emoji: '🌱', tone: 'green'}

/**
 * Emoji for headings, page and dialog titles, metric labels and menu items, by their text. A title
 * like "Members · 4" is looked up by the part before " · ". Unknown text gets no emoji.
 */
const labelEmoji: Record<string, string> = {
  // Sections, pages and dialogs
  'Life overview': '📖', Relationships: '💞', Activities: '🧭', Career: '💼', School: '🎓', Assets: '💰', Achievements: '🏆',
  'Your class': '🏫', 'Your team': '👥', 'Job board': '📋', Marketplace: '🏪', 'Move abroad': '🌍', Pets: '🐾', Remembered: '🕊️',
  'Game menu': '🧭', 'How to play': '❓', 'Character profile': '🪪', 'Your complete journal': '📖', 'Saved lives': '📂',
  'Story tone': '🎲', 'Family tree': '🌳', 'Start a new life': '🌱', 'New life': '🌱', 'A life remembered': '🕯️', 'Achievements this life': '🏆',
  'Clubs and teams': '🏅', 'Your date': '🌹', 'Give a gift': '🎁', 'A night out': '🔥', Romance: '💘', 'A spark': '🔥', 'Asked out': '💞',
  // Action groups
  Leisure: '🎲', Creative: '🎨', Wellbeing: '🧘', Learning: '📚', 'Meet people': '👋', 'Social life': '🎉', 'Growing up': '🌱',
  Community: '🤝', 'Home life': '🏠', Licenses: '🪪', Relocation: '✈️', Legal: '⚖️', 'Earn money': '💵',
  Banking: '🏦', Business: '🏢', Education: '🎓', Clubs: '🏅', 'Part-time work': '⏰', 'Part-time jobs': '⏰', 'Freelance gigs': '🧰', Work: '💼', Interactions: '💬', 'Their life': '📜', 'Their story': '📖', 'Their dream': '🌠', Conflict: '⚔️', 'Love life': '💕',
  'Public life': '🎤', 'Your job': '🧑‍💼', 'Your holdings': '🗝️', 'Your assets': '🗝️', Items: '📦', Valuables: '💎', Properties: '🏡', Vehicles: '🚗', Upkeep: '🛠️', 'What to do': '🧰', 'An offer': '💰', Gone: '🍂',
  Condition: '🩺', Address: '📍', Bedrooms: '🛏️', Bathrooms: '🛁', Size: '📐', Built: '🧱', Make: '🏷️', Year: '📅', Mileage: '🛣️', Mortgage: '🏦', Use: '🔑', Offer: '🤝', Value: '💲', Paid: '🧾', Price: '💵', 'Down payment': '💳', Where: '🗺️', Membership: '🎫', 'For sale': '🏷️', Countries: '🧳', Continents: '🗺️',
  // Bands and lists
  Family: '👪', Love: '💕', Friends: '🤝', 'In memory': '🕊️', 'Your workplace': '🏢', 'Find a job': '🔎', 'Class and clubs': '🏫',
  'Open to you': '🔓', 'Not yet': '🔒', 'At home': '🏡', 'Teachers and classmates': '🧑‍🏫', 'Boss and coworkers': '👥', Members: '🧑‍🤝‍🧑',
  // Panels
  Promotion: '📈', 'Annual finances': '📊', 'Your week': '🗓️', 'Report card': '📝', Skills: '🛠️', Firsts: '⭐',
  'Career history': '💼', 'Continue this family': '🌳', 'Milestones across your lives': '🏅',
  // Metric labels
  'Free time': '⏳', 'Energy left': '⚡', 'Current health': '🩺', Personality: '🎭', Gender: '🚻', Age: '🎂', Generation: '🌳', Average: '📝',
  Popularity: '🌟', Occupation: '💼', Employer: '🏢', Salary: '💵', 'Academic performance': '📚', 'Bank balance': '🏦',
  'Net worth': '💎', 'Outstanding debt': '💳', Unlocked: '🏆', 'This life': '🌱', 'Lives lived': '🔁', Classmates: '🧒',
  Teacher: '🧑‍🏫', Boss: '👔', Team: '👥', Finished: '✅', Fame: '🌟', Time: '⏰', Joined: '📅', Role: '🎖️',
  Relationship: '💞', Health: '❤️', Bond: '💗', Status: '🏡', Smarts: '🧠', 'Stores open to you': '🏪', 'You live in': '📍',
  Wages: '💵', Costs: '🧾', 'Family background': '🏠', All: '✨', 'Years lived': '⌛', 'Final net worth': '💎',
  'Journal entries': '📖', Cost: '💵', 'Effect this year': '🔁', Energy: '⚡', Changes: '📊', 'After-tax income': '💵',
  'Expenses and repayments': '🧾', 'Retirement savings': '🐷', Damage: '💥', 'How it went': '💬', 'How hard it hit': '💢', You: '🙂', Happiness: '😊', Looks: '✨', Means: '👛',
  // School subjects and skills
  Reading: '📖', English: '✏️', Math: '➗', Science: '🔬', History: '🏛️', Languages: '🗣️', Art: '🎨', Music: '🎵',
  'Physical education': '⚽', Ancestors: '👴', 'Parents & extended family': '👪', 'Your generation': '🧑',
  'Children & younger relatives': '🧒', Athletics: '🏃', Performance: '🎭', Technology: '💻', Writing: '✍️', Leadership: '📣', Crafts: '🧶',
}
for (const g of relationshipGroups) labelEmoji[g.title] ??= g.emoji
for (const [role, plural] of Object.entries(rolePlural)) labelEmoji[plural] ??= relationshipGroups.find(g => g.roles.includes(role as never))?.emoji ?? '👤'

/** The emoji for a heading or label, or '' when it has none. "3 people" gets a crowd. */
export function emojiFor(text: string) {
  const key = text.split(' · ')[0]
  return labelEmoji[key] ?? (/^\d+ (person|people)$/.test(key) ? '👥' : '')
}

/** Emoji for action icon names, for any action whose spec has no emoji of its own. */
const iconEmoji: Record<string, string> = {
  people: '👥', heart: '💗', grad: '🎓', sun: '☀️', star: '⭐', book: '📚', music: '🎵', door: '🚪', tree: '🌳', game: '🎮',
  coins: '🪙', wallet: '👛', shop: '🏪', fitness: '🏋️', briefcase: '💼', bag: '🛍️', scale: '⚖️', flower: '🌸', ticket: '🎟️',
  target: '🎯', sprout: '🌱', mic: '🎙️', film: '🎬', bank: '🏦', medical: '🩺', travel: '🌍',
}

/** What an action's square shows: its own emoji, else one for its icon, else its group's. */
export const actionEmoji = (a: {emoji?: string; icon: string; group: string}) =>
  a.emoji ?? iconEmoji[a.icon] ?? (emojiFor(a.group) || categoryTheme(a.group).emoji)

const groupTones: Record<string, string> = {
  Wellbeing: 'green', Education: 'blue', 'Meet people': 'coral', Clubs: 'blue', Creative: 'purple',
  'Social life': 'coral', 'Growing up': 'gold', Pets: 'green', Learning: 'blue',
}
export const groupTone = (group: string) => groupTones[group] ?? 'sand'

export function avatar(age: number, gender: string) {
  if (age < 3) return '👶🏻'
  if (age < 12) return '🧒🏻'
  if (age >= 65) return '🧓🏻'
  return gender === 'Female' ? '👩🏻' : gender === 'Male' ? '👨🏻' : '🧑🏻'
}

const skinTones = ['🏻', '🏼', '🏽', '🏾', '🏿']
const bloodRelatives = ['Mother', 'Father', 'Parent', 'Sibling', 'Half-sibling', 'Grandparent', 'Great-grandparent', 'Aunt', 'Uncle', 'Cousin', 'Child', 'Grandchild', 'Niece or nephew']

/** An emoji portrait for a person, from their age, gender and role. */
export function personEmoji(p: {id: string; role: string; age: number; gender?: string; alive: boolean}) {
  if (!p.alive) return '🕊️'
  const female = p.gender === 'Female'
  // Relatives share the player's skin tone; everyone else gets a stable tone of their own.
  const tone = bloodRelatives.includes(p.role) ? skinTones[0] : skinTones[[...p.id].reduce((n, c) => n + c.charCodeAt(0), 0) % skinTones.length]
  if (p.age < 3) return '👶' + tone
  if (p.role === 'Teacher') return (female ? '👩' : '👨') + tone + '‍🏫'
  if (p.role === 'Colleague' || p.role === 'Boss') return (female ? '👩' : '👨') + tone + '‍💼'
  if (p.age < 13) return (female ? '👧' : '👦') + tone
  if (p.age >= 65) return (female ? '👵' : '👴') + tone
  return (female ? '👩' : '👨') + tone
}
