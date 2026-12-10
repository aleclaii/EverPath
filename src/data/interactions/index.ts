// Every interaction with a person, in the order they are listed on a person's page. Which ones a
// person is offered, and how each lands, is decided in src/sim/interact.ts.
import {dream} from './dream.ts'
import {cutContact, everyday, lifeTalk, lostTouch} from './everyone.ts'
import {family} from './family.ts'
import {partner} from './partner.ts'
import {romance} from './romance.ts'
import {school} from './school.ts'
import type {InteractionEntry} from './types.ts'
import {work} from './work.ts'

export const catalog: readonly InteractionEntry[] = [
  ...work, ...everyday, ...school, ...family, ...partner, ...romance, ...cutContact, ...lifeTalk, ...dream, ...lostTouch,
]
