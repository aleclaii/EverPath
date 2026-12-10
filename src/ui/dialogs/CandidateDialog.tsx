import {useGame} from '../../app/GameContext.tsx'
import {acceptCandidate, passCandidate} from '../../sim/dating.ts'
import {wealthWord} from '../../sim/sheet.ts'
import type {Life} from '../../sim/types.ts'
import {Label, Meter, Metrics} from '../components.tsx'
import {Modal} from '../Modal.tsx'
import {changes} from '../outcome.ts'
import {personEmoji} from '../theme.ts'

/** What each kind of meeting is called: the popup's title, the action it came from, and the two answers. */
const wording = {
  date: {title: 'Your date', action: 'Go on a date', emoji: '🌹', yes: ['💞', 'Date them'], no: ['👋', 'Pass']},
  hookup: {title: 'A night out', action: 'Find a hookup', emoji: '🔥', yes: ['🔥', 'Go for it'], no: ['🌙', 'Not tonight']},
} as const

/**
 * The person met on a date (or at a dance), with their sheet, or on a hookup, with only their name and
 * looks. Either answer ends on a result card headed by the action they came from (`from`); closing the
 * popup without answering is a no.
 */
export function CandidateDialog({before, from}: {before?: Life; from?: {tag: string; title: string; emoji: string}}) {
  const {life: l, update, show} = useGame()
  const candidate = l.candidate
  if (!candidate) return null
  const {kind, person: p} = candidate
  const words = wording[kind]

  const answer = (yes: boolean) => {
    let message = ''
    const next = update(life => { message = yes ? acceptCandidate(life) : passCandidate(life) })
    const heading = from ?? {tag: 'Meet people', title: words.action, emoji: words.emoji}
    show({...heading, lines: [{text: message}], changes: changes(before ?? l, next)}, true)
  }

  return (
    <Modal title={words.title} onClose={() => answer(false)}>
      {kind === 'date' ? (
        <>
          <div className="person-hero">
            <span className="avatar emoji large" aria-hidden="true">{personEmoji(p)}</span>
            <p className="profile-details"><b className="candidate-name">{p.name}</b><br />Age {p.age}</p>
          </div>
          <dl>
            <dt><Label text="Occupation" /></dt><dd>{p.occupation}</dd>
            <dt><Label text="Personality" /></dt><dd>{p.trait}</dd>
            <dt><Label text="Means" /></dt><dd>{wealthWord(p.wealth)}</dd>
          </dl>
          <Metrics items={[
            ['Happiness', <Meter label="Happiness" value={p.stats.happiness} tone="bond" number />],
            ['Health', <Meter label="Health" value={p.stats.health} tone="health" number />],
            ['Smarts', <Meter label="Smarts" value={p.stats.smarts} tone="smarts" number />],
            ['Looks', <Meter label="Looks" value={p.stats.looks} number />],
          ]} />
        </>
      ) : (
        <>
          <p className="profile-details"><b className="candidate-name">{p.name}</b> caught your eye. Looks are all you have to go on.</p>
          <Metrics items={[['Looks', <Meter label="Looks" value={p.stats.looks} number />]]} />
        </>
      )}
      <div className="button-row candidate-choices">
        <button className="btn primary" onClick={() => answer(true)}><span aria-hidden="true">{words.yes[0]}</span> {words.yes[1]}</button>
        <button className="btn secondary" onClick={() => answer(false)}><span aria-hidden="true">{words.no[0]}</span> {words.no[1]}</button>
      </div>
    </Modal>
  )
}
