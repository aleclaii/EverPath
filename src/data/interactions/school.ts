// What the player can do with classmates, clubmates and teachers.
import {shiftGrades, weakestSubject} from '../../sim/school.ts'
import {say} from '../../sim/actions/people.ts'
import type {Life} from '../../sim/types.ts'
import type {InteractionEntry} from './types.ts'

const inSchool = (l: Life) => Object.keys(l.subjects).length > 0

export const school: InteractionEntry[] = [
  {id: 'befriend', emoji: '🍪', name: 'Make friends', description: 'Sit together, talk, trade snacks.', group: 'School',
    roles: ['Classmate', 'Clubmate'], tone: 'warm', bond: 7,
    texts: {
      low: 'You sat with {first} and traded a few awkward words. It is a start.',
      middle: 'You and {first} are getting along. You swapped snacks and jokes.',
      high: 'You and {first} clicked straight away. You talked right through the break.',
    },
    run: ({p}) => {
      if (p.bond < 65) return
      p.role = 'Friend'
      return `You and ${p.name} became friends.`
    }},
  {id: 'study-together', emoji: '📖', name: 'Study together', description: 'Two heads are better than one.', group: 'School',
    roles: ['Classmate', 'Clubmate', 'Friend'], when: (l, p) => inSchool(l) && Math.abs(p.age - l.age) <= 2, tone: 'warm', bond: 5,
    run: c => {
      shiftGrades(c.l, Math.max(0, Math.round(2 * c.strength)))
      return `${say(studied, c)} Your grades are now ${c.l.grade}%.`
    }},
  {id: 'extra-help', emoji: '🙋', name: 'Ask for extra help', description: 'Stay after class with your weakest subject.', group: 'School',
    roles: ['Teacher'], when: inSchool, tone: 'warm', bond: 5,
    run: c => {
      const subject = weakestSubject(c.l)
      shiftGrades(c.l, Math.max(1, Math.round(10 * c.strength)), subject)
      return `${say(helped, c)} Your ${subject.toLowerCase()} grade is now ${c.l.subjects[subject]}%.`
    }},
]

const studied = {
  low: 'You and {first} kept getting off the subject, and not much sank in.',
  middle: 'You and {first} worked through the hard parts together.',
  high: 'You and {first} quizzed each other until it all made sense.',
}

const helped = {
  low: '{first} was rushed, and the help you got was thin.',
  middle: '{first} helped you after class.',
  high: '{first} took real time with you after class, and things finally clicked.',
}
