import type {ReactNode} from 'react'
import {useGame} from '../app/GameContext.tsx'
import type {Page} from '../app/navigation.ts'
import type {Action} from '../sim/actions/index.ts'
import type {Stat} from '../sim/types.ts'
import {Icon} from './Icon.tsx'
import {capitalize, groupTone} from './theme.ts'

export function Metrics({items}: {items: [label: string, value: ReactNode][]}) {
  return (
    <div className="metrics">
      {items.map(([label, value]) => <div key={label}><small>{label}</small><strong>{value}</strong></div>)}
    </div>
  )
}

export function StatCard({name, value, help}: {name: Stat; value: number; help?: string}) {
  return (
    <div className={'stat-card ' + name}>
      <div className="stat-label"><span className="stat-icon"><Icon name={name} size={17} /></span>{capitalize(name)}</div>
      <div className="stat-value">{value}<span>%</span></div>
      <div className="track"><i style={{width: value + '%'}} /></div>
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
          <span className={'square ' + groupTone(a.group)}>{a.emoji ? <span aria-hidden="true">{a.emoji}</span> : <Icon name={a.icon} />}</span>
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
        <h1>{title}</h1>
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
      <h2>{title}</h2>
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
