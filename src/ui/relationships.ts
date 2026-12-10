import type {Life, LoveStatus, Person, Pet, Role} from '../sim/types.ts'

/** The bands the Relationships page is split into, in this order. */
export const relationshipBands = ['Family', 'Love', 'Friends', 'Work'] as const
export type RelationshipBand = (typeof relationshipBands)[number]

/** Living people by relationship, in this order; anyone who has died is listed under Remembered. */
export const relationshipGroups: {title: string; emoji: string; roles: Role[]; band: RelationshipBand}[] = [
  {title: 'Parents', emoji: '👪', roles: ['Mother', 'Father', 'Parent'], band: 'Family'},
  {title: 'Siblings', emoji: '🧒', roles: ['Sibling', 'Half-sibling'], band: 'Family'},
  {title: 'Stepfamily', emoji: '🏠', roles: ['Stepparent', 'Stepsibling'], band: 'Family'},
  {title: 'Grandparents', emoji: '👵', roles: ['Grandparent', 'Great-grandparent'], band: 'Family'},
  {title: 'Extended family', emoji: '🌳', roles: ['Aunt', 'Uncle', 'Cousin', 'Niece or nephew'], band: 'Family'},
  {title: 'Partner', emoji: '💞', roles: ['Partner', 'Spouse'], band: 'Love'},
  {title: 'Children', emoji: '👶', roles: ['Child'], band: 'Family'},
  {title: 'Grandchildren', emoji: '🍼', roles: ['Grandchild'], band: 'Family'},
  {title: 'Friends', emoji: '🤝', roles: ['Friend'], band: 'Friends'},
  {title: 'Classmates & teachers', emoji: '🏫', roles: ['Classmate', 'Teacher'], band: 'Friends'},
  {title: 'Club members', emoji: '🏅', roles: ['Clubmate'], band: 'Friends'},
  {title: 'Colleagues', emoji: '💼', roles: ['Boss', 'Colleague'], band: 'Work'},
  {title: 'Former partners', emoji: '💔', roles: ['Former partner'], band: 'Love'},
]

export const familyRoles: Role[] = relationshipGroups.slice(0, 8).flatMap(g => g.roles)

/** The band a person belongs to; anyone not in a group counts as family. */
export const bandOf = (role: Role): RelationshipBand => relationshipGroups.find(g => g.roles.includes(role))?.band ?? 'Family'

/** Plural headings for roles, used to band a long group by role. */
export const rolePlural: Partial<Record<Role, string>> = {
  'Mother': 'Mothers', 'Father': 'Fathers', 'Parent': 'Parents', 'Sibling': 'Siblings', 'Half-sibling': 'Half-siblings',
  'Stepparent': 'Stepparents', 'Stepsibling': 'Stepsiblings', 'Grandparent': 'Grandparents', 'Great-grandparent': 'Great-grandparents',
  'Aunt': 'Aunts', 'Uncle': 'Uncles', 'Cousin': 'Cousins', 'Niece or nephew': 'Nieces and nephews',
  'Classmate': 'Classmates', 'Teacher': 'Teachers', 'Boss': 'Boss', 'Colleague': 'Colleagues',
}

/** The journal entry written when someone passed away ("Remembering …" for people, "Goodbye, …" for pets). */
const memorial = (l: Life, who: Person | Pet) => l.entries.find(e => e.title === ('role' in who ? 'Remembering ' : 'Goodbye, ') + who.name)

/**
 * "Died 3 years ago": from the year a person died (Person.died), else from the journal entry
 * written when they passed away. Falls back to "Remembered".
 */
export function diedLabel(l: Life, who: Person | Pet) {
  const died = 'role' in who ? who.died : undefined
  const entry = died === undefined ? memorial(l, who) : undefined
  if (died === undefined && !entry) return 'Remembered'
  const years = died === undefined ? l.age - entry!.age : l.birthYear + l.age - died
  return years <= 0 ? 'Died this year' : `Died ${years} ${years === 1 ? 'year' : 'years'} ago`
}

/** The line on a dead person's page: when they died, and the journal only when it marked the day. */
export function deathNotice(l: Life, p: Person) {
  const when = diedLabel(l, p)
  const parts = [when === 'Remembered' ? '' : when + '.', memorial(l, p) ? 'Remembered in your family journal.' : '']
  return parts.filter(Boolean).join(' ') || 'Remembered.'
}

const loveWords: Record<LoveStatus, string> = {single: 'Single', dating: 'Dating', married: 'Married', divorced: 'Divorced', widowed: 'Widowed'}
/** How a status reads before the partner's name: "Married to Robin Vale". */
const withPartner: Partial<Record<LoveStatus, string>> = {dating: 'Dating', married: 'Married to', divorced: 'Divorced from'}

/**
 * A person's love life for their page: the status and, when they have a partner, the stored name
 * ("you" for the player) with the partner's id when that person is in the player's life.
 */
export function loveLine(l: Life, p: Person): {words: string; partner?: {name: string; personId?: string}} {
  const name = p.love.partner
  const words = withPartner[p.love.status]
  if (!name || !words) return {words: loveWords[p.love.status]}
  if (name === l.name) return {words, partner: {name: 'you'}}
  const known = l.family.find(f => f !== p && f.name === name)
  return {words, partner: known ? {name, personId: known.id} : {name}}
}
