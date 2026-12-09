import type {ReactNode} from 'react'
import {useGame} from '../app/GameContext.tsx'
import type {Page} from '../app/navigation.ts'
import {findSpecies} from '../data/pets.ts'
import {givenOf} from '../sim/naming.ts'
import type {Person, Pet} from '../sim/types.ts'
import {Label, Meter} from './components.tsx'
import {Icon} from './Icon.tsx'
import {diedLabel} from './relationships.ts'
import {personEmoji} from './theme.ts'

function Row({emoji, title, detail, page, bond}: {emoji: string; title: string; detail: ReactNode; page: Page; bond?: number}) {
  const {go} = useGame()
  return (
    <button className="action-tile person-row" onClick={() => go(page)}>
      <span className="avatar emoji" aria-hidden="true">{emoji}</span>
      <span className="tile-content"><b>{title}</b><small>{detail}</small>{bond !== undefined && <Meter label="Relationship" value={bond} tone="bond" inButton />}</span>
      <Icon name="right" size={15} />
    </button>
  )
}

export function PersonRow({p, detail}: {p: Person; detail?: string}) {
  const {life} = useGame()
  return <Row emoji={personEmoji(p)} title={p.name} page={{kind: 'person', personId: p.id}} bond={p.alive ? p.bond : undefined}
    detail={detail ?? `${p.role} · ${p.alive ? 'Age ' + p.age : diedLabel(life, p)}`} />
}

export function PetRow({pet}: {pet: Pet}) {
  const {life} = useGame()
  return <Row emoji={pet.alive ? findSpecies(pet.species).emoji : '🕊️'} title={pet.name} page={{kind: 'pet', petId: pet.id}} bond={pet.alive ? pet.bond : undefined}
    detail={`${pet.species} · ${pet.alive ? `Age ${pet.age}` : diedLabel(life, pet)}`} />
}

/** A titled list of people, each opening their own page. */
export function PeopleList({title, children}: {title: string; children: ReactNode}) {
  return (
    <section className="action-section">
      <h2><Label text={title} /></h2>
      <div className="actions-grid">{children}</div>
    </section>
  )
}

/** "Arden, Robin and 2 more" */
export function namePreview(people: {name: string; naming?: string}[]) {
  const first = people.slice(0, 2).map(givenOf)
  return people.length > 2 ? `${first.join(', ')} and ${people.length - 2} more` : first.join(' and ')
}
