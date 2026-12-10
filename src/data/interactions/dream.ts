// What the player can do for or against a confirmed dream. Each is listed only where it applies now,
// and none once the dream is reached.
import type {HelpId} from '../agendas/index.ts'
import {aimOf, fillPerson, nudge} from '../../sim/agenda.ts'
import {owed} from '../../sim/loans.ts'
import {givenOf} from '../../sim/naming.ts'
import {formatMoney, isAdult} from '../../sim/queries.ts'
import {learn} from '../../sim/peopleYear.ts'
import {remember} from '../../sim/cast.ts'
import type {Life, Person} from '../../sim/types.ts'
import {unlimited} from '../../sim/actions/action.ts'
import {
  canJoinWork, coachSkill, connect, dateFor, dreamOpen, encourage, giveMoney, hire, joinWork, lendBig, mostHelpful, nextSchool, payTuition,
  sabotage, setUp, shopTrackFor, single, starTrack, talkOutOf, wealthStep,
} from '../../sim/actions/people.ts'
import type {InteractionEntry} from './types.ts'

/** Offered while the dream takes this kind of help, and `also` holds. */
const open = (help: HelpId, also: (l: Life, p: Person) => unknown = () => true) =>
  (l: Life, p: Person) => dreamOpen(l, p, help) && !!also(l, p)

const grownUp = (l: Life, p: Person) => isAdult(l) && p.age >= 18 && p.wealth < 5

export const dream: InteractionEntry[] = [
  {id: 'dream-encourage', emoji: '📣', name: 'Cheer them on', description: (_, p) => fillPerson('Tell {first} to keep going.', p), group: 'Their dream',
    when: open('encourage'), bond: 3, limit: 1, run: ({p}) => encourage(p)},
  {id: 'dream-discourage', emoji: '🌧️', name: 'Talk them out of it', group: 'Their dream',
    description: (_, p) => fillPerson('Point out how hard it will be. {They} may give up.', p),
    when: open('discourage'), bond: -4, limit: 1, run: ({l, p}) => talkOutOf(l, p)},
  {id: 'dream-tuition', emoji: '🎓', name: 'Pay for school', group: 'Their dream',
    description: (_, p) => fillPerson(`Cover ${nextSchool(p)!.label} for {first}. {They} would start next year.`, p),
    when: open('tuition', (l, p) => isAdult(l) && nextSchool(p) && p.status !== 'child' && p.status !== 'student' && !p.memories?.some(m => m.startsWith('tuition:'))),
    bond: 8, cost: (_, p) => nextSchool(p)!.tuition, limit: unlimited, run: ({p}) => payTuition(p)},
  {id: 'dream-lend', emoji: '🤝', name: 'Lend them a big sum', group: 'Their dream',
    description: (l, p) => `Lend ${formatMoney(l, wealthStep(p))} to help ${givenOf(p)} get ahead. ${fillPerson('{They} may pay it back, in time.', p)}`,
    when: open('lend', (l, p) => grownUp(l, p) && !owed(p)), bond: 4, cost: (_, p) => wealthStep(p), limit: 1,
    run: ({l, p, cost}) => lendBig(l, p, cost)},
  {id: 'dream-give', emoji: '🎁', name: 'Give them money', group: 'Their dream',
    description: (l, p) => `Give ${formatMoney(l, wealthStep(p))} outright to help ${givenOf(p)} get ahead.`,
    when: open('give', grownUp), bond: 6, cost: (_, p) => wealthStep(p), limit: 1, run: ({l, p, cost}) => giveMoney(l, p, cost)},
  {id: 'dream-introduce-boss', emoji: '🏢', name: 'Introduce them to your boss', group: 'Their dream',
    description: (l, p) => `Get ${givenOf(p)} in the door at ${l.job!.company}.`,
    when: open('introduce-boss', (l, p) => isAdult(l) && canJoinWork(l, p)), bond: 8, limit: unlimited, run: ({l, p}) => joinWork(l, p)},
  {id: 'dream-hire', emoji: '🧑‍💼', name: 'Give them a job', group: 'Their dream',
    description: (l, p) => `Take ${givenOf(p)} on at ${l.business!.name}.`,
    when: open('hire', (l, p) => isAdult(l) && l.business && shopTrackFor(l, p)), bond: 8, limit: unlimited, run: ({l, p}) => hire(l, p)},
  {id: 'dream-coach', emoji: '🏋️', name: 'Coach them', group: 'Their dream',
    description: (l, p) => `Pass on what you know about ${coachSkill(l, p)}.`,
    when: open('coach', coachSkill), bond: 6, limit: 1,
    run: ({l, p}) => {
      const skill = coachSkill(l, p)!
      learn(p, skill, 10)
      remember(p, 'helped')
      return `You spent the year coaching ${givenOf(p)} in ${skill}. ${fillPerson('{They} improved a lot.', p)}`
    }},
  {id: 'dream-promote', emoji: '📢', name: 'Use your name to promote them', group: 'Their dream',
    description: (_, p) => fillPerson('Put your fame behind {first}.', p),
    when: open('promote', (l, p) => {
      const family = aimOf(p)!.family
      return l.fame >= 30 && (family === 'fame' || family === 'craft' || (family === 'career' && starTrack(p)))
    }),
    bond: 6, limit: 1,
    run: ({p}) => {
      nudge(p, 10)
      remember(p, 'boosted')
      remember(p, 'helped')
      return fillPerson('You told everyone who would listen about {first}. Doors that were shut are opening.', p)
    }},
  {id: 'dream-matchmake', emoji: '💘', name: 'Set them up', group: 'Their dream',
    description: (l, p) => `Arrange for ${givenOf(p)} to meet ${givenOf(dateFor(l, p))}.`,
    when: open('matchmake', (l, p) => single(p) && dateFor(l, p)), bond: 3, limit: 1, run: ({l, p}) => setUp(l, p)},
  {id: 'dream-introduce', emoji: '🔗', name: 'Introduce them to someone who can help', group: 'Their dream',
    description: (l, p) => `${givenOf(mostHelpful(l, p)!)} knows the field.`,
    when: open('introduce', (l, p) => mostHelpful(l, p) && l.age >= 5), bond: 3, limit: 1, run: ({l, p}) => connect(l, p)},
  {id: 'dream-sabotage', emoji: '🦹', name: 'Sabotage them', group: 'Their dream',
    description: (_, p) => fillPerson("Quietly get in {first}'s way. If {they} finds out, it will not be forgiven.", p),
    when: open('sabotage'), bond: -1, limit: 1, run: ({l, p}) => sabotage(l, p)},
]
