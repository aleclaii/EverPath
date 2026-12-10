// Rules behind the interaction catalog (src/data/interactions/): who a person can be introduced to,
// what they say about their plans, and the longer effects of favors, confiding, pitches and helping
// or hindering a dream. Each entry in the catalog calls these; none of them builds a list.
import type {HelpId} from '../../data/agendas/index.ts'
import {aims, findMotive} from '../../data/agendas/index.ts'
import type {Band, Ctx} from '../../data/interactions/types.ts'
import {schools, tracks, type Track} from '../../data/careers.ts'
import {agendaLine, agendaStage, aimOf, confirmAgenda, drawAgenda, fillPerson, giveClue, nudge, parentTracksFor, redraw} from '../agenda.ts'
import {forget, remember} from '../cast.ts'
import {startDating} from '../dating.ts'
import {applyEffects, transfer} from '../effects.ts'
import {givenOf} from '../naming.ts'
import {activePeople, asParent, kin, partnerRoles} from '../people.ts'
import {closeRoles, learn, qualifies} from '../peopleYear.ts'
import {formatMoney, isAdult} from '../queries.ts'
import {chance, clamp, pick, roll} from '../random.ts'
import {addTimeline, giveCareer, pronouns} from '../sheet.ts'
import type {Life, Person, Role, Skill} from '../types.ts'

/** The card text for the band an interaction landed in. */
export const say = (texts: Record<Band, string>, c: Ctx) => fillPerson(texts[c.band!], c.p)

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** Someone the player raised or helped raise, who may hear advice as a parent's pressure. */
export const parentFigure = (p: Person) => ['Child', 'Grandchild'].includes(p.role)

/** The skill the player is best at, if any. */
export function bestSkill(l: Life): Skill | undefined {
  const skills = Object.entries(l.skills) as [Skill, number][]
  return skills.sort((a, b) => b[1] - a[1])[0]?.[0]
}

/** Teach a child some of the player's best skill, as much as the moment allowed (nothing, if it went badly). */
export function teachSkill(l: Life, p: Person, strength: number): string {
  const skill = bestSkill(l)!
  learn(p, skill, Math.max(0, Math.round(6 * strength)))
  return `You showed ${givenOf(p)} a little ${skill}.`
}

/** Timeline entries that are losses, not fond stories: deaths, break-ups, illness, lost work or savings, given-up hopes. */
const lossEmoji = ['🕊️', '💔', '🤒', '📦', '📉', '⌛']
const lossWords = /\b(lost|died|passed away|divorced|broke up|left you|ill|laid off|let go|gave up)\b/i

/** How a story ends, by what it was about. */
const closings: Record<string, (they: string) => string> = {
  '💍': they => `${they} smiled at the memory.`,
  '💞': they => `${they} smiled at the memory.`,
  '👶': they => `${they} said the world was a different place back then.`,
  '🎓': they => `${they} made it sound like another lifetime.`,
  '🎒': they => `${they} made it sound like another lifetime.`,
  '💼': they => `${they} said the work had been hard, and good.`,
  '📈': they => `${they} still sounded a little proud.`,
}

/**
 * A fond story from before the player was born, retold the way they would tell it: never a loss,
 * and their birth only when there is nothing else. Undefined when nothing fits.
 */
export function oldStory(l: Life, p: Person): string | undefined {
  const born = p.age - l.age
  const fits = p.timeline.filter(e => e.age < born && !lossEmoji.includes(e.emoji) && !lossWords.test(e.text))
  const stories = fits.filter(e => e.age > 0)
  const told = stories.length ? pick(stories) : fits[0]
  if (!told) return undefined
  const when = told.age === 0 ? '' : `, at ${told.age}`
  const closing = (closings[told.emoji] ?? (they => `${they} told it as if it were yesterday.`))(cap(pronouns(p).they))
  return `${givenOf(p)} told you about the old days. ${told.text}${when}. ${closing}`
}

/** The closest other person in contact with the player. */
export const closestOther = (l: Life, p: Person) =>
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
export const matchable: Role[] = ['Friend', 'Colleague', 'Classmate', 'Clubmate']
export const single = (p: Person) => p.age >= 18 && p.love.status === 'single' && matchable.includes(p.role)

