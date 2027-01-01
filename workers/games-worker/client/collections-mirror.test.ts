// ============================================================
// Collection mirror — a store that doesn't open
// ============================================================

import { afterEach, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import { openMirror } from './collections-mirror'

// It stays: a store may still be opening when the last test is over.
vi.stubGlobal('window', globalThis)

const asleep = new BroadcastChannel('store')
let words = 0
asleep.onmessage = () => {
  words += 1
}

afterEach(() => {
  asleep.close()
  vi.useRealTimers()
})

/** As long as a word takes from one page to another. */
const aMoment = () => new Promise((resolve) => setTimeout(resolve, 20))

function madeStore(): Promise<IDBDatabase> {
  return new Promise((resolve) => {
    const request = window.indexedDB.open('store', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('kept')
    request.onsuccess = () => resolve(request.result)
  })
}

// Chrome: a page that was left while it made the store, and is kept asleep,
// keeps everybody else waiting. A word on its channel ends it.
it('calls out to whoever sleeps on its store, until it opens', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  const request = { result: await madeStore() } as IDBOpenDBRequest
  const factory = { open: () => request } as unknown as IDBFactory
  const all = openMirror('store', factory).all()
  await aMoment()
  expect(words).toBe(1)
  // The page before may fall asleep only after that.
  vi.advanceTimersByTime(1_000)
  await aMoment()
  const called = words
  expect(called).toBeGreaterThan(2)

  request.onsuccess?.(new Event('success'))
  expect(await all).toEqual({})
  vi.advanceTimersByTime(5_000)
  await aMoment()
  expect(words).toBe(called)
})
