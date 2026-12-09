import {useGame} from '../../app/GameContext.tsx'
import {Icon} from '../Icon.tsx'
import {Modal} from '../Modal.tsx'

export function LivesDialog() {
  const {save, life, update, go, open} = useGame()
  const select = (id: string) => {
    update((_, s) => { s.active = id })
    go('Life overview')
  }
  return (
    <Modal title="Saved lives">
      <div className="save-list">
        {save.lives.map(n => (
          <button key={n.id} onClick={() => select(n.id)}>
            <span className="square green"><span aria-hidden="true">{n.alive ? '🌱' : '🕊️'}</span></span>
            <span><b>{n.name}</b><small>Age {n.age} · Generation {n.generation} · {n.alive ? 'Living' : 'Remembered'}</small></span>
            <Icon name={n.id === life.id ? 'check' : 'more'} />
          </button>
        ))}
        <button className="btn primary" onClick={() => open({kind: 'new'})}><span aria-hidden="true">🌱</span> New life</button>
      </div>
    </Modal>
  )
}
