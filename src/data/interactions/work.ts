// What the player can do with the people at their job. Listed first on a coworker's or boss's page.
import {remember} from '../../sim/cast.ts'
import {applyEffects, transfer} from '../../sim/effects.ts'
import {clamp} from '../../sim/random.ts'
import {formatMoney, salary} from '../../sim/queries.ts'
import {say} from '../../sim/actions/people.ts'
import {boss, workOn} from '../../sim/work.ts'
import type {Life, Person} from '../../sim/types.ts'
import {findKit} from '../workProjects.ts'
import type {InteractionEntry} from './types.ts'

const atWork = (l: Life, p: Person) => !!l.job && !!p.groups?.includes('work')
/** What taking credit earns at full strength (a score of 75). The card adds the points to its band text. */
const creditPoints = 8
const credited = {
  low: 'You presented {first}\'s idea as your own. Few seemed to believe you.',
  middle: 'You presented {first}\'s idea as your own. {They} noticed.',
  high: 'You presented {first}\'s idea as your own. {They} saw it all, and will not let it go.',
}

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
    texts: credited,
    run: c => {
      // Points scale with how hard it hit, like the bond it costs; a weak grab earns little.
      const points = Math.max(1, Math.round(creditPoints * c.strength))
      c.l.job!.points += points
      applyEffects(c.l, {karma: -3})
      remember(c.p, 'credit')
      return `${say(credited, c)} You earned ${points} point${points === 1 ? '' : 's'}.`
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
  {id: 'flatter-boss', emoji: '🙇', name: 'Flatter your boss', description: 'Say what they like to hear.', group: 'Work',
    roles: ['Boss'], when: atWork, tone: 'warm', bond: 6, score: {smarts: 10, traits: {Outgoing: 6, Ambitious: -6}}, effects: {karma: -1},
    texts: {
      low: 'You laid the praise on thick, and {first} saw straight through it.',
      middle: '{first} accepted your compliments with a small smile.',
      high: '{first} glowed at your praise and said you had a good eye for talent.',
    }},
  {id: 'raise', emoji: '💰', name: 'Ask for a raise', description: 'Make your case once a year.', group: 'Work',
    roles: ['Boss'], when: atWork, tone: 'warm', bond: 0, limit: 1, score: {bond: 25, discipline: 10},
    texts: {
      low: '{first} said there was no room in the budget and seemed put out that you asked.',
      middle: '{first} could not promise a raise, but said your work had been noticed. You earned 3 points.',
      high: '{first} agreed you had earned it and approved a bonus.',
    },
    run: ({l, p, score, band}) => {
      const job = l.job!
      if (band === 'high') {
        const bonus = Math.round(salary(l) * (0.05 + 0.05 * (score! - 75) / 25))
        transfer(l, bonus, 'Bonus')
        return `${p.name} agreed you had earned it and approved a bonus of ${formatMoney(l, bonus)}.`
      }
      if (band === 'middle') job.points += 3
      else {
        p.bond = clamp(p.bond - 6)
        job.points = Math.max(0, job.points - 3)
      }
    }},
  {id: 'complain', emoji: '😤', name: 'Complain about the workload', description: 'Get it off your chest.', group: 'Work',
    roles: ['Boss'], when: atWork, tone: 'hostile', bond: -6, effects: {stress: -6},
    texts: {
      low: 'You complained about the workload, but {first} barely listened.',
      middle: 'You told {first} the workload was too much. {They} did not enjoy hearing it.',
      high: 'You told {first} exactly how heavy the workload had become. {They} could not miss the point.',
    }},
  {id: 'vent', emoji: '🗯️', name: 'Vent about the boss', description: 'Let off steam with someone who gets it.', group: 'Work',
    roles: ['Colleague'], when: atWork, tone: 'warm', bond: 7, effects: {stress: -4},
    texts: {
      low: 'You vented to {first}, and the grumbling got louder than you meant.',
      middle: 'You and {first} traded grumbles about the boss.',
      high: 'You and {first} had a good laugh about the boss and felt much lighter.',
    },
    run: ({l, band}) => {
      const manager = boss(l)
      if (band !== 'low' || !manager) return
      manager.bond = clamp(manager.bond - 5)
      return 'You vented about the boss, but word got back. Your boss is not happy.'
    }},
]

const together = {
  low: 'You and {first} worked on it together, but kept tripping over each other.',
  middle: 'You and {first} worked on it together.',
  high: 'You and {first} worked on it together and everything fell into place.',
}
