import {yearCauses} from '../sim/causes.ts'
import {useCallback, useLayoutEffect, useState} from 'react'
import {discover} from '../sim/achievements.ts'
import type {Life, Save} from '../sim/types.ts'
import {advance} from '../sim/year.ts'
import {DialogView} from '../ui/dialogs/index.tsx'
import {GameDock} from '../ui/GameDock.tsx'
import {GameHeader} from '../ui/GameHeader.tsx'
import {Overview} from '../ui/pages/Overview.tsx'
import {SectionPage} from '../ui/pages/SectionPage.tsx'
import {SubPageView} from '../ui/pages/SubPages.tsx'
import {changes, newLines, type Outcome} from '../ui/outcome.ts'
import {chapter} from '../sim/queries.ts'
import {GameContext, type Game} from './GameContext.tsx'
import {pageKey, type Dialog, type Page} from './navigation.ts'
import {useSave} from './useSave.ts'

export function App() {
  // Visited pages, newest last, with each one's scroll position for Back.
  const [history, setHistory] = useState<{page: Page; scroll: number}[]>([{page: 'Life overview', scroll: 0}])
  const [historyLife, setHistoryLife] = useState('')
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const close = useCallback(() => setDialog(null), [])
  const {save, setSave, warning} = useSave(close)
  const life = save.lives.find(l => l.id === save.active)!
  if (historyLife !== life.id) {
    // Another life's pages may name people this life doesn't have.
    setHistoryLife(life.id)
    setHistory([{page: 'Life overview', scroll: 0}])
    // A date or hookup still waiting for an answer (after a reload) comes back up.
    if (life.candidate) setDialog({kind: 'candidate'})
  }
  const {page, scroll} = history.at(-1)!
  const scroller = () => document.querySelector('.play-area')
  useLayoutEffect(() => {
    // The journal scrolls itself to the newest entry.
    if (page !== 'Life overview') scroller()?.scrollTo(0, scroll)
  }, [history])

  // Simulation code mutates; React state must not be, so every change works on a copy.
  function update(change: (life: Life, save: Save) => void) {
    const next = structuredClone(save)
    const active = next.lives.find(l => l.id === next.active)!
    change(active, next)
    discover(active)
    next.earned = [...new Set([...next.earned, ...next.lives.flatMap(l => l.achievements)])]
    setSave(next)
    return next.lives.find(l => l.id === next.active)!
  }

  function go(target: Page) {
    setDialog(null)
    if (pageKey(target) === pageKey(page)) return
    const here = {page, scroll: scroller()?.scrollTop ?? 0}
    setHistory(h => [...h.slice(0, -1), here, {page: target, scroll: 0}].slice(-50))
  }

  function back() {
    setDialog(null)
    setHistory(h => h.length > 1 ? h.slice(0, -1) : [{page: 'Life overview', scroll: 0}])
  }

  function ageUp() {
    if (!life.alive) return setDialog({kind: 'summary'})
    if (life.pending) return setDialog({kind: 'decision'})
    if (life.charge) return go('Activities')
    const next = update(l => { advance(l) })
    if (!next.alive) setDialog({kind: 'summary'})
    else if (next.pending) setDialog({kind: 'decision', before: life})
    else show({tag: chapter(next.age), emoji: '🎂', title: `Age ${next.age}`, lines: [...newLines(life, next), ...yearCauses(next)], changes: changes(life, next)})
  }

  const show = (outcome: Outcome, toJournal = false) => setDialog({kind: 'result', outcome, toJournal})
  const game: Game = {save, life, page, update, go, back, canGoBack: history.length > 1, open: setDialog, close, show, ageUp}

  return (
    <GameContext.Provider value={game}>
      <div className="game-shell">
        <GameHeader warning={warning} />
        <main className="play-area" key={pageKey(page) + life.id} aria-label={typeof page === 'string' ? page : page.kind}>
          {page === 'Life overview' ? <Overview /> : typeof page === 'string' ? <SectionPage page={page} /> : <SubPageView page={page} />}
        </main>
        <GameDock page={page} />
        {dialog && <DialogView dialog={dialog} />}
      </div>
    </GameContext.Provider>
  )
}
