import type {Skill} from '../sim/types.ts'

/** Childhood firsts. `age` ones happen on their own; `practice` ones are learned through an Activities action. */
export interface Milestone {
  id: string
  title: string
  text: string
  age?: number
  practice?: {name: string; description: string; minAge: number; maxAge: number; chance: number; skill: Skill; icon: string; emoji: string; miss: string}
}

export const milestones: Milestone[] = [
  {id: 'word', age: 1, title: 'A first word', text: 'Your first word was "{word}". Everyone in the room repeated it back to you.'},
  {id: 'steps', age: 1, title: 'First steps', text: 'You let go of the sofa and took three wobbly steps on your own.'},
  {id: 'tooth', age: 6, title: 'A wiggly tooth', text: 'You lost your first tooth and tucked it under your pillow.'},
  {id: 'read', age: 6, title: 'Reading on your own', text: 'You read a whole picture book out loud without any help.'},
  {id: 'teen', age: 13, title: 'Officially a teenager', text: 'You turned thirteen. Everything feels a little more complicated, and a little more yours.'},
  {
    id: 'bike', title: 'Two wheels', text: 'The training wheels came off and you rode all the way to the end of the street.',
    practice: {name: 'Practice riding a bike', description: 'Try it without training wheels.', minAge: 4, maxAge: 12, chance: 0.45, skill: 'athletics', icon: 'sun', emoji: '🚲', miss: 'You wobbled and put a foot down. A few more tries and you will get it.'},
  },
  {
    id: 'swim', title: 'Swimming on your own', text: 'You swam a full length of the pool without touching the side.',
    practice: {name: 'Take swimming lessons', description: 'Learn to swim at the local pool.', minAge: 4, maxAge: 14, chance: 0.5, skill: 'athletics', icon: 'heart', emoji: '🏊', miss: 'You still grabbed the side halfway across. A few more lessons and you will get it.'},
  },
]

export const firstWords = ['mama', 'dada', 'ball', 'dog', 'more', 'no', 'cat', 'up', 'bye-bye', 'banana', 'uh-oh', 'light']
