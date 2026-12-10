// Interactions that depend on who a person is and what is happening in their life: comforting,
// celebrating, asking about their plans, lending, favors, introductions, confiding, gossip and squabbles.
import {aims, findMotive, type HelpId} from '../../data/agendas/index.ts'
import {schools, tracks, type Track} from '../../data/careers.ts'
import {agendaLine, agendaStage, aimOf, confirmAgenda, drawAgenda, fillPerson, giveClue, nudge, parentTracksFor, redraw} from '../agenda.ts'
import {remember} from '../cast.ts'
import {applyEffects, transfer} from '../effects.ts'
import {physicalChance, squabble} from '../fights.ts'
import {owed} from '../loans.ts'
import {givenOf} from '../naming.ts'
import {activePeople, partnerRoles} from '../people.ts'
import {closeRoles, learn, qualifies} from '../peopleYear.ts'
import {formatMoney, isAdult} from '../queries.ts'
import {chance, clamp, roll} from '../random.ts'
import {addTimeline, giveCareer, pronouns} from '../sheet.ts'
import type {Life, Person, Role, Skill} from '../types.ts'
import {unlimited} from './action.ts'
import type {Interaction} from './relationships.ts'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const parentFigure = (p: Person) => ['Child', 'Grandchild'].includes(p.role)

/** The closest other person in contact with the player. */
const closestOther = (l: Life, p: Person) =>
  activePeople(l).filter(o => o.id !== p.id).sort((a, b) => b.bond - a.bond || a.id.localeCompare(b.id))[0]

/**
 * Someone worth introducing them to: a stranger, never a relative of a relative (the player's family are
 * relatives of each other) and never someone from the same class, club or work. Children meet children
 * within a few years of their age; adults meet adults within about ten. The closest bond first.
 */
export function introductionFor(l: Life, p: Person): Person | undefined {
  const gap = p.age < 18 ? 3 : 10
  const fits = (o: Person) => o.id !== p.id
    && !(closeRoles.includes(p.role) && closeRoles.includes(o.role))
    && !p.groups?.some(g => o.groups?.includes(g))
    && (p.age < 18) === (o.age < 18) && Math.abs(o.age - p.age) <= gap
  return activePeople(l).filter(fits).sort((a, b) => b.bond - a.bond || a.id.localeCompare(b.id))[0]
}

/** Only people from outside the player's family and love life can be matched; relatives and the player's own partners never are. */
const matchable: Role[] = ['Friend', 'Colleague', 'Classmate', 'Clubmate']
const single = (p: Person) => p.age >= 18 && p.love.status === 'single' && matchable.includes(p.role)

