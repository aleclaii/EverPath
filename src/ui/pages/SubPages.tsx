import {useGame} from '../../app/GameContext.tsx'
import type {SubPage} from '../../app/navigation.ts'
import {findClub} from '../../data/clubs.ts'
import {findSpecies} from '../../data/pets.ts'
import {findStore, stores} from '../../data/stores.ts'
import {continents, countries, countriesIn, type Continent} from '../../data/countries.ts'
import {available, interactions, moveChoices, petInteractions, storeItems} from '../../sim/actions/index.ts'
import {storeBlocker} from '../../sim/actions/market.ts'
import {education, formatMoney} from '../../sim/queries.ts'
import {givenOf} from '../../sim/naming.ts'
import {inGroup} from '../../sim/people.ts'
import {classLabel} from '../../sim/school.ts'
import {agendaExtras, agendaLine} from '../../sim/agenda.ts'
import {occupationOf, wealthWord} from '../../sim/sheet.ts'
import {statWord} from '../../data/statWords.ts'
import {boss, teamMood} from '../../sim/work.ts'
import {fieldPools, findKit} from '../../data/workProjects.ts'
import {hiddenStats} from '../../sim/types.ts'
import type {Action} from '../../sim/actions/index.ts'
import {ActionList, Label, Meter, Metrics, NavSection, PageFrame, type NavItem} from '../components.tsx'
import {PeopleList, PersonRow, PetRow} from '../people.tsx'
import {AssetCategoryPage, HoldingPage} from '../assets.tsx'
import {buyId, stockOf} from '../../sim/market.ts'
import {bandOf, deathNotice, diedLabel, loveLine, relationshipBands, relationshipGroups, rolePlural} from '../relationships.ts'
import {capitalize, personEmoji} from '../theme.ts'

export function SubPageView({page}: {page: SubPage}) {
  switch (page.kind) {
    case 'group': return <GroupPage group={page.group} />
    case 'people': return <PeoplePage title={page.title} />
    case 'person': return <PersonPage personId={page.personId} />
    case 'their-life': return <TheirLifePage personId={page.personId} />
    case 'person-actions': return <PersonActionsPage personId={page.personId} />
    case 'pet': return <PetPage petId={page.petId} />
    case 'market': return <MarketPage />
    case 'jobs': return <JobBoard />
    case 'store': return <StorePage storeId={page.storeId} />
    case 'assets': return <AssetCategoryPage category={page.category} />
    case 'holding': return <HoldingPage holdingId={page.holdingId} />
    case 'world': return <WorldPage />
    case 'continent': return <ContinentPage continent={page.continent} />
  }
}

const Gone = ({title}: {title: string}) => <PageFrame title={title}><p className="notice"><span aria-hidden="true">🍂</span> This page is no longer available.</p></PageFrame>

/** The player's class, or one of their clubs, with its members. */
function GroupPage({group}: {group: string}) {
  const {life: l, open} = useGame()
  const members = inGroup(l, group)
  if (group === 'class') {
    const label = classLabel(l)
    if (!label) return <Gone title="Your class" />
    const teachers = members.filter(p => p.role === 'Teacher')
    return (
      <PageFrame title="Your class">
        <Metrics items={[['School', label], ['Classmates', members.length - teachers.length], ['Teacher', teachers[0] ? givenOf(teachers[0]) : '—']]} />
        <PeopleList title="Teachers and classmates">
          {[...teachers, ...members.filter(p => p.role !== 'Teacher')].map(p => <PersonRow key={p.id} p={p} />)}
        </PeopleList>
      </PageFrame>
    )
  }
  if (group === 'work') {
    const manager = boss(l)
    if (!l.job) return <Gone title="Your team" />
    return (
      <PageFrame title="Your team">
        <Metrics items={[['Employer', capitalize(l.job.company)], ['Boss', manager ? <Meter label="Boss" value={manager.bond} tone="bond" /> : '—'], ['Team', <Meter label="Team" value={teamMood(l)} tone="bond" />]]} />
        <p className="profile-details">Collaborate with coworkers to move your {findKit(l.job.track)!.noun} along. Bosses and teams who like you make every finished one worth more.</p>
        <PeopleList title={`Boss and coworkers · ${members.length}`}>
          {[...members.filter(p => p.role === 'Boss'), ...members.filter(p => p.role !== 'Boss')].map(p => <PersonRow key={p.id} p={p} />)}
        </PeopleList>
      </PageFrame>
    )
  }
  const club = findClub(group.slice('club:'.length))
  const membership = l.clubs.find(m => m.id === club?.id)
  if (!club || !membership) return <Gone title="Club" />
  const years = l.age - membership.since
  return (
    <PageFrame title={`${club.emoji} ${club.name}`}>
      <Metrics items={[['Time', club.hours + ' h/week'], ['Joined', years ? `${years} ${years === 1 ? 'year' : 'years'} ago` : 'This year'], ['Role', membership.captain ? 'Captain' : 'Member']]} />
      <PeopleList title={`Members · ${members.length}`}>{members.map(p => <PersonRow key={p.id} p={p} />)}</PeopleList>
      <section className="action-section">
        <h2><Label text="Membership" /></h2>
        <ActionList items={available(l, 'Career').filter(a => a.id === 'leave-' + club.id)} choose={a => open({kind: 'action', actionId: a.id})} />
      </section>
    </PageFrame>
  )
}