/** What a child likes, or a plain line, for someone with no agenda yet. */
export function interestLine(p: Person) {
  const aim = aims.find(a => p.interests.includes(a.id))
  return aim
    ? `${givenOf(p)} lit up talking about it: ${fillPerson(aim.clues[0], p)}`
    : `${givenOf(p)} talked about this and that, and nothing in particular stood out yet.`
}

/** What they say about their plans: a poor conversation (the low band) gets nothing, a good one a clue, and a very warm one the whole story. */
export function askAboutPlans(l: Life, p: Person, band: Band): string {
  const first = givenOf(p)
  const open = p.bond >= 70
  if (!p.agenda) return p.age < 14 ? interestLine(p) : `${first} shrugged. There was nothing planned yet.`
  if (p.trait === 'Introverted' && !open) return `${first} kept quiet. Maybe when you know each other better.`
  if (band === 'low') return `${first} changed the subject. Maybe next time.`
  if (open) {
    const clue = giveClue(l, p)
    if (!p.confirmed) confirmAgenda(l, p)
    return `${first} sat you down and told you everything. ${clue ?? ''} ${agendaLine(p)}`.replace('  ', ' ')
  }
  const clue = giveClue(l, p)!
  return p.confirmed ? `${clue} Now it all makes sense: ${agendaLine(p)}` : clue
}

/** A dream they hold and are proud of, which makes a parent's advice sound like pressure. */
export const proudDream = (p: Person) => !!p.agenda && !!findMotive(p.agenda.motive)?.proudOf

/** A small loan: a twentieth of the player's money, at least 100. */
export const loanAmount = (l: Life) => Math.max(100, Math.round(l.money * 0.05))

export function askFavor(l: Life, p: Person, band: Band): string {
  const first = givenOf(p)
  if (band === 'low') {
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
    return `${first} mentioned your name to someone hiring at ${pronouns(p).their} work. It gives you hope.`
  }
  applyEffects(l, {stress: -4})
  return `${first} dropped everything to give you a hand. It took a weight off your shoulders.`
}

/** Two people who start dating through the player. */
function match(a: Person, b: Person) {
  for (const [x, y] of [[a, b], [b, a]]) {
    x.love = {status: 'dating', partner: y.name}
    remember(x, 'matched')
    addTimeline(x, {age: x.age, emoji: '💞', text: `Met ${y.name} through you and started dating`})
  }
}

export function introduce(l: Life, p: Person): string {
  const other = introductionFor(l, p)!
  const first = givenOf(p)
  const them = givenOf(other)
  if (single(p) && single(other) && chance(0.4)) {
    match(p, other)
    return `You introduced ${first} and ${them}. It turned into something more: they are dating now.`
  }
  if (chance(0.6)) {
    for (const [a, b] of [[p, other], [other, p]]) addTimeline(a, {age: a.age, emoji: '🤝', text: `Became friends with ${b.name}, whom you introduced`})
    return `You introduced ${first} and ${them}. They hit it off and became friends.`
  }
  return `You introduced ${first} and ${them}. They were polite, and that was all.`
}

/** Whether a secret is safe with them. */
export const trusted = (p: Person) => p.stats.karma >= 45

/** A poor moment leaks the secret if they can't keep one, else leaves it kept but awkward; a good one earns their trust back. */
export function confide(l: Life, p: Person, band: Band): string {
  const first = givenOf(p)
  const pro = pronouns(p)
  if (band === 'low') {
    if (trusted(p)) return `You told ${first} something private. ${cap(pro.they)} kept it, but it felt awkward afterwards.`
    remember(p, 'leaked')
    applyEffects(l, {happiness: -3})
    return `You told ${first} something private. Later you heard it had spread.`
  }
  if (band === 'middle' || p.bond < 60) return `You told ${first} something private. ${cap(pro.they)} kept it safe.`
  const clue = giveClue(l, p)
  const aim = aimOf(p)
  return `You told ${first} something private, and ${pro.they} opened up in return.${clue ? ` ${clue}` : ''}${p.confirmed && aim ? ` ${agendaLine(p)}` : ''}`
}

/** Talk that goes badly gets back to the one you talked about. */
export function gossip(l: Life, p: Person, band: Band): string {
  const first = givenOf(p)
  const target = closestOther(l, p)
  if (!target) return `You and ${first} traded gossip. It felt good, and a little cheap.`
  if (band !== 'low') return `You and ${first} traded gossip about ${givenOf(target)}. You grew closer, and it went no further.`
  target.bond = clamp(target.bond - 6)
  return `You and ${first} traded gossip about ${givenOf(target)}. It did not land well, and word got back to ${givenOf(target)}.`
}

