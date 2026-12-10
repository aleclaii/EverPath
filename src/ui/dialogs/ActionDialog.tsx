import {useGame} from '../../app/GameContext.tsx'
import {takeBars} from '../../sim/bars.ts'
import {findAction, findInteraction} from '../../sim/actions/index.ts'
import {energyLeft} from '../../sim/energy.ts'
import {formatMoney} from '../../sim/queries.ts'
import {visibleStats, type Effects, type Life} from '../../sim/types.ts'
import {Label} from '../components.tsx'
import {Modal} from '../Modal.tsx'
import {bondChange, changes} from '../outcome.ts'
import {actionEmoji, capitalize, statEmoji} from '../theme.ts'

/** "😊 +4 Happiness · 🧠 +2 Smarts" for an action's visible stat changes, or '' when it changes none. */
function previewText(effects: Effects) {
  return visibleStats.filter(s => effects[s]).map(s => `${statEmoji[s]} ${effects[s]! > 0 ? '+' : '−'}${Math.abs(effects[s]!)} ${capitalize(s)}`).join(' · ')
}

/** Details and confirmation for one action, or for an interaction with a person when `personId` is set. */
export function ActionDialog({actionId, personId}: {actionId: string; personId?: string}) {
  const {life: l, update, show, open} = useGame()
  const resolve = (life: Life) => personId ? findInteraction(life, personId, actionId) : findAction(life, actionId)
  const action = resolve(l)
  if (!action) return null
  const energy = energyLeft(l)

  const perform = () => {
    // Look the action up again on the copy of the save that update() changes.
    let message = ''
    const next = update(life => { message = resolve(life)?.perform() ?? '' })
    // Bars the action left for the card (a fight's damage, how a talk went); most leave none.
    const bars = takeBars()
    const bond = personId ? bondChange(l, next, personId) : null
    // A date or hookup shows the person first; their popup ends on the result card.
    if (next.candidate && next.candidate.person.id !== l.candidate?.person.id) return open({kind: 'candidate', before: l, from: {tag: action.group, title: action.name, emoji: actionEmoji(action)}, bars})
    show({tag: action.group, emoji: actionEmoji(action), title: action.name, lines: [{text: message}], changes: [...changes(l, next), ...(bond ? [bond] : [])], bars}, true)
  }

  return (
    <Modal title={action.name}>
      <div className="action-detail">
        <span className="square green"><span aria-hidden="true">{actionEmoji(action)}</span></span>
        <p>{action.description}</p>
        <dl>
          <dt><Label text="Cost" /></dt><dd>{action.cost ? formatMoney(l, action.cost) : 'Free'}</dd>
          <dt><Label text="Effect this year" /></dt><dd>{action.remaining === Infinity ? 'Every time' : action.remaining ? `${action.remaining} more ${action.remaining === 1 ? 'time' : 'times'}` : 'Used up until you age up'}</dd>
          {energy !== null && action.remaining !== Infinity && action.remaining > 0 && <><dt><Label text="Energy" /></dt><dd>1 of {energy} left</dd></>}
          {action.preview && previewText(action.preview) && <><dt><Label text="Changes" /></dt><dd>{previewText(action.preview)}</dd></>}
        </dl>
        {action.reason && <p className="notice"><span aria-hidden="true">🔒</span> {action.reason}</p>}
        <button className="btn primary" disabled={!!action.reason} onClick={perform}>{action.name}</button>
      </div>
    </Modal>
  )
}
