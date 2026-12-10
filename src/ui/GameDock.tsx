import {useGame} from '../app/GameContext.tsx'
import {sectionOf, type Page, type Section} from '../app/navigation.ts'
import {Icon} from './Icon.tsx'
import {capitalize, primaryStats, statEmoji} from './theme.ts'

export function GameDock({page}: {page: Page}) {
  const {life: l, go, back, canGoBack, open, ageUp} = useGame()
  const section = sectionOf(page)
  const inSchool = l.age < 18 || !!l.enrolled
  const destinations: {page: Section; label: string; emoji: string; color: string}[] = [
    {page: 'Career', label: inSchool ? 'School' : 'Career', emoji: inSchool ? '🎓' : '💼', color: 'orange'},
    {page: 'Assets', label: 'Assets', emoji: '💰', color: 'aqua'},
    {page: 'Relationships', label: 'Relationships', emoji: '💞', color: 'pink'},
    {page: 'Activities', label: 'Activities', emoji: '🧭', color: 'violet'},
  ]
  // A moment held back by a hearing still waits after it: the orb brings it up.
  const ageLabel = !l.alive ? 'Legacy' : l.pending ? 'Decide' : l.charge ? 'Hearing' : l.moments.length ? 'Decide' : 'Age up'

  const dockItem = (d: (typeof destinations)[number]) => (
    <button key={d.page} className={'dock-item ' + (section === d.page ? 'selected' : '')}
      onClick={() => go(page === d.page ? 'Life overview' : d.page)} aria-current={section === d.page ? 'page' : undefined}>
      <span className={'dock-icon ' + d.color} aria-hidden="true">{d.emoji}</span><b>{d.label}</b>
    </button>
  )

  return (
    <footer className="game-footer">
      {page === 'Life overview' && canGoBack && (
        <button className="back-float" onClick={back}><Icon name="back" size={16} />Back</button>
      )}
      <nav className="action-dock" aria-label="Life actions">
        {destinations.slice(0, 2).map(dockItem)}
        <div className="age-slot">
          <button className="age-orb" onClick={ageUp}><Icon name={l.alive ? 'plus' : 'journal'} size={32} /><span>{ageLabel}</span></button>
        </div>
        {destinations.slice(2).map(dockItem)}
      </nav>
      <div className="footer-stats">
        {primaryStats.map(s => (
          <button key={s} onClick={() => open({kind: 'profile'})} className={'footer-stat ' + s}
            aria-label={`${capitalize(s)} ${l.stats[s]} percent. View character stats.`}>
            <span className="meter-label"><span aria-hidden="true">{statEmoji[s]}</span>{capitalize(s)}</span>
            <span className="meter-track"><i style={{width: l.stats[s] + '%'}} /></span>
            <b>{l.stats[s]}%</b>
          </button>
        ))}
      </div>
    </footer>
  )
}
