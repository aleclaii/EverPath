// Interactions that depend on who a person is and what is happening in their life: comforting,
// celebrating, asking about their plans, lending, favors, introductions, confiding and gossip.
import {aims, findMotive} from '../../data/agendas/index.ts'
import {agendaLine, aimOf, confirmAgenda, giveClue} from '../agenda.ts'
import {remember} from '../cast.ts'
import {applyEffects, transfer} from '../effects.ts'
import {owed} from '../loans.ts'
import {givenOf} from '../naming.ts'
import {activePeople} from '../people.ts'
import {formatMoney, isAdult} from '../queries.ts'
import {chance, clamp, roll} from '../random.ts'
import {addTimeline, pronouns} from '../sheet.ts'
import type {Life, Person, Role} from '../types.ts'
import type {Interaction} from './relationships.ts'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const parentFigure = (p: Person) => ['Child', 'Grandchild'].includes(p.role)

/** The closest other person in contact with the player. */
const closestOther = (l: Life, p: Person) =>
  activePeople(l).filter(o => o.id !== p.id).sort((a, b) => b.bond - a.bond || a.id.localeCompare(b.id))[0]

/** Only people from outside the player's family and love life can be matched; relatives and the player's own partners never are. */
const matchable: Role[] = ['Friend', 'Colleague', 'Classmate', 'Clubmate']
const single = (p: Person) => p.age >= 18 && p.love.status === 'single' && matchable.includes(p.role)

/** What a child likes, or a plain line, for someone with no agenda yet. */
function interestLine(p: Person) {
  const aim = aims.find(a => p.interests.includes(a.id))
  return aim
    ? `${givenOf(p)} lit up talking about it: ${aim.clues[0].replace('{first}', givenOf(p)).replaceAll('{they}', pronouns(p).they)}`
    : `${givenOf(p)} talked about this and that, and nothing in particular stood out yet.`
}

function askAboutPlans(l: Life, p: Person): string {
  const first = givenOf(p)
  const open = p.bond >= 70
  if (!p.agenda) return p.age < 14 ? interestLine(p) : `${first} shrugged. There was nothing planned yet.`
  if (p.trait === 'Introverted' && !open) return `${first} kept quiet. Maybe when you know each other better.`
  if (!chance(p.bond / 100)) return `${first} changed the subject. Maybe next time.`
  if (open) {
    const clue = giveClue(l, p)
    if (!p.confirmed) confirmAgenda(l, p)
    return `${first} sat you down and told you everything. ${clue ?? ''} ${agendaLine(p)}`.replace('  ', ' ')
  }
  const clue = giveClue(l, p)!
  return p.confirmed ? `${clue} Now it all makes sense: ${agendaLine(p)}` : clue
}