const count = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`

/** Everyone in one relationship group, the pets, or those remembered. Long lists are banded. */
function PeoplePage({title}: {title: string}) {
  const {life: l} = useGame()
  if (title === 'Pets') return (
    <PageFrame title="Pets">
      <PeopleList title="At home">{l.pets.filter(p => p.alive).map(pet => <PetRow key={pet.id} pet={pet} />)}</PeopleList>
    </PageFrame>
  )
  if (title === 'Remembered') {
    const people = l.family.filter(p => !p.alive)
    const pets = l.pets.filter(p => !p.alive)
    if (!people.length && !pets.length) return <Gone title={title} />
    return (
      <PageFrame title="Remembered">
        {relationshipBands.map(band => {
          const inBand = people.filter(p => bandOf(p.role) === band)
          return inBand.length ? <PeopleList key={band} title={band}>{inBand.map(p => <PersonRow key={p.id} p={p} />)}</PeopleList> : null
        })}
        {pets.length > 0 && <PeopleList title="Pets">{pets.map(pet => <PetRow key={pet.id} pet={pet} />)}</PeopleList>}
      </PageFrame>
    )
  }
  const roles = relationshipGroups.find(g => g.title === title)?.roles ?? []
  const people = l.family.filter(p => p.alive && roles.includes(p.role))
  if (!people.length) return <Gone title={title} />
  const byRole = roles.map(role => [role, people.filter(p => p.role === role)] as const).filter(([, list]) => list.length)
  return (
    <PageFrame title={title}>
      {people.length >= 4 && byRole.length > 1
        ? byRole.map(([role, list]) => <PeopleList key={role} title={`${rolePlural[role] ?? role} · ${list.length}`}>{list.map(p => <PersonRow key={p.id} p={p} />)}</PeopleList>)
        : <PeopleList title={count(people.length)}>{people.map(p => <PersonRow key={p.id} p={p} />)}</PeopleList>}
    </PageFrame>
  )
}

/** "In your class · Soccer" for people who share groups with the player. */
const sharedGroups = (groups: string[] = []) =>
  groups.map(g => g === 'class' ? 'In your class' : g === 'work' ? 'Works with you' : findClub(g.slice(5))?.name).filter(Boolean).join(' · ')

/** One person's sheet, like the player's profile; their life and the things to do with them are pages below it. */
function PersonPage({personId}: {personId: string}) {
  const {life: l, go} = useGame()
  const p = l.family.find(p => p.id === personId)
  if (!p) return <Gone title="Relationship" />
  const shared = sharedGroups(p.groups)
  const {words, partner} = loveLine(l, p)
  const partnerId = partner?.personId
  const items: NavItem[] = [{emoji: '📜', title: 'Their life', detail: `What ${p.alive ? 'has happened' : 'happened'} in their years, newest first.`, page: {kind: 'their-life', personId}}]
  if (p.alive) items.push({emoji: '💬', title: 'Interactions', detail: 'Spend time, talk, help or ask.', page: {kind: 'person-actions', personId}})
  return (
    <PageFrame title={p.name}>
      <div className="person-hero"><span className="avatar emoji large" aria-hidden="true">{personEmoji(p)}</span>
        <p className="profile-details">{p.role} · {p.alive ? `Age ${p.age}` : `Died at ${p.age}`} · {p.trait} · {occupationOf(p)}{shared && <><br />{shared}</>}</p>
      </div>
      <Metrics items={[
        ['Relationship', <Meter label="Relationship" value={p.bond} tone="bond" number />],
        ['Happiness', <Meter label="Happiness" value={p.stats.happiness} tone="bond" number />],
        ['Health', <Meter label="Health" value={p.stats.health} tone="health" number />],
        ['Smarts', <Meter label="Smarts" value={p.stats.smarts} tone="smarts" number />],
        ['Looks', <Meter label="Looks" value={p.stats.looks} tone="looks" number />],
      ]} />
      <p className="profile-details hidden-stats">{hiddenStats.map(s => `${s.charAt(0).toUpperCase()}${s.slice(1)}: ${statWord(s, p.stats[s])}`).join(' · ')}</p>
      <p className="profile-details">
        {words}{partner && <> {partnerId ? <button className="inline-link" onClick={() => go({kind: 'person', personId: partnerId})}>{partner.name}</button> : partner.name}</>} · {wealthWord(p.wealth)}
      </p>
      {p.alive && p.confirmed && agendaLine(p) && <p className="profile-details">{agendaLine(p)}</p>}
      {p.alive && p.confirmed && agendaExtras(p).map(line => <p className="profile-details" key={line}>{line}</p>)}
      {!p.alive && <p className="notice"><span aria-hidden="true">🕊️</span> {deathNotice(l, p)}</p>}
      <NavSection title="Their story" items={items} />
    </PageFrame>
  )
}

/** Everything that has happened to them, newest first; milestones stand out. */
function TheirLifePage({personId}: {personId: string}) {
  const {life: l} = useGame()
  const p = l.family.find(p => p.id === personId)
  if (!p) return <Gone title="Their life" />
  const entries = [...p.timeline].reverse()
  return (
    <PageFrame title="Their life">
      <p className="profile-details">{p.name}, {p.role.toLowerCase()}</p>
      {entries.length
        ? <ol className="timeline">{entries.map((e, i) => (
          <li key={i} className={e.milestone ? 'milestone' : undefined}>
            <span className="timeline-age">Age {e.age}</span>
            <span aria-hidden="true">{e.emoji}</span>
            <span>{e.text}{e.milestone && <small> Milestone</small>}</span>
          </li>
        ))}</ol>
        : <p className="notice"><span aria-hidden="true">🍂</span> Nothing is known about their life yet.</p>}
    </PageFrame>
  )
}

/** The things the player can do with one person, in bands by kind. */
function PersonActionsPage({personId}: {personId: string}) {
  const {life: l, open} = useGame()
  const p = l.family.find(p => p.id === personId)
  if (!p || !p.alive) return <Gone title="Interactions" />
  const list = interactions(l, p)
  const groups = [...new Set(list.map(a => a.group))]
  return (
    <PageFrame title="Interactions">
      <p className="profile-details">With {p.name}.</p>
      {groups.map(g => (
        <section className="action-section" key={g}>
          <h2><Label text={g} /></h2>
          <ActionList items={list.filter(a => a.group === g)} choose={a => open(a.opens === 'gift' ? {kind: 'gift', personId} : {kind: 'interaction', personId, actionId: a.id})} />
        </section>
      ))}
    </PageFrame>
  )
}

function PetPage({petId}: {petId: string}) {
  const {life: l, open} = useGame()
  const pet = l.pets.find(p => p.id === petId)
  if (!pet) return <Gone title="Pet" />
  const kind = findSpecies(pet.species)
  return (
    <PageFrame title={pet.name}>
      <div className="person-hero"><span className="avatar emoji large" aria-hidden="true">{pet.alive ? kind.emoji : '🕊️'}</span>
        <p className="profile-details">{pet.species} · Age {pet.age} · Usually lives about {kind.lifespan} years</p>
      </div>
      <Metrics items={[['Bond', <Meter label="Bond" value={pet.bond} tone="bond" number />], ['Status', pet.alive ? 'Happy at home' : diedLabel(l, pet)]]} />
      {pet.alive && <section className="action-section"><h2><Label text="Interactions" /></h2><ActionList items={petInteractions(l, pet)} choose={a => open({kind: 'interaction', personId: pet.id, actionId: a.id})} /></section>}
    </PageFrame>
  )
}

/** Every career, grouped by its main field; jobs the player can take come first in each group. */
function JobBoard() {
  const {life: l, open} = useGame()
  const jobs = available(l, 'Career').filter(a => a.id.startsWith('job-'))
  if (!jobs.length) return <Gone title="Job board" />
  const fieldOf = (a: Action) => findKit(a.id.slice('job-'.length))?.fields[0]
  return (
    <PageFrame title="Job board">
      <Metrics items={[['Education', education(l)], ['Smarts', <Meter label="Smarts" value={l.stats.smarts} tone="smarts" number />], ['Open to you', jobs.filter(a => !a.reason).length + ' of ' + jobs.length]]} />
      {fieldPools.map(f => {
        const items = jobs.filter(a => fieldOf(a) === f.id)
          .sort((a, b) => Number(!!a.reason) - Number(!!b.reason))
        return items.length ? (
          <section className="action-section" key={f.id}>
            <h2><span aria-hidden="true">{f.emoji}</span> {f.label}</h2>
            <ActionList items={items} choose={a => open({kind: 'action', actionId: a.id})} />
          </section>
        ) : null
      })}
    </PageFrame>
  )
}

/** Every store, open ones first; locked stores say what they need. */
function MarketPage() {
  const {life: l} = useGame()
  const items: NavItem[] = stores.map(s => ({emoji: s.emoji, title: stockOf(l, s.id)?.name ?? s.name, detail: `${s.name} · ${stockOf(l, s.id)?.listings.length ?? 0} for sale`, page: {kind: 'store', storeId: s.id}, locked: storeBlocker(l, s) ? `${s.name}. ${storeBlocker(l, s)}` : ''}))
  return (
    <PageFrame title="Marketplace">
      <Metrics items={[['Bank balance', formatMoney(l, l.money)], ['Stores open to you', items.filter(i => !i.locked).length + ' of ' + items.length]]} />
      <NavSection title="Open to you" items={items.filter(i => !i.locked)} />
      <NavSection title="Not yet" items={items.filter(i => i.locked)} />
    </PageFrame>
  )
}

function StorePage({storeId}: {storeId: string}) {
  const {life: l, open} = useGame()
  const store = findStore(storeId)
  if (!store) return <Gone title="Store" />
  const locked = storeBlocker(l, store)
  const stock = stockOf(l, store.id)
  // Homes and vehicles open their listing with every detail; everyday items open the plain action card.
  const choose = (a: Action) => {
    const x = stock?.listings.find(listing => buyId(store.id, listing) === a.id)
    open(x && (x.home || x.vehicle) ? {kind: 'listing', storeId: store.id, listingId: x.id} : {kind: 'action', actionId: a.id})
  }
  return (
    <PageFrame title={`${store.emoji} ${stock?.name ?? store.name}`}>
      <p className={locked ? 'notice' : 'profile-details'}>{locked || `${store.name}. ${store.description}`} You have {formatMoney(l, l.money)}. New stock arrives every year.</p>
      <section className="action-section">
        <h2><Label text="For sale" /></h2>
        <ActionList items={storeItems(l, store.id)} choose={choose} />
      </section>
    </PageFrame>
  )
}

const continentEmoji: Record<Continent, string> = {'Africa': '🌍', 'Asia': '🌏', 'Europe': '🏰', 'North America': '🗽', 'South America': '🌎', 'Oceania': '🏝️'}

/** Where an adult can move: one button per continent. */
function WorldPage() {
  const {life: l} = useGame()
  const here = countries[l.country]
  const items: NavItem[] = continents.map(c => ({emoji: continentEmoji[c], title: c, detail: `${countriesIn(c).length} countries`, page: {kind: 'continent', continent: c}}))
  return (
    <PageFrame title="Move abroad">
      <Metrics items={[['You live in', `${here.flag} ${l.city}`], ['Wages', '×' + here.wages.toFixed(2)], ['Costs', '×' + here.cost.toFixed(2)]]} />
      <p className="profile-details">Moving costs {formatMoney(l, 1500)}. Wages, living costs, taxes and doctor visits follow the country you live in.</p>
      <NavSection title="Continents" items={items} />
    </PageFrame>
  )
}

/** The countries of one continent, each a move the player can make. */
function ContinentPage({continent}: {continent: Continent}) {
  const {life: l, open} = useGame()
  const choices = moveChoices(l, continent)
  if (!choices.length) return <Gone title={continent} />
  return (
    <PageFrame title={`${continentEmoji[continent]} ${continent}`}>
      <section className="action-section">
        <h2><Label text="Countries" /></h2>
        <ActionList items={choices} choose={a => open({kind: 'action', actionId: a.id})} />
      </section>
    </PageFrame>
  )
}
