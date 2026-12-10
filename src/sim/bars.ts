// Bars waiting for the result card. An action that scores something on a 0–100 scale (a fight's
// damage, how a conversation went) puts bars here, and the card reads them once after the action.

export interface Bar {label: string; value: number; tone: 'good' | 'harm'}

let waiting: Bar[] = []

/** Adds bars for the next result card. */
export function putBars(...bars: Bar[]) {
  waiting.push(...bars)
}

/** The bars waiting for a card. Clears them. */
export function takeBars(): Bar[] {
  const out = waiting
  waiting = []
  return out
}

/** Drops any waiting bars, so a stale one can never reach a card. */
export function clearBars() {
  waiting = []
}
