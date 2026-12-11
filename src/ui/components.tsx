import {statBands, statWord, type HiddenStat} from '../data/statWords.ts'
import type {ReactNode} from 'react'
import {useGame} from '../app/GameContext.tsx'
import type {Page} from '../app/navigation.ts'
import type {Action} from '../sim/actions/index.ts'
import type {Stat} from '../sim/types.ts'
import {Icon} from './Icon.tsx'
import {actionEmoji, capitalize, emojiFor, groupTone, statEmoji} from './theme.ts'

/** Text with its emoji in front (see `emojiFor` in theme.ts). The emoji is hidden from screen readers. */
export function Label({text, emoji = emojiFor(text)}: {text: string; emoji?: string}) {
  return <>{emoji && <span className="label-emoji" aria-hidden="true">{emoji}</span>}{text}</>
}

export function Metrics({items}: {items: [label: string, value: ReactNode][]}) {
  return (
    <div className="metrics">
      {items.map(([label, value]) => <div key={label}><small><Label text={label} /></small><strong>{value}</strong></div>)}
    </div>
  )
}

/** Bar colors for 0–100 values (see `.meter` in base.css). Leave it out to use the surrounding `--tone`, as stat cards do. */
export type MeterTone = 'bond' | 'grade' | 'popularity' | 'fame' | 'health' | 'smarts' | 'looks' | 'damage' | 'good'

/**
 * A 0–100 value drawn as a bar instead of a bare percentage. Screen readers hear the label and the
 * number. `number` adds a small visible number where the exact value matters; `mark` draws a tick
 * at a target, such as the fame the next rank needs. Inside a button, whose contents screen readers
 * read as plain text, pass `inButton` so the value is spoken as part of the button's name.
 */
export function Meter({label, value, tone, number, mark, inButton}: {label: string; value: number; tone?: MeterTone; number?: boolean; mark?: number; inButton?: boolean}) {
  const v = Math.round(Math.max(0, Math.min(100, value)))
  if (inButton) return (
    <span className={'meter ' + (tone ?? '')}>
      <span className="sr-only">{label} {v}%</span>
      <span className="track" aria-hidden="true"><i style={{width: v + '%'}} /></span>
    </span>
  )
  return (
    <span className={'meter ' + (tone ?? '')} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v}
      aria-valuetext={mark === undefined ? `${v}%` : `${v}%, needs ${mark}%`}>
      <span className="track"><i style={{width: v + '%'}} />{mark !== undefined && <b className="meter-mark" style={{left: mark + '%'}} />}</span>
      {number && <small aria-hidden="true">{v}</small>}
    </span>
  )
}

export function StatCard({name, value, help}: {name: Stat; value: number; help?: string}) {
  return (
    <div className={'stat-card ' + name}>
      <div className="stat-label"><span className="stat-icon" aria-hidden="true">{statEmoji[name]}</span>{capitalize(name)}</div>
      {statBands[name as HiddenStat]
        ? <p className="stat-word">{statWord(name, value)}</p>
        : <Meter label={capitalize(name)} value={value} number />}
      {help && <p className="stat-help">{help}</p>}
    </div>
  )
}

/** Actions that go to another page rather than opening the action card. */
export const opensPage = (a: Action) => a.opens === 'market' || a.opens === 'world'

/**
 * What a row's right edge says it does: a chevron opens a page, "…" acts or opens options,
 * a check means it's done for the year and a lock means it isn't available yet.
 */
const rowEnd = (a: Action) => a.reason ? 'lock' : !a.remaining ? 'check' : opensPage(a) ? 'right' : 'more'

/**
 * Full-width action rows. Actions the player can't take yet stay listed, greyed out, with the reason
 * above their description; tapping one opens its card, which explains the same.
 */
export function ActionList({items, choose}: {items: Action[]; choose: (action: Action) => void}) {
  return (
    <div className="actions-grid">
      {items.map(a => (
        <button className={'action-tile' + (a.reason ? ' locked' : '')} key={a.id} onClick={() => choose(a)}>
          <span className={'square ' + groupTone(a.group)}><span aria-hidden="true">{actionEmoji(a)}</span></span>
          <span className="tile-content"><b>{a.name}</b>{a.reason && <small className="row-reason">{a.reason}</small>}<small>{a.description}</small></span>
          <Icon name={rowEnd(a)} size={15} />
        </button>
      ))}
    </div>
  )
}

/** Panel heading with an emoji. */
export function PanelHead({emoji, title, children}: {emoji: string; title: string; children?: ReactNode}) {
  return (
    <div className="panel-head">
      <div className="heading-icon"><span className="section-emoji" aria-hidden="true">{emoji}</span><h2>{title}</h2></div>
      {children}
    </div>
  )
}

/** A page's title bar, with Back to the previous page. */
export function PageFrame({title, children}: {title: string; children: ReactNode}) {
  const {back, canGoBack} = useGame()
  return (
    <div className="system-content">
      <div className="system-title">
        <button className="btn subtle" onClick={back}><Icon name="back" size={15} />{canGoBack ? 'Back' : 'Journal'}</button>
        <h1><Label text={title} /></h1>
      </div>
      {children}
    </div>
  )
}

/** A button to another page; `locked` explains why its contents aren't available yet, and greys the row out. */
export interface NavItem {emoji: string; title: string; detail: string; page: Page; locked?: string}

/** A titled list of buttons that open other pages; renders nothing when empty. */
export function NavSection({title, items}: {title: string; items: NavItem[]}) {
  const {go} = useGame()
  if (!items.length) return null
  return (
    <section className="action-section">
      <h2><Label text={title} /></h2>
      <div className="actions-grid">
        {items.map(item => (
          <button className={'action-tile' + (item.locked ? ' locked' : '')} key={item.title} onClick={() => go(item.page)}>
            <span className="square sand"><span aria-hidden="true">{item.emoji}</span></span>
            <span className="tile-content"><b>{item.title}</b>{item.locked ? <small className="row-reason">{item.locked}</small> : <small>{item.detail}</small>}</span>
            <Icon name={item.locked ? 'lock' : 'right'} size={15} />
          </button>
        ))}
      </div>
    </section>
  )
}
