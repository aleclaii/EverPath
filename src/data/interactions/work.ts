// What the player can do with the people at their job. Listed first on a coworker's or boss's page.
import {remember} from '../../sim/cast.ts'
import {applyEffects} from '../../sim/effects.ts'
import {say} from '../../sim/actions/people.ts'
import {workOn} from '../../sim/work.ts'
import type {Life, Person} from '../../sim/types.ts'
import {findKit} from '../workProjects.ts'
import type {InteractionEntry} from './types.ts'

const atWork = (l: Life, p: Person) => !!l.job && !!p.groups?.includes('work')

export const work: InteractionEntry[] = [
  {id: 'work-help', emoji: '🙌', name: 'Help with their work', description: 'Lend a hand when they are swamped.', group: 'Work',
    roles: ['Colleague'], when: atWork, tone: 'warm', bond: 10, effects: {stress: 3, karma: 1},
    texts: {
      low: 'You jumped in to help {first}, but you got in the way more than you helped.',
      middle: 'You helped {first} catch up on the work.',
      high: 'You helped {first} dig out of the pile. {They} will not forget it.',
    }},
  // Collaborating and taking credit are limited per year across the whole team, not per coworker.
  {id: 'work-collab', emoji: '🧩', name: l => 'Collaborate on the ' + findKit(l.job!.track)!.noun, description: l => `Work on ${l.job!.project.name} together.`,
    group: 'Work', roles: ['Colleague'], when: atWork, tone: 'warm', bond: 5, key: 'work-collab',
    run: c => {
      const {l, p} = c
      if (!l.job!.project.helpers.includes(p.id)) l.job!.project.helpers.push(p.id)
      return `${say(together, c)} ${workOn(l, 1)}`
    }},
  {id: 'work-coffee', emoji: '☕', name: 'Grab a coffee', description: 'Ten minutes away from the desk.', group: 'Work',
    roles: ['Colleague'], when: atWork, tone: 'warm', bond: 7, cost: 5,
    texts: {
      low: 'You and {first} grabbed a coffee, but the talk stayed on the weather.',
      middle: 'You and {first} took ten minutes over a coffee.',
      high: 'You and {first} lingered over coffee and swapped stories until you were nearly late back.',
    }},
  {id: 'work-credit', emoji: '😈', name: 'Take credit for their work', description: 'Good for you. Bad for them.', group: 'Work',
    roles: ['Colleague'], when: atWork, tone: 'hostile', bond: -15, key: 'work-credit',
    texts: {
      low: 'You presented {first}\'s idea as your own and earned 8 points. Few seemed to believe you.',
      middle: 'You presented {first}\'s idea as your own and earned 8 points. {They} noticed.',
      high: 'You presented {first}\'s idea as your own and earned 8 points. {They} saw it all, and will not let it go.',
    },
    run: ({l, p}) => {
      l.job!.points += 8
      applyEffects(l, {karma: -3})
      remember(p, 'credit')
    }},
  {id: 'boss-update', emoji: '📊', name: 'Give a progress update', description: 'Keep them in the loop.', group: 'Work',
    roles: ['Boss'], when: atWork, tone: 'warm', bond: 6,
    texts: {
      low: 'You gave {first} an update, but it was muddled, and {they} had a lot of questions.',
      middle: 'You gave {first} a clear update on where things stand.',
      high: 'You gave {first} a crisp update. {They} nodded all the way through and asked for more of the same.',
    }},
  {id: 'boss-pitch', emoji: '💡', name: 'Pitch an idea', description: 'A smart idea impresses; a weak one does not.', group: 'Work',
    roles: ['Boss'], when: atWork, tone: 'warm', bond: 6, score: {smarts: 20},
    texts: {
      low: '{first} was not convinced by your idea.',
      middle: '{first} heard you out and said to keep thinking.',
      high: '{first} loved your idea. You earned 5 points.',
    },
    run: ({l, band}) => {
      if (band === 'high') l.job!.points += 5
    }},
]

const together = {
  low: 'You and {first} worked on it together, but kept tripping over each other.',
  middle: 'You and {first} worked on it together.',
  high: 'You and {first} worked on it together and everything fell into place.',
}
