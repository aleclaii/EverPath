import {findClub} from '../data/clubs.ts'
import {milestones} from '../data/milestones.ts'
import {letterGrade, week} from '../data/school.ts'
import {inGroup} from '../sim/people.ts'
import {weeklySchedule} from '../sim/schedule.ts'
import {schoolStage} from '../sim/school.ts'
import {skillNames, type Life} from '../sim/types.ts'
import {Label, Meter, type NavItem} from './components.tsx'
import {capitalize} from './theme.ts'

/** The 168-hour week as a bar, with what each part is spent on. */
export function WeeklySchedule({l}: {l: Life}) {
  const {items, free} = weeklySchedule(l)
  const segments = [...items, {label: 'Free time', hours: Math.max(0, free), kind: 'free' as const}]
  return (
    <section className="panel details-panel schedule">
      <h2><Label text="Your week" /></h2>
      <div className="schedule-bar" role="img" aria-label={`${free} of ${week.total} hours free each week`}>
        {segments.map((s, i) => <i key={i} className={s.kind} style={{flexGrow: s.hours}} title={`${s.label}: ${s.hours} h`} />)}
      </div>
      <dl>
        {segments.map((s, i) => <div key={i} className="schedule-row"><dt><i className={s.kind} />{s.label}</dt><dd>{s.hours} h</dd></div>)}
      </dl>
      {free < week.minimumFree + 8 && <p className="notice"><span aria-hidden="true">😮‍💨</span> Your week is nearly full. A packed schedule raises stress.</p>}
    </section>
  )
}

export function ReportCard({l}: {l: Life}) {
  const subjects = Object.entries(l.subjects)
  if (!subjects.length) return null
  return (
    <section className="panel details-panel">
      <h2><Label text="Report card" /></h2>
      <div className="report-card">
        {subjects.map(([name, value]) => (
          <div key={name}><span><Label text={name} /></span><b className={'letter grade-' + letterGrade(value)}>{letterGrade(value)}</b><Meter label={name} value={value} tone="grade" /></div>
        ))}
      </div>
    </section>
  )
}

/** The player's class and each of their clubs, as buttons to their roster pages. */
export function schoolGroups(l: Life): NavItem[] {
  const stage = schoolStage(l)
  const items: NavItem[] = l.clubs.flatMap(membership => {
    const club = findClub(membership.id)
    if (!club) return []
    const years = l.age - membership.since
    return [{emoji: club.emoji, title: club.name, page: {kind: 'group', group: 'club:' + club.id},
      detail: `${club.hours} h/week · ${years ? years + (years === 1 ? ' year' : ' years') : 'New'}${membership.captain ? ' · Captain' : ''} · ${inGroup(l, 'club:' + club.id).length} members`}]
  })
  if (stage) items.unshift({emoji: '🏫', title: 'Your class', page: {kind: 'group', group: 'class'},
    detail: `${stage.name} · ${inGroup(l, 'class').length} classmates and teachers`})
  return items
}

export function SkillList({l}: {l: Life}) {
  const known = skillNames.filter(s => (l.skills[s] ?? 0) > 0)
  if (!known.length) return <p className="profile-details"><span aria-hidden="true">🌱</span> No skills yet. Clubs and activities build them.</p>
  return (
    <div className="skill-list">
      {known.map(s => (
        <div key={s}><span><Label text={capitalize(s)} /></span><div className="track"><i style={{width: (l.skills[s] ?? 0) + '%'}} /></div><b>{l.skills[s]}</b></div>
      ))}
    </div>
  )
}

export function Firsts({l}: {l: Life}) {
  const reached = milestones.filter(m => l.firsts.includes(m.id))
  if (!reached.length) return null
  return <p className="profile-details">{reached.map(m => m.title).join(' · ')}</p>
}
