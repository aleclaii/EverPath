import {useState} from 'react'
import {takeBars, type Bar} from '../../sim/bars.ts'
import {useGame} from '../../app/GameContext.tsx'
import {acceptCandidate, adoptionFee, passCandidate} from '../../sim/dating.ts'
import {givenOf} from '../../sim/naming.ts'
import {partnerOf} from '../../sim/people.ts'
import {formatMoney} from '../../sim/queries.ts'
import {wealthWord} from '../../sim/sheet.ts'
import type {Candidate, Life, Person} from '../../sim/types.ts'
import {Label, Meter, Metrics} from '../components.tsx'
import {Icon} from '../Icon.tsx'
import {Modal} from '../Modal.tsx'
import {changes} from '../outcome.ts'
import {emojiFor, personEmoji} from '../theme.ts'

type Words = {title: string; action: string; emoji: string; yes: readonly [string, string]; no: readonly [string, string]}

/** What each kind of meeting is called: the popup's title, the action it came from, and the two answers. */
const wording: Record<Candidate['kind'], Words> = {
  date: {title: 'Your date', action: 'Go on a date', emoji: '🌹', yes: ['💞', 'Date them'], no: ['👋', 'Pass']},
  hookup: {title: 'A night out', action: 'Find a hookup', emoji: '🔥', yes: ['🔥', 'Go for it'], no: ['🌙', 'Not tonight']},
  friend: {title: 'Someone new', action: 'Meet a new friend', emoji: '👋', yes: ['🤝', 'Become friends'], no: ['👋', 'Not for me']},
  adopt: {title: 'Adoption', action: 'Adopt a child', emoji: '👶', yes: ['🏡', 'Adopt'], no: ['↩️', 'Back to the list']},
}

/** What someone the player already knows offers after a flirt or seduction. */
const knownWording = {
  date: {title: 'Asked out', yes: ['💞', 'Say yes'], no: ['👋', 'Not now']},
  hookup: {title: 'A spark', yes: ['🔥', 'Go with it'], no: ['🌙', 'Not tonight']},
} as const

/** Who they are at a glance: avatar and name, then gender and age, and, for a full sheet, what they do and their four stats. */
function Sheet({p, full}: {p: Person; full: boolean}) {
  return (
    <>
      <div className="person-hero">
        <span className="avatar emoji large" aria-hidden="true">{personEmoji(p)}</span>
        <p className="profile-details"><b className="candidate-name">{p.name}</b></p>
      </div>
      <dl>
        <dt><Label text="Gender" /></dt><dd>{p.gender ?? 'Unknown'}</dd>
        <dt><Label text="Age" /></dt><dd>{p.age}</dd>
        {full && <>
          <dt><Label text="Occupation" /></dt><dd>{p.occupation}</dd>
          <dt><Label text="Personality" /></dt><dd>{p.trait}</dd>
          {p.age >= 18 && <><dt><Label text="Means" /></dt><dd>{wealthWord(p.wealth)}</dd></>}
        </>}
      </dl>
      <Metrics items={full ? [
        ['Happiness', <Meter label="Happiness" value={p.stats.happiness} tone="bond" number />],
        ['Health', <Meter label="Health" value={p.stats.health} tone="health" number />],
        ['Smarts', <Meter label="Smarts" value={p.stats.smarts} tone="smarts" number />],
        ['Looks', <Meter label="Looks" value={p.stats.looks} tone="looks" number />],
      ] : [['Looks', <Meter label="Looks" value={p.stats.looks} tone="looks" number />]]} />
    </>
  )
}

/**
 * Whoever the player meets, shown before they answer: a date or new friend with their sheet, a hookup
 * with only their gender, age and looks, or children waiting to be adopted, as a list to open one by
 * one. Either answer ends on a result card headed by the action they came from (`from`); closing the
 * popup without answering is a no.
 */