/** What a child likes, or a plain line, for someone with no agenda yet. */
function interestLine(p: Person) {
  const aim = aims.find(a => p.interests.includes(a.id))
  return aim
    ? `${givenOf(p)} lit up talking about it: ${fillPerson(aim.clues[0], p)}`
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
  // Little ones can't hold most of these: talk from about 5, rumours and secrets from 10, favors and loans from 16.
  const talks = p.age >= 5
  if (talks && p.stats.happiness <= 40) list.push({
    id: 'comfort', emoji: '🫂', name: 'Comfort them', description: `${first} seems down. Sit with ${pro.them}.`, bond: 9, limit: 1,
    run: () => {
      p.stats.happiness = clamp(p.stats.happiness + 8)
      return `You sat with ${first} through a rough patch. ${cap(pro.they)} looked a little lighter after.`
    },
  })
  if (talks && p.news === year) list.push({
    id: 'celebrate', emoji: '🎉', name: 'Celebrate with them', description: `${first} has good news. Share it.`, bond: 9, limit: 1,
    run: () => {
      p.stats.happiness = clamp(p.stats.happiness + 4)
      return `You celebrated ${first}'s good news together.`
    },
  })
  if (talks && (p.age < 14 || (p.agenda && !p.confirmed))) list.push({
    id: 'plans', emoji: '🗺️', name: 'Ask about their plans', description: `Find out what ${first} wants out of life.`, bond: 2, limit: 2,
    run: () => askAboutPlans(l, p),
  })
  const parent = parentFigure(p)
  const proud = !!p.agenda && !!findMotive(p.agenda.motive)?.proudOf
  if (talks) list.push({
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
  if (l.age >= 14 && p.age >= 16) list.push({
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
  const other = introductionFor(l, p)
  if (other && talks && l.age >= 5) list.push({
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
  if (l.age >= 8 && p.age >= 10) {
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
  if (l.age >= 13 && p.age >= 10) {
    const target = closestOther(l, p)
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
  // Picking a fight is harsher on the bond than Argue and may turn physical (fights.ts). Two a year, whoever with.
  if (l.age >= 5 && talks) list.push({
    id: 'squabble', emoji: '🥊', name: 'Squabble',
    description: `Pick a fight with ${first}. ${physicalChance(l, p) ? 'It could come to blows.' : 'It will stay a war of words.'}`,
    bond: -18, limit: 2, key: 'squabble',
    run: () => squabble(l, p).text,
  })
  return list
}

// ── Helping and hindering a dream ───────────────────────────────────────

const GROUP = 'Their dream'

/** The most a year of work pays at the top of the aim's careers (all careers when it names none): a level of wealth costs a fifth of it. */
function wealthStep(p: Person): number {
  const named = aimOf(p)?.steer.tracks ?? []
  const pool = tracks.filter(t => named.includes(t.name))
  const tops = (pool.length ? pool : tracks).map(t => t.top)
  return Math.round(Math.max(...tops) * 0.2)
}

/** The player's best skill (60 or more) that the aim's steer names. */
function coachSkill(l: Life, p: Person): Skill | undefined {
  const named = aimOf(p)?.steer.skills ?? []
  return named.filter(s => (l.skills[s] ?? 0) >= 60).sort((a, b) => (l.skills[b] ?? 0) - (l.skills[a] ?? 0))[0]
}

/** The person who can do most for this dream: a career or dream like theirs, then the closest bond. */
function mostHelpful(l: Life, p: Person): Person | undefined {
  const aim = aimOf(p)
  const score = (o: Person) => {
    const theirs = aimOf(o)
    return (o.career && aim?.steer.tracks?.includes(o.career.track) ? 3 : 0) + (theirs && theirs.family === aim?.family ? 1 : 0)
  }
  return activePeople(l).filter(o => o.id !== p.id && o.age >= 18)
    .sort((a, b) => score(b) - score(a) || b.bond - a.bond || a.id.localeCompare(b.id))[0]
}

const starTrack = (p: Person) => !!aimOf(p)?.steer.tracks?.some(n => tracks.find(t => t.name === n)?.fame)

/** The work a shop offers: what suits their dream among the shop jobs they qualify for. */
const shopTracks = ['Hospitality', 'Business']
function businessTrack(p: Person): Track | undefined {
  const open = tracks.filter(t => shopTracks.includes(t.name) && qualifies(p, t))
  return open.find(t => aimOf(p)?.steer.tracks?.includes(t.name)) ?? open[0]
}

/** What the player can do for or against a confirmed dream. Each is listed only where it applies now. */
export function dreamInteractions(l: Life, p: Person): Interaction[] {
  const aim = aimOf(p)
  // Once the dream is reached there is nothing left to help or hinder.
  if (!p.contact || !p.confirmed || !p.agenda || !aim || agendaStage(p, l) >= 3) return []
  const first = givenOf(p)
  const pro = pronouns(p)
  const adult = isAdult(l)
  const patient = p.trait === 'Patient' ? 1.5 : 1
  const list: Interaction[] = []
  const offer = (help: HelpId, i: Omit<Interaction, 'id' | 'group'>) => {
    if (aim.help.includes(help)) list.push({...i, id: 'dream-' + help, group: GROUP})
  }
  const helped = () => remember(p, 'helped')
  const hindered = () => remember(p, 'hindered')

  offer('encourage', {
    emoji: '📣', name: 'Cheer them on', description: `Tell ${first} to keep going.`, bond: 3, limit: 1,
    run: () => {
      nudge(p, Math.round(15 * patient))
      helped()
      return `You told ${first} to keep going. ${cap(pro.they)} stood a little taller.`
    },
  })
  offer('discourage', {
    emoji: '🌧️', name: 'Talk them out of it', description: `Point out how hard it will be. ${cap(pro.they)} may give up.`, bond: -4, limit: 1,
    run: () => {
      nudge(p, -Math.round(20 * patient))
      hindered()
      p.stats.happiness = clamp(p.stats.happiness - 5)
      p.stats.discipline = clamp(p.stats.discipline + 3)
      if (!chance(0.3)) return `You laid out every reason it might not work. ${first} went quiet, and seemed less sure.`
      // They settle on a steadier dream than the old one where they can.
      const risk = aim.steer.risk ?? 30
      redraw(l, p, 'Someone talked sense into them.')
      for (let n = 0; n < 4 && (aimOf(p)?.steer.risk ?? 30) > risk; n++) p.agenda = drawAgenda(p, parentTracksFor(l, p))
      return `You talked ${first} out of it. ${cap(pro.they)} let the old dream go, and has started looking for something steadier.`
    },
  })
  const school = schools.find(s => s.after === p.degree)
  if (adult && school && p.status !== 'child' && p.status !== 'student' && !p.memories?.some(m => m.startsWith('tuition:'))) offer('tuition', {
    emoji: '🎓', name: 'Pay for school', description: `Cover ${school.label} for ${first}. ${cap(pro.they)} would start next year.`, bond: 8, cost: school.tuition, limit: unlimited,
    run: () => {
      remember(p, 'tuition:' + school.stage)
      helped()
      return `You paid ${first}'s way through ${school.label}. ${cap(pro.they)} will start next year.`
    },
  })
  const step = wealthStep(p)
  if (adult && p.age >= 18 && p.wealth < 5 && !owed(p)) offer('lend', {
    emoji: '🤝', name: 'Lend them a big sum', description: `Lend ${formatMoney(l, step)} to help ${first} get ahead. ${cap(pro.they)} may pay it back, in time.`, bond: 4, cost: step, limit: 1,
    run: () => {
      if (p.trait === 'Ambitious' && chance(0.5)) {
        transfer(l, step, `Loan declined by ${first}`)
        return `${first} turned the loan down. ${cap(pro.they)} wants to do it ${pro.their} own way.`
      }
      remember(p, `owes:${step}`)
      helped()
      if (p.trait === 'Impulsive') return `You lent ${first} ${formatMoney(l, step)}. It was gone within weeks, and nothing much had changed.`
      p.wealth = Math.min(5, p.wealth + 1)
      return `You lent ${first} ${formatMoney(l, step)}. It made a real difference to ${pro.their} life.`
    },
  })
  if (adult && p.age >= 18 && p.wealth < 5) offer('give', {
    emoji: '🎁', name: 'Give them money', description: `Give ${formatMoney(l, step)} outright to help ${first} get ahead.`, bond: 6, cost: step, limit: 1,
    run: () => {
      if (p.trait === 'Ambitious' && chance(0.5)) {
        transfer(l, step, `Gift declined by ${first}`)
        return `${first} would not take a gift. ${cap(pro.they)} wants to earn it.`
      }
      p.wealth = Math.min(5, p.wealth + 1)
      helped()
      return `You gave ${first} ${formatMoney(l, step)}, no strings attached. It made a real difference to ${pro.their} life.`
    },
  })
  const jobTrack = l.job?.track
  const jobFound = jobTrack ? tracks.find(t => t.name === jobTrack) : undefined
  if (adult && jobFound && aim.steer.tracks?.includes(jobFound.name) && !p.groups?.includes('work') && p.age >= 18 && matchable.includes(p.role) && (!p.career || p.career.track === jobFound.name) && qualifies(p, jobFound)) offer('introduce-boss', {
    emoji: '🏢', name: 'Introduce them to your boss', description: `Get ${first} in the door at ${l.job!.company}.`, bond: 8, limit: unlimited,
    run: () => {
      giveCareer(p, l.job!.track, p.career?.level ?? 0)
      p.role = 'Colleague'
      p.groups = [...(p.groups ?? []), 'work']
      helped()
      addTimeline(p, {age: p.age, emoji: '🏢', text: `Joined ${l.job!.company} through you`})
      return `You put in a word with your boss, and ${first} joined you at ${l.job!.company} as ${p.occupation.toLowerCase()}.`
    },
  })
  const shopTrack = l.business && !p.groups?.includes('work') && !p.memories?.includes('hiredByYou') && p.age >= 18 && !partnerRoles.includes(p.role) ? businessTrack(p) : undefined
  if (adult && l.business && shopTrack) offer('hire', {
    emoji: '🧑‍💼', name: 'Give them a job', description: `Take ${first} on at ${l.business.name}.`, bond: 8, limit: unlimited,
    run: () => {
      // They work for the player's business, not the player's employer: no place on the job team, and they go on with their own working life.
      giveCareer(p, shopTrack.name, 0)
      remember(p, 'hiredByYou')
      p.wealth = Math.min(5, p.wealth + 1)
      l.business!.staff++
      helped()
      addTimeline(p, {age: p.age, emoji: '🧑‍💼', text: `Took a job at ${l.business!.name}`})
      return `${first} joined ${l.business!.name}. The pay is steady, and ${pro.they} is grateful.`
    },
  })
  const skill = coachSkill(l, p)
  if (skill) offer('coach', {
    emoji: '🏋️', name: 'Coach them', description: `Pass on what you know about ${skill}.`, bond: 6, limit: 1,
    run: () => {
      learn(p, skill, 10)
      helped()
      return `You spent the year coaching ${first} in ${skill}. ${cap(pro.they)} improved a lot.`
    },
  })
  if (l.fame >= 30 && (aim.family === 'fame' || aim.family === 'craft' || (aim.family === 'career' && starTrack(p)))) offer('promote', {
    emoji: '📢', name: 'Use your name to promote them', description: `Put your fame behind ${first}.`, bond: 6, limit: 1,
    run: () => {
      nudge(p, 10)
      remember(p, 'boosted')
      helped()
      return `You told everyone who would listen about ${first}. Doors that were shut are opening.`
    },
  })
  const dates = activePeople(l).filter(o => o.id !== p.id && single(o) && Math.abs(o.age - p.age) <= 10).sort((a, b) => b.bond - a.bond || a.id.localeCompare(b.id))[0]
  if (single(p) && dates) offer('matchmake', {
    emoji: '💘', name: 'Set them up', description: `Arrange for ${first} to meet ${givenOf(dates)}.`, bond: 3, limit: 1,
    run: () => {
      const them = givenOf(dates)
      helped()
      if (!chance(0.5)) return `You set ${first} up with ${them}. It was a pleasant evening, and nothing came of it.`
      for (const [a, b] of [[p, dates], [dates, p]]) {
        a.love = {status: 'dating', partner: b.name}
        remember(a, 'matched')
        addTimeline(a, {age: a.age, emoji: '💞', text: `Met ${b.name} through you and started dating`})
      }
      return `You set ${first} up with ${them}. They hit it off, and they are dating now.`
    },
  })
  const connection = mostHelpful(l, p)
  if (connection && l.age >= 5) offer('introduce', {
    emoji: '🔗', name: 'Introduce them to someone who can help', description: `${givenOf(connection)} knows the field.`, bond: 3, limit: 1,
    run: () => {
      const them = givenOf(connection)
      helped()
      if (!chance(0.6)) return `You introduced ${first} to ${them}. It was polite, and that was all.`
      nudge(p, 8)
      p.agenda!.progress = clamp(p.agenda!.progress + 6)
      addTimeline(p, {age: p.age, emoji: '🔗', text: `Was introduced to ${connection.name}, who helped`})
      return `You introduced ${first} to ${them}. ${cap(pro.they)} came away with advice and a new lead.`
    },
  })
  offer('sabotage', {
    emoji: '🦹', name: 'Sabotage them', description: `Quietly get in ${first}'s way. If ${pro.they} finds out, it will not be forgiven.`, bond: -1, limit: 1,
    run: () => {
      nudge(p, -25)
      remember(p, 'sabotaged')
      hindered()
      applyEffects(l, {karma: -6})
      if (!chance(0.3)) return `You quietly made things harder for ${first}. ${cap(pro.they)} has no idea it was you.`
      remember(p, 'betrayed')
      p.bond = clamp(p.bond - 30)
      return `You quietly made things harder for ${first}, but ${pro.they} found out it was you. ${cap(pro.they)} will not forget.`
    },
  })
  return list
}