// ── Helping and hindering a dream ───────────────────────────────────────

/** Whether the player can still do this for their dream: confirmed, not yet reached, and a kind of help the aim takes. */
export function dreamOpen(l: Life, p: Person, help: HelpId): boolean {
  const aim = aimOf(p)
  // Once the dream is reached there is nothing left to help or hinder.
  return !!p.confirmed && !!p.agenda && !!aim && agendaStage(p, l) < 3 && aim.help.includes(help)
}

/** The most a year of work pays at the top of the aim's careers (all careers when it names none): a level of wealth costs a fifth of it. */
export function wealthStep(p: Person): number {
  const named = aimOf(p)?.steer.tracks ?? []
  const pool = tracks.filter(t => named.includes(t.name))
  const tops = (pool.length ? pool : tracks).map(t => t.top)
  return Math.round(Math.max(...tops) * 0.2)
}

/** The player's best skill (60 or more) that the aim's steer names. */
export function coachSkill(l: Life, p: Person): Skill | undefined {
  const named = aimOf(p)?.steer.skills ?? []
  return named.filter(s => (l.skills[s] ?? 0) >= 60).sort((a, b) => (l.skills[b] ?? 0) - (l.skills[a] ?? 0))[0]
}

/** The person who can do most for this dream: a career or dream like theirs, then the closest bond. */
export function mostHelpful(l: Life, p: Person): Person | undefined {
  const aim = aimOf(p)
  const score = (o: Person) => {
    const theirs = aimOf(o)
    return (o.career && aim?.steer.tracks?.includes(o.career.track) ? 3 : 0) + (theirs && theirs.family === aim?.family ? 1 : 0)
  }
  return activePeople(l).filter(o => o.id !== p.id && o.age >= 18)
    .sort((a, b) => score(b) - score(a) || b.bond - a.bond || a.id.localeCompare(b.id))[0]
}

export const starTrack = (p: Person) => !!aimOf(p)?.steer.tracks?.some(n => tracks.find(t => t.name === n)?.fame)

/** The school they would go on to next. */
export const nextSchool = (p: Person) => schools.find(s => s.after === p.degree)

/** The work a shop offers: what suits their dream among the shop jobs they qualify for. */
const shopTracks = ['Hospitality', 'Business']
export function businessTrack(p: Person): Track | undefined {
  const open = tracks.filter(t => shopTracks.includes(t.name) && qualifies(p, t))
  return open.find(t => aimOf(p)?.steer.tracks?.includes(t.name)) ?? open[0]
}

/** The job the player's business can give them, if it can take them on. */
export const shopTrackFor = (l: Life, p: Person) =>
  l.business && !p.groups?.includes('work') && !p.memories?.includes('hiredByYou') && p.age >= 18 && !partnerRoles.includes(p.role) ? businessTrack(p) : undefined

/** The single person nearest their age who could be set up with them. */
export const dateFor = (l: Life, p: Person) =>
  activePeople(l).filter(o => o.id !== p.id && single(o) && Math.abs(o.age - p.age) <= 10).sort((a, b) => b.bond - a.bond || a.id.localeCompare(b.id))[0]

/** Whether they could join the player at work: their dream is in the player's field and they qualify for it. */
export function canJoinWork(l: Life, p: Person): boolean {
  const jobTrack = l.job?.track
  const jobFound = jobTrack ? tracks.find(t => t.name === jobTrack) : undefined
  return !!jobFound && !!aimOf(p)?.steer.tracks?.includes(jobFound.name) && !p.groups?.includes('work') && p.age >= 18
    && matchable.includes(p.role) && (!p.career || p.career.track === jobFound.name) && qualifies(p, jobFound)
}

export function encourage(p: Person): string {
  nudge(p, Math.round(15 * (p.trait === 'Patient' ? 1.5 : 1)))
  remember(p, 'helped')
  return fillPerson('You told {first} to keep going. {They} stood a little taller.', p)
}

