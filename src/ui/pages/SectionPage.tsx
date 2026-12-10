import {useState, type ReactNode} from 'react'
import {useGame} from '../../app/GameContext.tsx'
import type {Section} from '../../app/navigation.ts'
import {available} from '../../sim/actions/index.ts'
import {education, formatMoney, jobTitle, netWorth, salary} from '../../sim/queries.ts'
import {letterGrade} from '../../data/school.ts'
import type {Action} from '../../sim/actions/index.ts'
import {energyLeft, energyMax} from '../../sim/energy.ts'
import {freeHours} from '../../sim/schedule.ts'
import {schoolStage} from '../../sim/school.ts'
import {ActionList, Label, Meter, Metrics, NavSection, PageFrame, type NavItem} from '../components.tsx'
import {GoalCard} from '../goals.tsx'
import {capitalize} from '../theme.ts'
import {givenOf} from '../../sim/naming.ts'
import {namePreview} from '../people.tsx'
import {familyRoles, relationshipBands, relationshipGroups, type RelationshipBand} from '../relationships.ts'
import {ReportCard, schoolGroups, WeeklySchedule} from '../school.tsx'
import {jobBoardItems, PromotionPanel, ProjectCard, teamItems} from '../work.tsx'
import {AchievementsPage} from './AchievementsPage.tsx'

/** A page that lists a section's actions under a section-specific summary. */
export function SectionPage({page}: {page: Section}) {
  const {life} = useGame()
  const title = page === 'Career' && (life.age < 18 || life.enrolled) ? 'School' : page
  return (
    <PageFrame title={title}>
      {page === 'Achievements' ? <AchievementsPage /> : <ActionsPage section={page} />}
    </PageFrame>
  )
}

function ActionsPage({section}: {section: Section}) {
  const {life: l, open, go} = useGame()
  const [filter, setFilter] = useState('All')
  // Leaving a club is offered on that club's page.
  // Jobs are listed on the job board page.
  const actions = available(l, section).filter(a => !a.id.startsWith('leave-') && !a.id.startsWith('job-'))
  const groups = [...new Set(actions.map(a => a.group))]
  const shown = filter === 'All' ? groups : groups.filter(g => g === filter)
  // Locked actions open their card, which says why, instead of the page or picker they lead to.
  const choose = (a: Action) => a.reason ? open({kind: 'action', actionId: a.id})
    : a.opens === 'market' || a.opens === 'world' ? go({kind: a.opens}) : open(a.opens ? {kind: a.opens} : {kind: 'action', actionId: a.id})
  const actionGroups = !l.alive
    ? <p className="notice"><span aria-hidden="true">🕊️</span> This life is complete. Open the life summary to read your legacy.</p>
    : shown.map(group => (
      <section className="action-section" key={group}>
        <h2><Label text={group} /></h2>
        <ActionList items={actions.filter(a => a.group === group).sort((a, b) => Number(!!a.reason) - Number(!!b.reason))} choose={choose} />
      </section>
    ))
  // Relationships puts the ways of meeting people above the people themselves.
  if (section === 'Relationships') return <RelationshipsSummary meet={actionGroups} />
  return (
    <>
      {section === 'Career' && <CareerSummary />}
      {section === 'Assets' && <AssetsSummary />}
      {section === 'Activities' && (
        <>
          <Metrics items={[
            energyMax(l) === null ? ['Free time', l.age >= 5 ? freeHours(l) + ' h/week' : 'All of it'] : ['Energy left', `${energyLeft(l)} of ${energyMax(l)}`],
            ['Current health', l.illness || 'Feeling well'],
            ['Personality', l.trait],
          ]} />
          <GoalCard l={l} />
          <div className="chips">
            {['All', ...groups].map(g => <button className={filter === g ? 'selected' : ''} key={g} onClick={() => setFilter(g)}><Label text={g} /></button>)}
          </div>
        </>
      )}
      {actionGroups}
      {section === 'Career' && l.age < 5 && <p className="notice"><span aria-hidden="true">🏫</span> Elementary school starts at age 5.</p>}
      {section === 'Career' && <NavSection title="Your workplace" items={teamItems(l)} />}
      {section === 'Career' && <NavSection title="Find a job" items={jobBoardItems(l)} />}
      {section === 'Career' && <NavSection title="Class and clubs" items={schoolGroups(l)} />}
      {section === 'Career' && l.job && <WeeklySchedule l={l} />}
      {section === 'Assets' && <Ledger />}
    </>
  )
}

