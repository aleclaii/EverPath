import {appreciation} from '../data/stores.ts'
import {countries} from '../data/countries.ts'
import {findSpecies} from '../data/pets.ts'
import {week} from '../data/school.ts'
import {discover} from './achievements.ts'
import {bringCharge, leaveCustody} from './charges.ts'
import {applyEffects, log, transfer} from './effects.ts'
import {firstsYear, householdYear, partTimePay, petsYear, popularityYear} from './growingUp.ts'
import {person, takenNames} from './people.ts'
import {addTimeline} from './sheet.ts'
import {babyChance, passAway, personYear, reportNews, type News} from './peopleYear.ts'
import {chance, clamp, pick, roll} from './random.ts'
import {currentTrack, formatMoney, hasHome, isStudent, jobTitle, salary} from './queries.ts'
import {freeHours} from './schedule.ts'
import {clubYear, gradeYear, keepTeacher, leaveSchoolLife, reportCard, schoolStage, startClass, startSubjects} from './school.ts'
import {selectStory} from './stories.ts'
import {drawMoments, nextMoment} from './moments.ts'
import {release, tensionYear} from './director.ts'
import {worldCost, worldYear} from './world.ts'
import {drawMarket} from './market.ts'
import {ownershipYear, wears} from './ownership.ts'
import {generateStory} from './generate.ts'
import {economyYear, inDownturn, passOver, reviewYear} from './setbacks.ts'
import {knobs} from './tone.ts'
import type {Business, Life, Person, Role} from './types.ts'
import {boss, checkDeadline, fameNeeded, keepBossAhead, officeYear, pointsNeeded, talentNeeded, team, workEvent} from './work.ts'

/**
 * A shop's yearly profit. Each employee adds less than the last, so profit peaks at about 14 staff.
 * Prices trade steadiness for upside: budget is steady, premium is a gamble with a slight edge.
 */
export function businessProfit(shop: Business) {
  const luck = shop.price === 1 ? roll(85, 115) : shop.price === 3 ? roll(25, 195) : roll(60, 140)
  return Math.round((5000 + 3800 * shop.staff ** 0.8) * luck / 100 - shop.staff * 1800)
}

/** This year's shop profit; a downturn cuts a profit (not a loss) by 30%. */
export function shopProfit(l: Life) {
  if (!l.business) return 0
  const profit = businessProfit(l.business)
  return profit > 0 && inDownturn(l) ? Math.round(profit * 0.7) : profit
}

/** Income, taxes, living costs, debt and asset values for the year. */
export function finances(l: Life) {
  const country = countries[l.country]
  const pay = salary(l)
  const pocketMoney = l.age >= 6 && l.age < 18 && !l.sentence ? l.allowance : 0
  const profit = shopProfit(l)
  const income = Math.round((pay + partTimePay(l)) * (1 - country.tax)) + l.pension + pocketMoney + profit

  if (l.debt > 0) l.debt = Math.round(l.debt * 1.04)

  const housing = l.enrolled ? 2500 : hasHome(l) ? 4400 : 8300
  let costs = l.age < 18 || l.sentence ? 0 : Math.round(country.cost * housing * worldCost(l))
  costs += l.assets.reduce((sum, a) => sum + a.upkeep, 0)
  // Parents cover pets until the player is an adult.
  if (l.age >= 18) costs += l.pets.filter(p => p.alive).reduce((sum, p) => sum + findSpecies(p.species).upkeep, 0)
  costs += l.family.filter(p => p.role === 'Child' && p.alive && p.age < 18).length * 850
  const unemployed = !pay && !l.business && !l.retired && !l.enrolled && l.age >= 18 && !l.sentence
  if (unemployed) costs = Math.min(costs, 2000)
  // Each home's mortgage is paid on top (being out of work doesn't shrink it): a fixed yearly payment, 4% interest on what is owed and the rest off the balance.
  for (const a of l.assets) {
    if (!a.mortgage) continue
    const interest = Math.round(a.mortgage.balance * 0.04)
    const paid = Math.min(a.mortgage.payment, a.mortgage.balance + interest)
    a.mortgage.balance -= paid - interest
    costs += paid
    if (a.mortgage.balance <= 0) delete a.mortgage
  }

  // Ten percent of what is left over goes toward debt.
  const repayment = Math.min(l.debt, Math.max(0, Math.round((l.money + income - costs) * 0.1)))
  l.debt -= repayment
  costs += repayment

  l.lastIncome = income
  l.lastExpense = costs
  if (income) transfer(l, income, 'Annual income after tax')
  if (costs) transfer(l, -costs, 'Living expenses and repayments')
  if (l.money < 0) {
    l.debt -= l.money
    transfer(l, -l.money, 'Living-cost loan')
  }

  l.retirement = Math.round(l.retirement * 1.035)
  for (const a of l.assets) {
    // Homes and vehicles are valued by condition in ownershipYear().
    if (wears(a)) continue
    const rate = a.kind === 'Stocks' ? roll(84, 123) / 100 : appreciation[a.kind] ?? 1.012
    a.value = Math.max(5, Math.round(a.value * rate))
  }
  if (l.business) l.business.capital = Math.round(l.business.capital * 1.035)
}