export function talkOutOf(l: Life, p: Person): string {
  const aim = aimOf(p)!
  const first = givenOf(p)
  nudge(p, -Math.round(20 * (p.trait === 'Patient' ? 1.5 : 1)))
  remember(p, 'hindered')
  p.stats.happiness = clamp(p.stats.happiness - 5)
  p.stats.discipline = clamp(p.stats.discipline + 3)
  if (!chance(0.3)) return `You laid out every reason it might not work. ${first} went quiet, and seemed less sure.`
  // They settle on a steadier dream than the old one where they can.
  const risk = aim.steer.risk ?? 30
  redraw(l, p, 'Someone talked sense into them.')
  for (let n = 0; n < 4 && (aimOf(p)?.steer.risk ?? 30) > risk; n++) p.agenda = drawAgenda(p, parentTracksFor(l, p))
  return `You talked ${first} out of it. ${cap(pronouns(p).they)} let the old dream go, and has started looking for something steadier.`
}

export function payTuition(p: Person): string {
  const school = nextSchool(p)!
  remember(p, 'tuition:' + school.stage)
  remember(p, 'helped')
  return `You paid ${givenOf(p)}'s way through ${school.label}. ${cap(pronouns(p).they)} will start next year.`
}

/** A big loan toward their dream. An ambitious person may turn it down; an impulsive one may waste it. */
export function lendBig(l: Life, p: Person, amount: number): string {
  const first = givenOf(p)
  const pro = pronouns(p)
  if (p.trait === 'Ambitious' && chance(0.5)) {
    transfer(l, amount, `Loan declined by ${first}`)
    return `${first} turned the loan down. ${cap(pro.they)} wants to do it ${pro.their} own way.`
  }
  remember(p, `owes:${amount}`)
  remember(p, 'helped')
  if (p.trait === 'Impulsive') return `You lent ${first} ${formatMoney(l, amount)}. It was gone within weeks, and nothing much had changed.`
  p.wealth = Math.min(5, p.wealth + 1)
  return `You lent ${first} ${formatMoney(l, amount)}. It made a real difference to ${pro.their} life.`
}

export function giveMoney(l: Life, p: Person, amount: number): string {
  const first = givenOf(p)
  const pro = pronouns(p)
  if (p.trait === 'Ambitious' && chance(0.5)) {
    transfer(l, amount, `Gift declined by ${first}`)
    return `${first} would not take a gift. ${cap(pro.they)} wants to earn it.`
  }
  p.wealth = Math.min(5, p.wealth + 1)
  remember(p, 'helped')
  return `You gave ${first} ${formatMoney(l, amount)}, no strings attached. It made a real difference to ${pro.their} life.`
}

export function joinWork(l: Life, p: Person): string {
  const job = l.job!
  giveCareer(p, job.track, p.career?.level ?? 0)
  p.role = 'Colleague'
  p.groups = [...(p.groups ?? []), 'work']
  remember(p, 'helped')
  addTimeline(p, {age: p.age, emoji: '🏢', text: `Joined ${job.company} through you`})
  return `You put in a word with your boss, and ${givenOf(p)} joined you at ${job.company} as ${p.occupation.toLowerCase()}.`
}

export function hire(l: Life, p: Person): string {
  const business = l.business!
  // They work for the player's business, not the player's employer: no place on the job team, and they go on with their own working life.
  giveCareer(p, shopTrackFor(l, p)!.name, 0)
  remember(p, 'hiredByYou')
  p.wealth = Math.min(5, p.wealth + 1)
  business.staff++
  remember(p, 'helped')
  addTimeline(p, {age: p.age, emoji: '🧑‍💼', text: `Took a job at ${business.name}`})
  return `${givenOf(p)} joined ${business.name}. The pay is steady, and ${pronouns(p).they} is grateful.`
}

export function setUp(l: Life, p: Person): string {
  const dates = dateFor(l, p)!
  const first = givenOf(p)
  const them = givenOf(dates)
  remember(p, 'helped')
  if (!chance(0.5)) return `You set ${first} up with ${them}. It was a pleasant evening, and nothing came of it.`
  match(p, dates)
  return `You set ${first} up with ${them}. They hit it off, and they are dating now.`
}

export function connect(l: Life, p: Person): string {
  const connection = mostHelpful(l, p)!
  const first = givenOf(p)
  const them = givenOf(connection)
  remember(p, 'helped')
  if (!chance(0.6)) return `You introduced ${first} to ${them}. It was polite, and that was all.`
  nudge(p, 8)
  p.agenda!.progress = clamp(p.agenda!.progress + 6)
  addTimeline(p, {age: p.age, emoji: '🔗', text: `Was introduced to ${connection.name}, who helped`})
  return `You introduced ${first} to ${them}. ${cap(pronouns(p).they)} came away with advice and a new lead.`
}

