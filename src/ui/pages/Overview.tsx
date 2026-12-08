import {useGame} from '../../app/GameContext.tsx'
import {Journal} from '../Journal.tsx'

export function Overview() {
  const {life: l} = useGame()
  return (
    <div className="play-grid">
      <Journal key={l.id} l={l} />
    </div>
  )
}