const schoolStarts: Record<number, string> = {5: 'First day of school', 11: 'On to middle school', 14: 'High school begins'}

export function educationYear(l: Life) {
  if (l.sentence) return
  if (!l.dropped && schoolStarts[l.age]) {
    log(l, 'Education', schoolStarts[l.age], `You packed your bag and started ${schoolStage(l)!.name.toLowerCase()}. You met your new class.`)
    startSubjects(l)
    startClass(l)
  } else if (schoolStage(l)) {
    gradeYear(l)
    reportCard(l)
  } else if (l.enrolled) {
    gradeYear(l)
  }
  if (l.age === 18 && !l.dropped) {
    log(l, 'Education', 'High school graduation', 'You earned your high school diploma. University and full-time careers are now open.')
    if (l.grade >= 80) {
      l.scholarship = true
      log(l, 'Education', 'A scholarship letter', 'Your grades earned a tuition scholarship for university.')
    }
    leaveSchoolLife(l, 'You graduated and said goodbye to your school clubs and classmates.')
  }
  if (l.enrolled && --l.yearsLeft <= 0) {
    l.degree = l.enrolled
    l.enrolled = ''
    log(l, 'Education', 'Graduation day', `You earned your ${l.degree.toLowerCase()} qualification in ${l.major}.`)
    leaveSchoolLife(l, 'With your studies finished, your clubs came to an end.')
  }
}

/** Clubs, popularity and the strain of a packed week; none of it in custody. */
export function schoolLifeYear(l: Life) {
  if (l.sentence) return
  if (l.clubs.length && !isStudent(l)) leaveSchoolLife(l, 'You are no longer in school, so your clubs came to an end.')
  clubYear(l)
  if (l.age >= 5 && l.age < 18) popularityYear(l)
  if (l.age >= 5 && freeHours(l) < week.minimumFree + 8) {
    applyEffects(l, {stress: 5, happiness: -2})
    log(l, 'Health', 'A packed week', 'Between school and everything else, you barely had a moment to yourself this year.')
  }
}

/**
 * A year in the public eye. Fame creeps up slowly and slumps more often the higher it is;
 * now and then a breakout year (likelier with real talent) makes someone famous almost overnight.
 * Most never break out, which is what keeps star careers a gamble.
 */
function fameYear(l: Life) {
  const talent = l.skills[currentTrack(l)!.talent] ?? 0
  let gain = roll(0, 1) + (l.stats.looks >= 80 ? 1 : 0)
  if (chance(0.02 + talent / 2500)) {
    gain += roll(15, 30)
    log(l, 'Career', 'A breakout year', `Your work as ${jobTitle(l)} caught the public's attention. Suddenly everyone knows your name.`)
  } else if (chance(l.fame / 150)) {
    // The more famous you are, the further there is to fall.
    gain -= roll(5, 12)
    log(l, 'Career', 'A quiet year', `The spotlight moved on for a while. Fewer people asked about your work as ${jobTitle(l)}.`)
  }
  l.fame = clamp(l.fame + gain)
}