export function sabotage(l: Life, p: Person): string {
  nudge(p, -25)
  remember(p, 'sabotaged')
  remember(p, 'hindered')
  applyEffects(l, {karma: -6})
  if (!chance(0.3)) return fillPerson('You quietly made things harder for {first}. {They} has no idea it was you.', p)
  remember(p, 'betrayed')
  p.bond = clamp(p.bond - 30)
  return fillPerson('You quietly made things harder for {first}, but {they} found out it was you. {They} will not forget.', p)
}

/** The wedding: a partner becomes a spouse, today. */
function wed(l: Life, p: Person) {
  p.role = 'Spouse'
  p.marriedAt = l.age
  p.love = {status: 'married', partner: l.name}
}

export const weddingCost = 100
export const babyCost = 200

/** Asking someone to marry you. The wedding is paid for only when they say yes. */
export function propose(c: Ctx): string {
  const {l, p, band} = c
  const first = givenOf(p)
  if (band === 'high') {
    wed(l, p)
    transfer(l, -weddingCost, 'Wedding')
    return `${first} said yes before you finished asking. You were married, and the wedding cost ${formatMoney(l, weddingCost)}.`
  }
  if (band === 'middle') return `${first} was touched, but not yet. ${cap(pronouns(p).they)} asked for a little more time.`
  p.bond = clamp(p.bond - 8)
  remember(p, 'turnedDown')
  return `${first} turned you down gently, and it hurt you both. ${cap(pronouns(p).they)} will remember it.`
}

/** Running off to marry: no cost, and only for the bold. */
export function elope(c: Ctx): string {
  const {l, p, band} = c
  const first = givenOf(p)
  if (band === 'high') {
    wed(l, p)
    return `You and ${first} slipped away and married on the spot, with no guests and no bill.`
  }
  if (band === 'middle') return `${first} laughed, and said ${pronouns(p).they} would rather not run off just yet.`
  p.bond = clamp(p.bond - 5)
  return `${first} thought you were not serious, and was a little stung.`
}

/** Talking about children: a baby on a yes. */
export function talkBabies(c: Ctx): string {
  const {l, p, band} = c
  const first = givenOf(p)
  if (band === 'high') {
    transfer(l, -babyCost, 'A new baby')
    const baby = kin(l, 'Child', 0, [asParent(l), p])
    l.family.push(baby)
    applyEffects(l, {happiness: 9, stress: 5})
    return `You and ${first} welcomed ${baby.name} into the family.`
  }
  if (band === 'middle') return `You and ${first} talked it over. You both want the same thing, but not yet.`
  p.bond = clamp(p.bond - 6)
  return `You and ${first} saw the idea of children differently, and the talk ended in a long silence.`
}

/** Looking through their phone: a clue about what they want, or trouble. */
export function snoop(c: Ctx): string {
  const {l, p, band} = c
  const first = givenOf(p)
  if (band === 'high') {
    const clue = giveClue(l, p)
    return clue
      ? `You looked through ${first}'s phone and were not caught. ${clue}`
      : `You looked through ${first}'s phone and were not caught. Nothing there explained it, but ${pronouns(p).they} keeps a few things private.`
  }
  if (band === 'middle') return `You picked up ${first}'s phone, then put it back. There was nothing to find.`
  p.bond = clamp(p.bond - 15)
  remember(p, 'snooped')
  return `${first} caught you with ${pronouns(p).their} phone. The trust between you took a hit, and ${pronouns(p).they} will remember it.`
}

/** Trying to win an ex back. */
export function winBack(c: Ctx): string {
  const {l, p, band} = c
  const first = givenOf(p)
  if (band === 'high') {
    startDating(l, p)
    return `${first} said yes. You are together again.`
  }
  if (band === 'middle') {
    p.bond = clamp(p.bond + 5)
    return `${first} listened and softened a little, but gave no answer.`
  }
  p.bond = clamp(p.bond - 6)
  remember(p, 'rebuffed')
  return `${first} said it was over, and meant it. ${cap(pronouns(p).they)} will remember the ask.`
}

/** A good talk can end an old fight. */
export function airCleared(c: Ctx): void {
  if (c.band === 'high') forget(c.p, 'fought')
}