/** Ways to meet people (`meet`), then people grouped behind buttons, in bands: family (with pets), love, friends, work, and those who have died. */
function RelationshipsSummary({meet}: {meet: ReactNode}) {
  const {life: l, open} = useGame()
  const living = l.family.filter(p => p.alive)
  const pets = l.pets.filter(p => p.alive)
  const remembered = [...l.family.filter(p => !p.alive), ...l.pets.filter(p => !p.alive)]
  const bandItems = (band: RelationshipBand): NavItem[] => relationshipGroups.filter(g => g.band === band).flatMap(g => {
    const people = living.filter(p => g.roles.includes(p.role))
    return people.length ? [{emoji: g.emoji, title: g.title, detail: namePreview(people), page: {kind: 'people', title: g.title}}] : []
  })
  const family = bandItems('Family')
  if (pets.length) family.push({emoji: '🐾', title: 'Pets', detail: namePreview(pets), page: {kind: 'people', title: 'Pets'}})
  const memory: NavItem[] = remembered.length ? [{emoji: '🕊️', title: 'Remembered', detail: namePreview(remembered), page: {kind: 'people', title: 'Remembered'}}] : []
  return (
    <>
      <Metrics items={[
        ['Family', living.filter(p => familyRoles.includes(p.role)).length],
        ['Friends', living.filter(p => p.role === 'Friend').length],
        ['Pets', pets.length],
        ['Generation', l.generation],
      ]} />
      {meet}
      <div className="section-heading">
        <h2><Label emoji="💞" text={`${givenOf(l)}’s relationships`} /></h2>
        <button className="text-link" onClick={() => open({kind: 'tree'})}><span aria-hidden="true">🌳</span> Family tree</button>
      </div>
      <NavSection title="Family" items={family} />
      {relationshipBands.slice(1).map(band => <NavSection key={band} title={band} items={bandItems(band)} />)}
      <NavSection title="In memory" items={memory} />
    </>
  )
}

function CareerSummary() {
  const {life: l} = useGame()
  const stage = schoolStage(l)
  if (stage) return (
    <>
      <Metrics items={[
        ['School', stage.name],
        ['Average', <>{letterGrade(l.grade)}<Meter label="Average grade" value={l.grade} tone="grade" /></>],
        ['Popularity', <Meter label="Popularity" value={l.popularity} tone="popularity" />],
      ]} />
      <ReportCard l={l} />
      <WeeklySchedule l={l} />
    </>
  )
  return (
    <>
      <Metrics items={l.job ? [
        ['Occupation', jobTitle(l)],
        ['Employer', capitalize(l.job.company)],
        ['Salary', formatMoney(l, salary(l))],
      ] : [
        ['Occupation', jobTitle(l)],
        ['Education', education(l)],
        ['Academic performance', <Meter label="Academic performance" value={l.grade} tone="grade" />],
      ]} />
      {l.job && <><PromotionPanel l={l} /><ProjectCard l={l} /></>}
      {l.enrolled && <p className="notice"><span aria-hidden="true">🎓</span> {l.major} · {l.yearsLeft} years until graduation</p>}
      {l.scholarship && !l.degree && <p className="notice"><span aria-hidden="true">🏅</span> You earned a university tuition scholarship.</p>}
      {!l.job && l.age < 18 && <p className="notice"><span aria-hidden="true">💼</span> Full-time careers open at age 18.</p>}
      {l.college && !l.degree && !l.enrolled && <p className="notice"><span aria-hidden="true">📬</span> Accepted to {l.college.toLowerCase()}.</p>}
      {l.age >= 5 && !l.job && <WeeklySchedule l={l} />}
    </>
  )
}

function AssetsSummary() {
  const {life: l} = useGame()
  return (
    <>
      <Metrics items={[['Bank balance', formatMoney(l, l.money)], ['Net worth', formatMoney(l, netWorth(l))], ['Outstanding debt', formatMoney(l, l.debt)]]} />
      <div className="panel details-panel">
        <h2><Label text="Annual finances" /></h2>
        <dl>
          <dt><Label text="After-tax income" /></dt><dd>{formatMoney(l, l.lastIncome)}</dd>
          <dt><Label text="Expenses and repayments" /></dt><dd>{formatMoney(l, l.lastExpense)}</dd>
          <dt><Label text="Retirement savings" /></dt><dd>{formatMoney(l, l.retirement)}</dd>
          {l.business && <><dt><Label emoji="🏪" text={l.business.name} /></dt><dd>{l.business.staff} employees</dd></>}
        </dl>
        {l.age < 18 && <p><span aria-hidden="true">🪙</span> Allowance arrives each year from age 6. Banking and investments open at 18.</p>}
      </div>
    </>
  )
}

function Ledger() {
  const {life: l} = useGame()
  if (!l.ledger.length) return null
  return (
    <section className="panel details-panel">
      <h2><Label text="Transactions" /></h2>
      <div className="ledger">
        {l.ledger.slice(0, 30).map((t, i) => <div key={i}><span><span aria-hidden="true">{t.amount < 0 ? '💸' : '💵'}</span> Age {t.age} · {t.label}</span><b>{formatMoney(l, t.amount)}</b></div>)}
      </div>
    </section>
  )
}
