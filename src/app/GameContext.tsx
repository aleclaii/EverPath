import {createContext, useContext} from 'react'
import type {Life, Save} from '../sim/types.ts'
import type {Outcome} from '../ui/outcome.ts'
import type {Dialog, Page} from './navigation.ts'

export interface Game {
  save: Save
  /** The active life. */
  life: Life
  page: Page
  /** Change a copy of the save; returns the updated active life. */
  update: (change: (life: Life, save: Save) => void) => Life
  /** Open a page; Back returns to the current one. */
  go: (page: Page) => void
  /** Return to the previous page, or the journal when there is none. */
  back: () => void
  canGoBack: boolean
  open: (dialog: Dialog) => void
  close: () => void
  /** Show a result card; with `toJournal`, closing it goes to the journal. */
  show: (outcome: Outcome, toJournal?: boolean) => void
  ageUp: () => void
}

export const GameContext = createContext<Game | null>(null)

export function useGame() {
  const game = useContext(GameContext)
  if (!game) throw Error('useGame must be used inside GameContext')
  return game
}
