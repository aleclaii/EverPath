import {useGame} from '../../app/GameContext.tsx'
import {achievements} from '../../data/achievements.ts'
import {continueLife} from '../../sim/life.ts'
import {livingChildren} from '../../sim/people.ts'
import {formatMoney, netWorth} from '../../sim/queries.ts'
import {Label, Metrics} from '../components.tsx'
import {Modal} from '../Modal.tsx'

/** Shown when a life has ended. */
export function SummaryDialog() {
  const {life: l, update, go, open} = useGame()
  const heirs = l.inherited ? [] : livingChildren(l)
  const continueAs = (childId: string) => {
    update((life, save) => {
      const heir = continueLife(life, childId)
      save.lives.push(heir)
      save.active = heir.id
    })
    go('Life overview')
  }
  return (
    <Modal title="A life remembered">
      <div className="summary-hero">
        <span className="summary-emoji" aria-hidden="true">🌳</span>
        <h3>{l.name}</h3>
        <p>{l.birthYear} – {l.birthYear + l.age} · Generation {l.generation}</p>
      </div>
      <Metrics items={[['Years lived', l.age], ['Final net worth', formatMoney(l, netWorth(l))], ['Journal entries', l.entries.length]]} />
      <p>{l.name} lived in {l.city} and left behind {l.family.filter(p => p.alive).length} living connections.</p>
      <h3><Label text="Career history" /></h3>
      <p>{l.careers.join(' → ') || 'A life outside formal employment.'}</p>
      <h3><Label text="Achievements this life" /></h3>
      <ul className="summary-achievements">
        {achievements.filter(a => l.achievements.includes(a.id)).map(a => (
          <li key={a.id}><span aria-hidden="true">{a.emoji}</span> {a.name}{l.newAchievements.includes(a.id) && <> <strong className="new-mark">New</strong></>}</li>
        ))}
      </ul>
      {heirs.length > 0 && (
        <>
          <h3><Label text="Continue this family" /></h3>
          {heirs.map(p => <button className="btn secondary" key={p.id} onClick={() => continueAs(p.id)}>Continue as {p.name}</button>)}
        </>
      )}
      <div className="button-row">
        <button className="btn subtle" onClick={() => open({kind: 'journal'})}><span aria-hidden="true">📖</span> Read the journal</button>
        <button className="btn primary" onClick={() => open({kind: 'new'})}><span aria-hidden="true">🌱</span> Start a new life</button>
      </div>
    </Modal>
  )
}
