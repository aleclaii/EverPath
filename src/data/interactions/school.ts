// What the player can do with classmates, clubmates and teachers.
import {shiftGrades, weakestSubject} from '../../sim/school.ts'
import {say} from '../../sim/actions/people.ts'
import type {Life, Person} from '../../sim/types.ts'
import type {InteractionEntry} from './types.ts'

const inSchool = (l: Life) => Object.keys(l.subjects).length > 0
const studying = (l: Life) => inSchool(l) || !!l.enrolled
/** The teacher (or professor) of the player's current class, not one kept on from an old class. */
const teaching = (l: Life, p: Person) => studying(l) && !!p.groups?.includes('class')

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
  {id: 'extra-help', emoji: '🙋', name: 'Ask for extra help', description: 'Stay after class with what you find hardest.', group: 'School',
    roles: ['Teacher'], when: teaching, tone: 'warm', bond: 5,
    run: c => {
      // At university there are no subjects, so the help lifts the overall grade.
      const subject = weakestSubject(c.l)
      shiftGrades(c.l, Math.max(1, Math.round(10 * c.strength)), subject)
      const now = subject ? `Your ${subject.toLowerCase()} grade is now ${c.l.subjects[subject]}%.` : `Your grades are now ${c.l.grade}%.`
      return `${say(helped, c)} ${now}`
    }},
  {id: 'clown', emoji: '🤡', name: 'Clown around in class', description: 'Get the room laughing. The teacher may not.', group: 'School',
    roles: ['Teacher'], playerAge: [5, Infinity], when: teaching, tone: 'hostile', bond: -8, effects: {popularity: 4},
    texts: {
      low: 'You clowned around, but the joke fell flat and {first} sent you back to your seat.',
      middle: 'You clowned around and got a few laughs. {first} was not amused.',
      high: 'You had the whole room in stitches. {first} could only wait for it to end.',
    },
    run: ({l, strength}) => {
      shiftGrades(l, -Math.round(3 * strength))
    }},
  {id: 'butter-up', emoji: '🍎', name: 'Butter them up', description: 'A little flattery goes a long way.', group: 'School',
    roles: ['Teacher'], playerAge: [5, Infinity], when: teaching, tone: 'warm', bond: 6, score: {smarts: 10},
    texts: {
      low: 'You tried to flatter {first}, and it came out stiff and obvious.',
      middle: '{first} smiled at your kind words.',
      high: '{first} lit up at your kind words and promised to keep an eye on your work.',
    },
    run: ({l, band}) => {
      if (band === 'high') shiftGrades(l, 2)
    }},
  {id: 'lunch', emoji: '🥪', name: 'Sit together at lunch', description: 'Share a table and a bit of your day.', group: 'School',
    roles: ['Classmate'], playerAge: [5, 17], tone: 'warm', bond: 6,
    texts: {
      low: 'You sat with {first} at lunch, but there was not much to say, and the lunch break dragged.',
      middle: 'You sat with {first} at lunch and shared a few jokes.',
      high: 'You and {first} sat together at lunch and laughed so much the lunch hall noticed.',
    }},
  {id: 'copy-homework', emoji: '📝', name: 'Copy their homework', description: 'Quick, but it could go wrong.', group: 'School',
    roles: ['Classmate'], when: inSchool, tone: 'warm', bond: 2,
    texts: {
      low: 'You copied {first}\'s homework, and the teacher noticed. You were caught, and your grades suffered.',
      middle: 'You copied {first}\'s homework, and no one noticed. It did not change much.',
      high: 'You copied {first}\'s homework, and it was spot on. Your grades got a lift.',
    },
    run: ({l, band}) => {
      if (band === 'high') shiftGrades(l, 2)
      else if (band === 'low') shiftGrades(l, -4)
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
