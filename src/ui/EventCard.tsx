import {Fragment, type ReactNode} from 'react'
import {useGame} from '../app/GameContext.tsx'
import {Label, Meter} from './components.tsx'
import {Icon} from './Icon.tsx'
import {Modal} from './Modal.tsx'
import type {Outcome} from './outcome.ts'
import {emojiFor} from './theme.ts'

/** The card used for yearly decisions and for the results of actions, decisions and age ups. */
export function EventCard({tag, emoji, title, children, choices, onClose}: {tag: string; emoji: string; title: string; children: ReactNode; choices: ReactNode; onClose?: () => void}) {
  const {close: closeDialog} = useGame()
  const close = onClose ?? closeDialog
  return (
    <Modal title={title} className="event-card" heading={false} onClose={close}>
      <button aria-label="Close dialog" className="icon-btn event-close" onClick={close}><Icon name="x" /></button>
      <span className="event-tag">{tag}</span>
      <h2 className="event-title"><span aria-hidden="true">{emoji}</span>{title}</h2>
      <div className="event-body">{children}</div>
      <div className="event-choices">{choices}</div>
    </Modal>
  )
}

/** The result of an action, a decision or a year, with what changed. */
export function ResultCard({outcome: o, toJournal}: {outcome: Outcome; toJournal?: boolean}) {
  const {close: closeDialog, go, life, open} = useGame()
  const close = () => {
    if (toJournal) go('Life overview')
    else closeDialog()
    // A year can bring a second story; it follows straight after this card.
    if (life.alive && life.pending) open({kind: 'decision'})
  }
  const lead = o.lines.filter(line => !line.title)
  const listed = o.lines.filter(line => line.title)
  return (
    <EventCard tag={o.tag} emoji={o.emoji} title={o.title} onClose={close} choices={<button onClick={close} autoFocus>Continue</button>}>
      {lead.map((line, i) => <p key={i}>{line.text}</p>)}
      {listed.length > 0 && (
        <ul className="event-lines">
          {listed.map((line, i) => <Fragment key={i}>
            {line.group && line.group !== listed[i - 1]?.group && <li className="line-group">{line.group}</li>}
            <li><span aria-hidden="true">{line.emoji}</span><div><b>{line.title}</b><small>{line.text}</small></div></li>
          </Fragment>)}
        </ul>
      )}
      {o.bars && o.bars.length > 0 && (
        <div className="event-bars">
          {o.bars.map((b, i) => (
            <div key={i}><span><Label text={b.label} emoji={emojiFor(b.label) || '💗'} /></span><Meter label={b.label} value={b.value} tone={b.tone === 'good' ? 'good' : 'damage'} number /></div>
          ))}
        </div>
      )}
      {o.changes.length > 0 && (
        <ul className="event-changes" aria-label="What changed">
          {o.changes.map(c => <li key={c.label} className={c.good ? 'good' : 'bad'}><span aria-hidden="true">{c.emoji}</span>{c.label} <b>{c.amount}</b></li>)}
        </ul>
      )}
      {!lead.length && !listed.length && !o.changes.length && <p>A quiet year.</p>}
    </EventCard>
  )
}
