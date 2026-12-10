// What the player can do with a partner or spouse.
import {cheatOn} from '../../sim/dating.ts'
import {intimacy} from '../../sim/intimacy.ts'
import {partnerRoles} from '../../sim/people.ts'
import {unlimited} from '../../sim/actions/action.ts'
import {from} from './everyone.ts'
import type {InteractionEntry} from './types.ts'

export const partner: InteractionEntry[] = [
  {id: 'marry', emoji: '💍', name: 'Propose marriage', description: 'Ask to build a life together.', group: 'Love life',
    roles: ['Partner'], playerAge: from(18), bond: 3, cost: 100,
    run: ({l, p}) => {
      if (p.bond < 67) return `${p.name} wants more time.`
      p.role = 'Spouse'
      p.marriedAt = l.age
      return `You and ${p.name} got married.`
    }},
  {id: 'split', emoji: '💔', name: (_, p) => p.role === 'Spouse' ? 'Divorce' : 'End the relationship', description: 'Go your separate ways.',
    group: 'Love life', roles: partnerRoles, bond: -23, limit: unlimited,
    run: ({p}) => {
      p.role = 'Former partner'
      return `You and ${p.name} ended your relationship.`
    }},
  {id: 'affair', emoji: '🤫', name: 'Have an affair', description: 'A thrill now, and an even chance that it comes out.', group: 'Love life',
    roles: partnerRoles, playerAge: from(18), bond: 0,
    run: ({l, p}) => cheatOn(l, p) ? `${p.name} found out about your affair. Your bond is now ${p.bond}%.` : `You kept your affair secret from ${p.name}. For now.`},
  {id: 'make-love', emoji: '💞', name: 'Make love', description: 'A quiet, close night together.', group: 'Love life',
    roles: partnerRoles, playerAge: from(18), personAge: from(18), bond: 0,
    run: ({l, p}) => intimacy(l, p, 'partner')},
]
