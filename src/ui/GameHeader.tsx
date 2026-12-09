import {useGame} from '../app/GameContext.tsx'
import {countries} from '../data/countries.ts'
import {energyLeft, energyMax} from '../sim/energy.ts'
import {chapter, formatMoney, jobTitle} from '../sim/queries.ts'
import {Icon} from './Icon.tsx'
import {avatar} from './theme.ts'

export function GameHeader({warning}: {warning: string}) {
  const {life: l, open, go} = useGame()
  const energy = energyLeft(l)
  const schoolIcon = (l.age < 18 && !l.dropped) || l.enrolled ? '🎓' : '💼'
  return (
    <>
      <header className="masthead">
        <div className="mast-left">
          <button className="mast-menu" aria-label="Open game menu" onClick={() => open({kind: 'menu'})}><Icon name="menu" size={21} /></button>
          <button className="game-logo" onClick={() => go('Life overview')} aria-label="Everpath life overview">
            <img src={import.meta.env.BASE_URL + 'leaf.svg'} alt="" /><span>Everpath<small>Life simulator</small></span>
          </button>
        </div>
        <div className="mast-tools">
          <button className="mast-library" aria-label="Saved lives" onClick={() => open({kind: 'lives'})}><span className="mast-emoji" aria-hidden="true">📂</span><span>Saved lives</span></button>
          <button className="mast-new" onClick={() => open({kind: 'new'})}><span className="mast-emoji" aria-hidden="true">🌱</span>New life</button>
        </div>
      </header>

      <div className="character-bar">
        <button className="profile-button" onClick={() => open({kind: 'profile'})} aria-label={`View ${l.name}’s character profile`}>
          <span className="portrait" aria-hidden="true">{avatar(l.age, l.gender)}</span>
          <span className="identity">
            <b>{l.name}</b>
            <small><span>{countries[l.country].flag} {l.city}</span><i>·</i><span>{schoolIcon} {jobTitle(l)}</span></small>
          </span>
        </button>
        <button className="cash" onClick={() => go('Assets')}><b>{formatMoney(l, l.money)}</b><small>Bank balance</small></button>
      </div>

      <div className="year-band">
        <div>
          <span className="age-pill">🎂 Age {l.age}</span>
          {energy !== null && l.alive && <span className="age-pill energy-pill" role="img" aria-label={`${energy} of ${energyMax(l)} energy left this year`}>⚡ {energy}/{energyMax(l)}</span>}
          <span className="chapter-line">{chapter(l.age)}<i>·</i>{l.birthYear + l.age}</span>
        </div>
      </div>
      {warning && <p className="storage-warning" role="alert">{warning}</p>}
    </>
  )
}
