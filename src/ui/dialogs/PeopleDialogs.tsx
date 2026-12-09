import {useGame} from '../../app/GameContext.tsx'
import type {Role} from '../../sim/types.ts'
import {Label} from '../components.tsx'
import {Modal} from '../Modal.tsx'
import {personEmoji} from '../theme.ts'

const treeSections: [label: string, roles: Role[]][] = [
  ['Ancestors', ['Grandparent', 'Great-grandparent']],
  ['Parents & extended family', ['Mother', 'Father', 'Parent', 'Stepparent', 'Aunt', 'Uncle']],
  ['Your generation', ['Sibling', 'Half-sibling', 'Stepsibling', 'Spouse', 'Partner', 'Cousin']],
  ['Children & younger relatives', ['Child', 'Niece or nephew']],
  ['Grandchildren', ['Grandchild']],
]

export function FamilyTreeDialog() {
  const {life: l, go} = useGame()
  return (
    <Modal title="Family tree">
      <div className="tree-list">
        {treeSections.map(([label, roles]) => {
          const members = l.family.filter(p => roles.includes(p.role))
          if (!members.length) return null
          return (
            <section key={label}>
              <h3><Label text={label} /></h3>
              {members.map(p => (
                <button key={p.id} onClick={() => go({kind: 'person', personId: p.id})}>
                  <span aria-hidden="true">{personEmoji(p)}</span>{p.name}<small>{p.role} · {p.alive ? 'Age ' + p.age : 'Remembered'}</small>
                </button>
              ))}
            </section>
          )
        })}
      </div>
    </Modal>
  )
}
