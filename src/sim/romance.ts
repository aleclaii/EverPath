// Who the player may flirt with or seduce, and the offer that follows when it goes well. Romance is
// never offered across the age line, within the family, with a school teacher or with the player's
// own partner (who gets the Love life set).
import {partnerRoles} from './people.ts'
import type {Candidate, Life, Person, Role} from './types.ts'

export const familyRoles: Role[] = [
  'Mother', 'Father', 'Parent', 'Grandparent', 'Great-grandparent', 'Aunt', 'Uncle', 'Cousin', 'Sibling', 'Half-sibling',
  'Stepsibling', 'Stepparent', 'Niece or nephew', 'Child', 'Grandchild',
]

/** The widest age gap for romance between two adults who know each other. */
const knownGap = 25

/** Whether flirting or seducing this person is ever on the table. */
export function romanceOk(l: Life, p: Person): boolean {
  if (!p.alive || !p.contact) return false
  if (familyRoles.includes(p.role) || partnerRoles.includes(p.role)) return false
  // Only a university professor of the player's current class, never a school teacher: leaving school
  // (at 18, on graduating or dropping out) takes the class away, so a teacher still in it is a professor.
  if (p.role === 'Teacher' && !(l.age >= 18 && !!l.enrolled && !!p.groups?.includes('class'))) return false
  // Two adults who already know each other, a boss or a coworker included, within 25 years of age.
  // (Strangers met on a date stay within five years: see candidateAges in dating.ts.)
  if (l.age >= 18 && p.age >= 18) return Math.abs(l.age - p.age) <= knownGap
  return l.age >= 13 && l.age <= 17 && p.age >= 13 && p.age <= 17 && Math.abs(l.age - p.age) <= 2
}

/** Someone the player already knows makes an offer. The candidate holds a copy; the real person stays in `l.family`. */
export function offerTo(l: Life, p: Person, kind: Candidate['kind'], via: 'flirt' | 'seduce'): void {
  l.candidate = {kind, person: structuredClone(p), via}
}

/**
 * Years together: since the wedding for a spouse, since "Started dating you" for a partner. Null
 * when neither is on record, which counts as a year or more.
 */
export function togetherSince(l: Life, p: Person): number | null {
  if (p.role === 'Spouse' && p.marriedAt !== undefined) return l.age - p.marriedAt
  // The latest start counts: an ex who is won back starts the clock again. Both ages grow a year a year.
  const start = [...p.timeline].reverse().find(e => e.text === 'Started dating you')
  return start ? p.age - start.age : null
}