/**
 * Promotion once the points bar is full, the fame and skill the next rank needs are there, and
 * the boss doesn't pass the player over for a coworker.
 */
export function promotionYear(l: Life) {
  const job = l.job
  const track = currentTrack(l)
  if (!job || !track || job.level >= track.ranks.length - 1) return
  if (job.points < pointsNeeded(job) || l.fame < fameNeeded(job) || (l.skills[track.talent] ?? 0) < talentNeeded(job)) return
  if ((boss(l)?.bond ?? 50) < 40 && team(l).length && chance(Math.min(0.9, 0.5 * knobs(l).setbacks))) return passOver(l)
  job.points -= pointsNeeded(job)
  Object.assign(job, {level: job.level + 1, years: 0})
  keepBossAhead(l)
  l.careers.push(jobTitle(l))
  log(l, 'Career', 'A step up', `You were promoted to ${jobTitle(l)}. Your annual salary is now ${formatMoney(l, salary(l))}.`)
}

/** Project deadlines, a yearly review, office changes, promotion, a work event, fame and legal risk. */
export function careerYear(l: Life) {
  checkDeadline(l)
  officeYear(l)
  const job = l.job
  const track = currentTrack(l)
  if (!job || !track) return
  reviewYear(l)
  if (!l.job) return
  job.years++
  if (track.fame) fameYear(l)
  promotionYear(l)
  workEvent(l)
  if (track.danger && chance(track.danger)) {
    l.illness ||= 'A work injury'
    applyEffects(l, {health: -roll(10, 22), stress: 8})
    log(l, 'Health', 'Hurt on the job', `You were injured at work as ${jobTitle(l)}. A doctor's visit in Activities can help you recover.`)
  }
  if (track.legalRisk && chance(track.legalRisk) && !l.charge) {
    bringCharge(l, 'organized')
    log(l, 'Legal', 'A court summons', 'Your work brought legal scrutiny. Your hearing is ready in Activities.')
  }
}

/** Who the player is closest to: their death ends a stretch of calm (release). */
const closeFamily: Role[] = ['Mother', 'Father', 'Parent', 'Spouse', 'Partner', 'Child', 'Sibling']

/**
 * Everyone in the player's life ages, drifts in bond and lives a year of their own (peopleYear.ts).
 * Older people may pass away (parents and grandparents may leave an inheritance), an adult child may
 * have a baby, and the biggest news reaches the journal (at most three stories).
 */
export function familyYear(l: Life) {
  const news: News[] = []
  const bequests: Person[] = []
  let newbornParent: Person | undefined
  for (const p of l.family) {
    if (!p.alive) continue
    p.age++
    p.bond = clamp(p.bond + roll(-2, 1))

    // Poor health makes an older person likelier to pass away.
    if (p.age >= 105 || (p.age > 60 && chance(Math.max(0, p.age - 68) * 0.0017 + (100 - p.stats.health) * 0.0004))) {
      passAway(l, p)
      news.push({person: p, emoji: '🕊️', title: 'Remembering ' + p.name, text: `${p.name} passed away at age ${p.age}.`, weight: 4})
      if (closeFamily.includes(p.role)) release(l)
      if (['Mother', 'Father', 'Grandparent'].includes(p.role) && p.bond >= 50) bequests.push(p)
      continue
    }
    personYear(l, p, news)
    if (p.role === 'Child' && !newbornParent && chance(babyChance(p))) newbornParent = p
  }
  if (newbornParent) {
    const parent = newbornParent
    const baby = person('Grandchild', 0, parent.naming ?? l.naming, {parents: [parent], taken: takenNames(l), parentTracks: parent.career ? [parent.career.track] : []})
    baby.parentId = parent.id
    l.family.push(baby)
    parent.children.push(baby.name)
    parent.news = l.birthYear + l.age
    addTimeline(parent, {age: parent.age, emoji: '👶', text: `Welcomed a baby, ${baby.name}`, milestone: true})
    news.push({person: parent, emoji: '👶', title: 'A new grandchild', text: `${parent.name} had a baby. ${baby.name} joined the family.`, weight: 3})
  }
  reportNews(l, news)
  for (const p of bequests) {
    const amount = roll(800, 5500)
    transfer(l, amount, 'Family inheritance')
    log(l, 'Finances', 'A family inheritance', `${p.name} left you ${formatMoney(l, amount)}.`)
  }
}

