import {starter} from '../sim/life.ts'
import {migrate} from '../sim/migrate.ts'
import type {Save} from '../sim/types.ts'
import {validSave} from '../sim/validation.ts'

export const saveKey = 'everpath.lives.v1'
/** Where an unreadable save is moved so a new game can save without destroying it. */
export const recoveryKey = 'everpath.lives.v1.unreadable'

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>

export interface LoadedSave {
  save: Save
  /** False when saving would overwrite data we could not read, or storage is unavailable. */
  canPersist: boolean
  warning: string
}

export function parseSave(raw: string): Save | null {
  try {
    const value = migrate(JSON.parse(raw))
    return validSave(value) ? value : null
  } catch {
    return null
  }
}

export function loadSave(storage: KeyValueStore = localStorage): LoadedSave {
  let raw: string | null
  try {
    raw = storage.getItem(saveKey)
  } catch {
    return {save: starter(), canPersist: false, warning: 'Device storage is unavailable. Keep this tab open to continue playing.'}
  }
  if (!raw) return {save: starter(), canPersist: true, warning: ''}
  const save = parseSave(raw)
  if (save) return {save, canPersist: true, warning: ''}

  // Keep a copy of the damaged data, then let the new game save normally.
  try {
    storage.setItem(recoveryKey, raw)
    return {save: starter(), canPersist: true, warning: 'Your saved game could not be read, so a new game has started. A copy of the old data was kept in this browser.'}
  } catch {
    return {save: starter(), canPersist: false, warning: 'Your saved game could not be read. This session is temporary so the old data is not overwritten.'}
  }
}

/** Returns false if the browser refused to store the save. */
export function writeSave(save: Save, storage: KeyValueStore = localStorage) {
  try {
    storage.setItem(saveKey, JSON.stringify(save))
    return true
  } catch {
    return false
  }
}
