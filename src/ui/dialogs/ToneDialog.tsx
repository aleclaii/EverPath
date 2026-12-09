import {useGame} from '../../app/GameContext.tsx'
import {toneKnobs, tones, type Tone} from '../../data/tones.ts'
import {setTone} from '../../sim/tone.ts'
import {Icon} from '../Icon.tsx'
import {Modal} from '../Modal.tsx'

/** Choose how the rest of this life's story should feel. */
export function ToneDialog() {
  const {life: l, update, show} = useGame()
  const choose = (tone: Tone) => {
    let text = ''
    update(life => { text = setTone(life, tone) })
    show({tag: 'Story tone', emoji: toneKnobs[tone].emoji, title: tone, lines: [{text}], changes: []}, true)
  }
  return (
    <Modal title="Story tone">
      <p className="profile-details">The tone sets how often setbacks come, how hopeful stories are, and how big the swings feel. You can change it at any time.</p>
      <div className="actions-grid">
        {tones.map(tone => (
          <button className="action-tile" key={tone} onClick={() => choose(tone)} aria-current={tone === l.tone || undefined}>
            <span className="square sand"><span aria-hidden="true">{toneKnobs[tone].emoji}</span></span>
            <span className="tile-content"><b>{tone}{tone === l.tone ? ' (current)' : ''}</b><small>{toneKnobs[tone].description}</small></span>
            <Icon name={tone === l.tone ? 'check' : 'more'} size={15} />
          </button>
        ))}
      </div>
    </Modal>
  )
}