export function personInteractions(l: Life, p: Person): Interaction[] {
  if (!p.contact) return []
  const first = givenOf(p)
  const pro = pronouns(p)
  const year = l.birthYear + l.age
  const list: Interaction[] = []
  if (p.stats.happiness <= 40) list.push({
    id: 'comfort', emoji: '🫂', name: 'Comfort them', description: `${first} seems down. Sit with ${pro.them}.`, bond: 9, limit: 1,
    run: () => {
      p.stats.happiness = clamp(p.stats.happiness + 8)
      return `You sat with ${first} through a rough patch. ${cap(pro.they)} looked a little lighter after.`
    },
  })
  if (p.news === year) list.push({
    id: 'celebrate', emoji: '🎉', name: 'Celebrate with them', description: `${first} has good news. Share it.`, bond: 9, limit: 1,
    run: () => {
      p.stats.happiness = clamp(p.stats.happiness + 4)
      return `You celebrated ${first}'s good news together.`
    },
  })
  if (p.age < 14 || (p.agenda && !p.confirmed)) list.push({
    id: 'plans', emoji: '🗺️', name: 'Ask about their plans', description: `Find out what ${first} wants out of life.`, bond: 2, limit: 2,
    run: () => askAboutPlans(l, p),
  })
  const parent = parentFigure(p)
  const proud = !!p.agenda && !!findMotive(p.agenda.motive)?.proudOf
  list.push({
    id: 'advice', emoji: '🧭', name: 'Give advice', description: `Share what you have learned.`,
    bond: p.trait === 'Patient' ? 8 : parent && proud ? -6 : 3, limit: 1,
    run: () => {
      if (p.trait === 'Patient') return `${first} listened carefully and thanked you for it.`
      if (parent && proud) return `${first} bristled. Your advice sounded like pressure from a parent.`
      return `${first} nodded politely and took some of it in.`
    },
  })
  if (isAdult(l) && p.age >= 18 && !owed(p)) {
    const amount = Math.max(100, Math.round(l.money * 0.05))
    list.push({
      id: 'lend', emoji: '🤝', name: 'Lend money', description: `Lend ${formatMoney(l, amount)}. ${first} may pay it back, in time.`, bond: 4, cost: amount, limit: 1,
      run: () => {
        // bind() charges the cost, labelled with the action's name, as the loan.
        remember(p, `owes:${amount}`)
        return `You lent ${first} ${formatMoney(l, amount)}.`
      },
    })
  }
  if (l.age >= 14) list.push({
    id: 'favor', emoji: '🙏', name: 'Ask for a favor', description: `${first} may help with money, a lead on work, or a hand.`, bond: 0, limit: 1,
    run: () => {
      if (!chance(p.bond / 110)) {
        p.bond = clamp(p.bond - 3)
        return `${first} couldn't help this time, and it felt a little awkward.`
      }
      if (p.wealth >= 3 && chance(0.5)) {
        const gift = roll(40, 90) * p.wealth
        transfer(l, gift, `Favor from ${first}`)
        return `${first} slipped you ${formatMoney(l, gift)} and wouldn't hear a word about paying it back.`
      }
      if (p.career && !l.job && isAdult(l)) {
        applyEffects(l, {happiness: 3})
        return `${first} mentioned your name to someone hiring at ${pro.their} work. It gives you hope.`
      }
      applyEffects(l, {stress: -4})
      return `${first} dropped everything to give you a hand. It took a weight off your shoulders.`
    },
  })
  const other = closestOther(l, p)
  if (other && l.age >= 5) list.push({
    id: 'introduce', emoji: '🔗', name: 'Introduce them to someone', description: `Bring ${first} and ${givenOf(other)} together.`, bond: 3, limit: 1,
    run: () => {
      const them = givenOf(other)
      if (single(p) && single(other) && chance(0.4)) {
        for (const [a, b] of [[p, other], [other, p]]) {
          a.love = {status: 'dating', partner: b.name}
          remember(a, 'matched')
          addTimeline(a, {age: a.age, emoji: '💞', text: `Met ${b.name} through you and started dating`})
        }
        return `You introduced ${first} and ${them}. It turned into something more: they are dating now.`
      }
      if (chance(0.6)) {
        for (const [a, b] of [[p, other], [other, p]]) addTimeline(a, {age: a.age, emoji: '🤝', text: `Became friends with ${b.name}, whom you introduced`})
        return `You introduced ${first} and ${them}. They hit it off and became friends.`
      }
      return `You introduced ${first} and ${them}. They were polite, and that was all.`
    },
  })
  list.push({
    id: 'invite', emoji: '🍽️', name: 'Invite them out', description: 'A meal or an outing together.', bond: 8, cost: 40,
    run: () => {
      applyEffects(l, {happiness: 2, stress: -2})
      return `You took ${first} out for the afternoon. You both left in a better mood.`
    },
  })
  if (l.age >= 8) {
    const trusted = p.stats.karma >= 45
    list.push({
      id: 'confide', emoji: '🤫', name: 'Confide in them', description: `Share something private with ${first}.`, bond: trusted ? 7 : 0, limit: 1,
      run: () => {
        if (!trusted) {
          remember(p, 'leaked')
          applyEffects(l, {happiness: -3})
          return `You told ${first} something private. Later you heard it had spread.`
        }
        if (p.bond < 60) return `You told ${first} something private. ${cap(pro.they)} kept it safe.`
        const clue = giveClue(l, p)
        const aim = aimOf(p)
        return `You told ${first} something private, and ${pro.they} opened up in return.${clue ? ` ${clue}` : ''}${p.confirmed && aim ? ` ${agendaLine(p)}` : ''}`
      },
    })
  }
  if (l.age >= 13) {
    const target = other
    list.push({
      id: 'gossip', emoji: '🗣️', name: 'Gossip', description: `Trade talk about ${target ? givenOf(target) : 'others'}. Not your proudest habit.`, bond: 6, limit: 1,
      run: () => {
        applyEffects(l, {karma: -2})
        if (!target) return `You and ${first} traded gossip. It felt good, and a little cheap.`
        target.bond = clamp(target.bond - 6)
        return `You and ${first} traded gossip about ${givenOf(target)}. You grew closer, and ${givenOf(target)} would not be happy to hear of it.`
      },
    })
  }
  return list
}
