import type {Stat} from '../sim/types.ts'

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
  'Life goal': {emoji: '🎯', tone: 'gold'},
}
export const categoryTheme = (category: string) => categoryThemes[category] ?? {emoji: '🌱', tone: 'green'}

const groupTones: Record<string, string> = {
  Wellbeing: 'green', Education: 'blue', 'Meet people': 'coral', Clubs: 'blue', Creative: 'purple',
  'Social life': 'coral', 'Growing up': 'gold', Pets: 'green', Learning: 'blue', 'Life goal': 'gold',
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