/** Yearly stat drift, new illnesses, and the chance that this life ends. */
export function healthYear(l: Life) {
  applyEffects(l, {
    health: (l.age > 56 ? -roll(0, 2) : roll(-2, 2)) - (l.illness ? 2 : 0) - (l.stats.stress > 75 ? 1 : 0) - (l.stats.happiness < 25 ? 2 : 0),
    // Moods drift back toward ordinary: high spirits need keeping up, stress eases with time,
    // and a reputation fades unless you keep earning it.
    happiness: roll(-2, 2) + Math.round((60 - l.stats.happiness) / 10),
    stress: roll(-2, 2) + Math.round((25 - l.stats.stress) / 10),
    karma: Math.round((50 - l.stats.karma) / 25),
    looks: l.age > 65 ? -roll(0, 1) : 0,
  })
  if (!l.illness && l.age > 2 && chance(l.age > 60 ? 0.09 : 0.035)) {
    l.illness = pick(l.age > 45 ? ['A recurring joint condition', 'An injury', 'A lingering illness'] : ['A lingering illness', 'An injury'])
    log(l, 'Health', 'A health concern', `${l.illness} is affecting your health. You can visit a doctor in Activities.`)
  }
  const dies = l.age >= 110 || l.stats.health === 0 ||
    (l.age > 66 && chance((l.age - 66) * 0.0025 + (100 - l.stats.health) * 0.00016))
  if (dies) {
    l.alive = false
    l.ending = l.stats.health === 0 ? 'after a period of poor health' : 'at the close of a long life'
    log(l, 'Milestone', 'A life remembered', `Your story came to a close at age ${l.age}, ${l.ending}.`)
  }
}

/** Age up one year. Returns false when the player must first resolve a decision, a hearing or a person's moment. */
export function advance(l: Life) {
  if (!l.alive || l.pending || l.charge) return false
  // A moment that waited out a hearing comes up first; moments that can no longer be told are dropped.
  nextMoment(l)
  if (l.pending || l.moments.length) return false
  l.momentPerson = null
  // A date or hookup left unanswered goes its own way.
  l.candidate = null
  l.age++
  l.thisYear = []
  worldYear(l)
  finances(l)
  ownershipYear(l)
  drawMarket(l)
  educationYear(l)
  schoolLifeYear(l)
  economyYear(l)
  careerYear(l)
  if (l.fame > 0 && !currentTrack(l)?.fame) l.fame = Math.max(0, l.fame - 2)
  familyYear(l)
  // The school side of the year, after familyYear so a teacher who died this year is replaced at once.
  keepTeacher(l)
  householdYear(l)
  petsYear(l)
  firstsYear(l)
  healthYear(l)
  if (l.alive && l.sentence) {
    l.sentence--
    if (l.sentence) log(l, 'Legal', 'A year in custody', 'You completed another year of your sentence.')
    else {
      log(l, 'Legal', 'Release day', 'Your sentence ended. You can begin rebuilding your life.')
      leaveCustody(l)
    }
  } else if (l.alive) {
    tensionYear(l)
    const generated = generateStory(l)
    const story = selectStory(l, {extra: generated ? [generated] : []})
    l.pending = story?.id ?? null
    l.generated = story && story === generated ? generated : null
    // People who come to the player wait after the year's story, or come first when there is none.
    drawMoments(l)
    nextMoment(l)
  }
  discover(l)
  return true
}
