import {useGame} from '../../app/GameContext.tsx'
import type {Section} from '../../app/navigation.ts'
import {statNames} from '../../sim/types.ts'
import {Metrics, StatCard} from '../components.tsx'
import {Icon} from '../Icon.tsx'
import {Journal} from '../Journal.tsx'
import {Modal} from '../Modal.tsx'
import {Firsts, SkillList} from '../school.tsx'
import {diminishingNote, statHelp} from '../theme.ts'

const menuPages: [Section, string][] = [
  ['Life overview', 'life'], ['Relationships', 'people'], ['Activities', 'activities'],
  ['Career', 'briefcase'], ['Assets', 'wallet'], ['Achievements', 'trophy'],
]

/** Pages end in a chevron; Saved lives, Story tone and How to play open a dialog, so they end in "…". */
export function MenuDialog() {
  const {go, open} = useGame()
  return (
    <Modal title="Game menu">
      <nav className="menu-list" aria-label="Game menu">
        {menuPages.map(([page, icon]) => <button key={page} onClick={() => go(page)}><Icon name={icon} />{page}<Icon name="right" size={15} /></button>)}
        <button onClick={() => open({kind: 'lives'})}><Icon name="folder" />Saved lives<Icon name="more" size={15} /></button>
        <button onClick={() => open({kind: 'tone'})}><Icon name="dice" />Story tone<Icon name="more" size={15} /></button>
        <button onClick={() => open({kind: 'help'})}><Icon name="help" />How to play<Icon name="more" size={15} /></button>
      </nav>
    </Modal>
  )
}

export function HelpDialog() {
  return (
    <Modal title="How to play">
      <div className="help">
        <p>Each press of <b>Age up</b> moves your life forward one year. Read the event and choose how to respond. Your choice can open another story later.</p>
        <p>Do as much as you like each year. Most actions only make a difference <b>up to three times a year</b>, like studying, working out or spending time with someone. After that they wait for your next birthday. Income, expenses, and family changes happen when you age up.</p>
        <p><b>New life</b> starts at birth. Switch characters under Saved lives. After a life ends, a surviving child can inherit and carry on the family story.</p>
        <p>Progress saves in this browser on this device. Currency and economic rules are fictional game values.</p>
      </div>
    </Modal>
  )
}

export function ProfileDialog() {
  const {life: l} = useGame()
  return (
    <Modal title="Character profile">
      <Metrics items={[['Personality', l.trait], ['Family background', l.wealth], ['Story tone', l.tone]]} />
      <div className="profile-details"><span>{l.gender}</span> · Born {l.birthday}, {l.birthYear} in {l.birthCountry}</div>
      <div className="all-stats">{statNames.map(s => <StatCard key={s} name={s} value={l.stats[s]} help={statHelp[s]} />)}</div>
      <p className="profile-details">{diminishingNote}</p>
      <h3 className="profile-heading">Skills</h3>
      <SkillList l={l} />
      {l.firsts.length > 0 && <><h3 className="profile-heading">Firsts</h3><Firsts l={l} /></>}
    </Modal>
  )
}

export function JournalDialog() {
  const {life} = useGame()
  return <Modal title="Your complete journal"><Journal l={life} /></Modal>
}
