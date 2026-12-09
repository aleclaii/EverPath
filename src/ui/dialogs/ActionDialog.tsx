import {useGame} from '../../app/GameContext.tsx'
import {findAction, findInteraction} from '../../sim/actions/index.ts'
import {energyLeft} from '../../sim/energy.ts'
import {formatMoney} from '../../sim/queries.ts'
import {visibleStats, type Effects, type Life} from '../../sim/types.ts'
import {Icon} from '../Icon.tsx'
import {Modal} from '../Modal.tsx'
import {changes} from '../outcome.ts'
import {capitalize, categoryTheme, statEmoji} from '../theme.ts'

/** "😊 +4 Happiness · 🧠 +2 Smarts" for an action's visible stat changes, or '' when it changes none. */
function previewText(effects: Effects) {
  return visibleStats.filter(s => effects[s]).map(s => `${statEmoji[s]} ${effects[s]! > 0 ? '+' : '−'}${Math.abs(effects[s]!)} ${capitalize(s)}`).join(' · ')
}

/** Details and confirmation for one action, or for an interaction with a person when `personId` is set. */
export function ActionDialog({actionId, personId}: {actionId: string; personId?: string}) {
  const {life: l, update, show} = useGame()
  const resolve = (life: Life) => personId ? findInteraction(life, personId, actionId) : findAction(life, actionId)
  const action = resolve(l)
  if (!action) return null
  const energy = energyLeft(l)

  const perform = () => {
    // Look the action up again on the copy of the save that update() changes.
    let message = ''
    const next = update(life => { message = resolve(life)?.perform() ?? '' })
    show({tag: action.group, emoji: action.emoji ?? categoryTheme(action.group).emoji, title: action.name, lines: [{text: message}], changes: changes(l, next)}, true)
  }

  return (
    <Modal title={action.name}>
      <div className="action-detail">
        <span className="square green">{action.emoji ? <span aria-hidden="true">{action.emoji}</span> : <Icon name={action.icon} size={25} />}</span>
        <p>{action.description}</p>
        <dl>
          <dt>Cost</dt><dd>{action.cost ? formatMoney(l, action.cost) : 'Free'}</dd>
          <dt>Effect this year</dt><dd>{action.remaining === Infinity ? 'Every time' : action.remaining ? `${action.remaining} more ${action.remaining === 1 ? 'time' : 'times'}` : 'Used up until you age up'}</dd>
          {energy !== null && action.remaining !== Infinity && action.remaining > 0 && <><dt>Energy</dt><dd>⚡ 1 of {energy} left</dd></>}
          {action.preview && previewText(action.preview) && <><dt>Changes</dt><dd>{previewText(action.preview)}</dd></>}
        </dl>
        {action.reason && <p className="notice">{action.reason}</p>}
        <button className="btn primary" disabled={!!action.reason} onClick={perform}>{action.name}</button>
      </div>
    </Modal>
  )
}
