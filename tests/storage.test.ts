import assert from 'node:assert/strict'
import test from 'node:test'
import {loadSave, recoveryKey, saveKey, writeSave} from '../src/app/storage.ts'
import {starter} from '../src/sim/life.ts'

function memoryStorage(initial: Record<string, string> = {}, {failWrites = false} = {}) {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (failWrites) throw Error('QuotaExceededError')
      data.set(key, value)
    },
  }
}

test('a valid save round trips', () => {
  const storage = memoryStorage()
  const save = starter()
  assert.equal(writeSave(save, storage), true)
  const loaded = loadSave(storage)
  assert.deepEqual(loaded.save, save)
  assert.equal(loaded.canPersist, true)
  assert.equal(loaded.warning, '')
})

test('an unreadable save is kept aside and the new game can still save', () => {
  const storage = memoryStorage({[saveKey]: '{"version":1,"lives":[]'})
  const loaded = loadSave(storage)
  assert.equal(storage.data.get(recoveryKey), '{"version":1,"lives":[]')
  assert.equal(loaded.canPersist, true)
  assert.match(loaded.warning, /could not be read/)
  assert.equal(writeSave(loaded.save, storage), true)
  assert.deepEqual(loadSave(storage).save, loaded.save)
})

test('an unreadable save is never overwritten when it cannot be kept aside', () => {
  const storage = memoryStorage({[saveKey]: 'not json'}, {failWrites: true})
  const loaded = loadSave(storage)
  assert.equal(loaded.canPersist, false)
  assert.equal(storage.data.get(saveKey), 'not json')
})
