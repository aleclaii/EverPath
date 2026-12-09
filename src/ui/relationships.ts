import type {Life, Person, Pet, Role} from '../sim/types.ts'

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

/**
 * "Died 3 years ago", read from the journal entry written when they passed away
 * ("Remembering …" for people, "Goodbye, …" for pets). Falls back to "Remembered".
 */
export function diedLabel(l: Life, who: Person | Pet) {
  const title = 'role' in who ? 'Remembering ' + who.name : 'Goodbye, ' + who.name
  const entry = l.entries.find(e => e.title === title)
  if (!entry) return 'Remembered'
  const years = l.age - entry.age
  return years <= 0 ? 'Died this year' : `Died ${years} ${years === 1 ? 'year' : 'years'} ago`
}
