// ============================================================
// What a page does with unfinished separations, and how often
// ============================================================
//
// Jobs are picked up again at every return to the tab. The parts of songs
// that were deleted during a split are cleared once a page: nothing new can
// be left behind, and the look through the library has a cost.

import { createRoot } from 'solid-js'
import { expect, it, vi } from 'vitest'

const store = vi.hoisted(() => ({
  isSessionStoreReady: vi.fn(() => true),
  resumableServerSessions: vi.fn(() => Promise.resolve([])),
  getAllUvrSessions: vi.fn(() => []),
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...store,
}))
vi.mock('@/db/services/split-parts-service', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  clearPartsOfDeletedSongs: vi.fn(() => Promise.resolve(0)),
}))

import { clearPartsOfDeletedSongs } from '@/db/services/split-parts-service'
import { installAutoResume } from '@/lib/uvr-auto-resume'

it('clears the parts of deleted songs once a page, not at each return', () => {
  const dispose = createRoot((off) => {
    installAutoResume()
    return off
  })
  document.dispatchEvent(new Event('visibilitychange'))
  window.dispatchEvent(new Event('online'))

  expect(store.resumableServerSessions.mock.calls.length).toBeGreaterThan(1)
  expect(clearPartsOfDeletedSongs).toHaveBeenCalledTimes(1)
  dispose()
})
