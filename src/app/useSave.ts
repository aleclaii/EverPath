import {useEffect, useState} from 'react'
import {loadSave, parseSave, saveKey, writeSave} from './storage.ts'

/** Game state backed by localStorage, kept in sync with other open tabs. */
export function useSave(onExternalChange: () => void) {
  const [loaded] = useState(loadSave)
  const [save, setSave] = useState(loaded.save)
  const [writeFailed, setWriteFailed] = useState(false)

  useEffect(() => {
    if (loaded.canPersist) setWriteFailed(!writeSave(save))
  }, [save, loaded.canPersist])

  useEffect(() => {
    const sync = (e: StorageEvent) => {
      const next = e.key === saveKey && e.newValue ? parseSave(e.newValue) : null
      if (next) {
        setSave(next)
        onExternalChange()
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [onExternalChange])

  const warning = writeFailed ? 'Device storage is unavailable. Keep this tab open to continue playing.' : loaded.warning
  return {save, setSave, warning}
}
