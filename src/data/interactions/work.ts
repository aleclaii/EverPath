// What the player can do with the people at their job. Listed first on a coworker's or boss's page.
import {remember} from '../../sim/cast.ts'
import {pitch} from '../../sim/actions/people.ts'
import {workOn} from '../../sim/work.ts'
import type {Life, Person} from '../../sim/types.ts'
import {findKit} from '../workProjects.ts'
import type {InteractionEntry} from './types.ts'

const atWork = (l: Life, p: Person) => !!l.job && !!p.groups?.includes('work')

export const work: InteractionEntry[] = [
  {id: 'work-help', emoji: '🙌', name: 'Help with their work', description: 'Lend a hand when they are swamped.', group: 'Relationships',
    roles: ['Colleague'], when: atWork, bond: 10, effects: {stress: 3, karma: 1},
    run: ({p}) => `You helped ${p.name} catch up. Your bond is now ${p.bond}%.`},
  // Collaborating and taking credit are limited per year across the whole team, not per coworker.
  {id: 'work-collab', emoji: '🧩', name: l => 'Collaborate on the ' + findKit(l.job!.track)!.noun, description: l => `Work on ${l.job!.project.name} together.`,
    group: 'Relationships', roles: ['Colleague'], when: atWork, bond: 5, key: 'work-collab',
    run: ({l, p}) => {
      if (!l.job!.project.helpers.includes(p.id)) l.job!.project.helpers.push(p.id)
      return `You and ${p.name} worked on it together. ${workOn(l, 1)}`
    }},
  {id: 'work-coffee', emoji: '☕', name: 'Grab a coffee', description: 'Ten minutes away from the desk.', group: 'Relationships',
    roles: ['Colleague'], when: atWork, bond: 7, cost: 5},
  {id: 'work-credit', emoji: '😈', name: 'Take credit for their work', description: 'Good for you. Bad for them.', group: 'Relationships',
    roles: ['Colleague'], when: atWork, bond: -15, effects: {karma: -3}, key: 'work-credit',
    run: ({l, p}) => {
      l.job!.points += 8
      remember(p, 'credit')
      return `You presented ${p.name}'s idea as your own and earned 8 points. They noticed.`
    }},
  {id: 'boss-update', emoji: '📊', name: 'Give a progress update', description: 'Keep them in the loop.', group: 'Relationships',
    roles: ['Boss'], when: atWork, bond: 6},
  {id: 'boss-pitch', emoji: '💡', name: 'Pitch an idea', description: 'A smart idea impresses; a weak one does not.', group: 'Relationships',
    roles: ['Boss'], when: atWork, bond: 0, run: ({l, p}) => pitch(l, p)},
]
