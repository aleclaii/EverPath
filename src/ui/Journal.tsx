import {useLayoutEffect, useRef, useState} from 'react'
import type {Life} from '../sim/types.ts'
import {PanelHead} from './components.tsx'
import {Icon} from './Icon.tsx'
import {categoryTheme} from './theme.ts'

const ALL = 'All events'

export function Journal({l}: {l: Life}) {
  const [filter, setFilter] = useState(ALL)
  // Entries are stored newest first; the journal reads oldest first, so the latest year is at the bottom.
  const rows = l.entries.filter(e => filter === ALL || e.category === filter).reverse()
  const end = useRef<HTMLDivElement>(null)
  const latest = rows.at(-1)?.id
  useLayoutEffect(() => { end.current?.scrollIntoView({block: 'end'}) }, [latest])
  const categories = [ALL, ...new Set(l.entries.map(e => e.category))]
  return (
    <section className="panel journal">
      <PanelHead emoji="📖" title="Life journal">
        <label className="filter">
          <Icon name="filter" size={14} />
          <select aria-label="Filter journal events" value={filter} onChange={e => setFilter(e.target.value)}>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
          <Icon name="down" size={12} />
        </label>
      </PanelHead>
      <div className="timeline">
        {rows.map(e => {
          const {emoji, tone} = categoryTheme(e.category)
          return (
            <article key={e.id} className="timeline-entry">
              <span className={'event-icon square ' + tone}><span aria-hidden="true">{emoji}</span></span>
              <div>
                <div className="event-meta"><b>Age {e.age}</b><span className="middot">·</span><span>{e.category}</span></div>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
              </div>
            </article>
          )
        })}
        <div ref={end} />
      </div>
    </section>
  )
}