export function CandidateDialog({before, from, bars}: {before?: Life; from?: {tag: string; title: string; emoji: string}; bars?: Bar[]}) {
  const {life: l, update, show} = useGame()
  const [chosen, choose] = useState<string | null>(null)
  const candidate = l.candidate
  if (!candidate) return null
  const {kind, via} = candidate
  // Someone known is shown as they are now, not as the copy made when they made the offer.
  const p = via ? l.family.find(q => q.id === candidate.person.id) ?? candidate.person : candidate.person
  const words: Words = via && (kind === 'date' || kind === 'hookup') ? {...wording[kind], ...knownWording[kind]} : wording[kind]

  const answer = (yes: boolean, pick?: string) => {
    let message = ''
    const next = update(life => { message = yes ? acceptCandidate(life, pick) : passCandidate(life) })
    // An accepted hookup ends on the night's two bars alone; any other answer keeps the offer's own bar (from a flirt or seduction).
    const night = takeBars()
    const heading = from ?? {tag: 'Meet people', title: words.action, emoji: words.emoji}
    show({...heading, lines: [{text: message}], changes: changes(before ?? l, next), bars: night.length ? night : bars ?? []}, true)
  }

  if (kind === 'adopt') {
    const children = [candidate.person, ...(candidate.others ?? [])]
    const child = children.find(c => c.id === chosen)
    if (child) return (
      <Modal title={words.title} onClose={() => answer(false)}>
        <Sheet p={child} full />
        <div className="button-row candidate-choices">
          <button className="btn primary" disabled={l.money < adoptionFee} onClick={() => answer(true, child.id)}>
            <span aria-hidden="true">{words.yes[0]}</span> Adopt {givenOf(child)}
          </button>
          <button className="btn secondary" onClick={() => choose(null)}><span aria-hidden="true">{words.no[0]}</span> {words.no[1]}</button>
        </div>
      </Modal>
    )
    return (
      <Modal title={words.title} onClose={() => answer(false)}>
        <p className="profile-details">These children are waiting for a family. Open one to meet them. Adopting costs {formatMoney(l, adoptionFee)}.</p>
        <div className="actions-grid">
          {children.map(c => (
            <button key={c.id} className="action-tile person-row" onClick={() => choose(c.id)}>
              <span className="avatar emoji" aria-hidden="true">{personEmoji(c)}</span>
              <span className="tile-content"><b>{c.name}</b><small>{c.gender} · Age {c.age} · {c.trait}</small><small><span aria-hidden="true">😊</span> Happiness</small><Meter label="Happiness" value={c.stats.happiness} tone="bond" inButton /></span>
              <Icon name="right" size={15} />
            </button>
          ))}
        </div>
        <div className="button-row candidate-choices">
          <button className="btn secondary" onClick={() => answer(false)}><span aria-hidden="true">🚪</span> Not this year</button>
        </div>
      </Modal>
    )
  }

  // A hookup with a stranger shows only gender, age and looks; everyone else shows their whole sheet.
  const full = kind !== 'hookup' || !!via
  const partner = kind === 'hookup' ? partnerOf(l) : undefined
  return (
    <Modal title={words.title} onClose={() => answer(false)}>
      {bars && bars.length > 0 && (
        <div className="event-bars">
          {bars.map(b => <div key={b.label}><span><Label text={b.label} emoji={emojiFor(b.label) || '💗'} /></span><Meter label={b.label} value={b.value} tone={b.tone === 'good' ? 'good' : 'damage'} number /></div>)}
        </div>
      )}
      {!full && <p className="profile-details">{givenOf(p)} caught your eye. Looks are all you have to go on.</p>}
      <Sheet p={p} full={full} />
      {partner && partner.id !== p.id && <p className="notice"><span aria-hidden="true">💔</span> You’re with {partner.name}. Saying yes would be an affair.</p>}
      <div className="button-row candidate-choices">
        <button className="btn primary" onClick={() => answer(true)}><span aria-hidden="true">{words.yes[0]}</span> {words.yes[1]}</button>
        <button className="btn secondary" onClick={() => answer(false)}><span aria-hidden="true">{words.no[0]}</span> {words.no[1]}</button>
      </div>
    </Modal>
  )
}
