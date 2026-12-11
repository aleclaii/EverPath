import {useLayoutEffect, useRef, useState} from 'react'
import type {Entry, Life} from '../sim/types.ts'
import {PanelHead} from './components.tsx'
import {Icon} from './Icon.tsx'
import {categoryTheme} from './theme.ts'

const ALL = 'All events'

/** World headlines that touch the player end with this note (sim/world.ts); the journal shows it as a tag. */
const yourCountry = / This (is|reaches) your country\.$/

/** A line that already opens with an emoji, like a life goal's, uses it as its bullet. */
const leadingEmoji = /^(\p{Extended_Pictographic}\uFE0F?)\s+/u

function bulleted(e: Entry) {
  const lead = e.text.match(leadingEmoji)
  return lead ? {bullet: lead[1], text: e.text.slice(lead[0].length)} : {bullet: categoryTheme(e.category).emoji, text: e.text}
}

/** Consecutive entries of the same age, oldest first. */
function byAge(entries: Entry[]) {
  const years: {age: number; entries: Entry[]}[] = []
  for (const e of entries) {
    const last = years.at(-1)
    if (last?.age === e.age) last.entries.push(e)
    else years.push({age: e.age, entries: [e]})
  }
  return years
}

/**
 * The life story, read like a diary: one heading per age, and under it a plain line for each thing
 * that happened. Titles and icons stay out of the way; stories carry their own scene-setting text.
 */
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
        {byAge(rows).map(year => (
          <section key={year.entries[0].id} className="journal-year">
            <h3>Age {year.age}<small>{l.birthYear + year.age}</small></h3>
            {year.entries.map(e => e.category === 'World'
              // World news keeps its headline, since the line alone wouldn't say where it happened.
              ? <p key={e.id} className="journal-world"><span className="journal-bullet" aria-hidden="true">🌍</span><span><b>{e.title}.</b> {e.text.replace(yourCountry, '')}{yourCountry.test(e.text) && <span className="world-tag">Your country</span>}</span></p>
              // Each line's bullet is its kind of event: 🎓 school, 💼 work, 💞 people and so on.
              : <Line key={e.id} {...bulleted(e)} />)}
          </section>
        ))}
        <div ref={end} />
      </div>
    </section>
  )
}

const Line = ({bullet, text}: {bullet: string; text: string}) =>
  <p><span className="journal-bullet" aria-hidden="true">{bullet}</span><span>{text}</span></p>
