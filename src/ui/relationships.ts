import type {Role} from '../sim/types.ts'

/** Living people by relationship, in this order; anyone who has died is listed under Remembered. */
export const relationshipGroups: {title: string; emoji: string; roles: Role[]}[] = [
  {title: 'Parents', emoji: '👪', roles: ['Mother', 'Father', 'Parent']},
  {title: 'Siblings', emoji: '🧒', roles: ['Sibling', 'Half-sibling']},
  {title: 'Stepfamily', emoji: '🏠', roles: ['Stepparent', 'Stepsibling']},
  {title: 'Grandparents', emoji: '👵', roles: ['Grandparent', 'Great-grandparent']},
  {title: 'Extended family', emoji: '🌳', roles: ['Aunt', 'Uncle', 'Cousin', 'Niece or nephew']},
  {title: 'Partner', emoji: '💞', roles: ['Partner', 'Spouse']},
  {title: 'Children', emoji: '👶', roles: ['Child']},
  {title: 'Grandchildren', emoji: '🍼', roles: ['Grandchild']},
  {title: 'Friends', emoji: '🤝', roles: ['Friend']},
  {title: 'Classmates & teachers', emoji: '🏫', roles: ['Classmate', 'Teacher']},
  {title: 'Club members', emoji: '🏅', roles: ['Clubmate']},
  {title: 'Colleagues', emoji: '💼', roles: ['Boss', 'Colleague']},
  {title: 'Former partners', emoji: '💔', roles: ['Former partner']},
]

export const familyRoles: Role[] = relationshipGroups.slice(0, 8).flatMap(g => g.roles)
