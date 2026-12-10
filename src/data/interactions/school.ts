// What the player can do with classmates, clubmates and teachers.
import {shiftGrades, weakestSubject} from '../../sim/school.ts'
import type {Life} from '../../sim/types.ts'
import type {InteractionEntry} from './types.ts'

const inSchool = (l: Life) => Object.keys(l.subjects).length > 0

export const school: InteractionEntry[] = [
  {id: 'befriend', emoji: '🍪', name: 'Make friends', description: 'Sit together, talk, trade snacks.', group: 'Relationships',
    roles: ['Classmate', 'Clubmate'], bond: 7,
    run: ({p}) => {
      if (p.bond < 65) return `You and ${p.name} are getting along. Your bond is now ${p.bond}%.`
      p.role = 'Friend'
      return `You and ${p.name} became friends.`
    }},
  {id: 'study-together', emoji: '📖', name: 'Study together', description: 'Two heads are better than one.', group: 'Relationships',
    roles: ['Classmate', 'Clubmate', 'Friend'], when: (l, p) => inSchool(l) && Math.abs(p.age - l.age) <= 2, bond: 5,
    run: ({l, p}) => {
      shiftGrades(l, 2)
      return `You and ${p.name} studied together. Your grades ticked up to ${l.grade}%.`
    }},
  {id: 'extra-help', emoji: '🙋', name: 'Ask for extra help', description: 'Stay after class with your weakest subject.', group: 'Relationships',
    roles: ['Teacher'], when: inSchool, bond: 5,
    run: ({l, p}) => {
      const subject = weakestSubject(l)
      shiftGrades(l, 10, subject)
      return `${p.name} helped you after class. Your ${subject.toLowerCase()} grade is now ${l.subjects[subject]}%.`
    }},
]
