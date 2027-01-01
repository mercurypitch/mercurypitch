// ============================================================
// First song: a broken-off song, and the tab that may still be splitting it
// ============================================================

import { createRoot } from 'solid-js'
import { afterEach, expect, it, vi } from 'vitest'
import { BROKEN_OFF_MESSAGE } from '@/lib/broken-off-song'
import type { UvrSession } from '@/stores/uvr-store'

const SONG: UvrSession = {
  sessionId: 'song-1',
  status: 'error',
  error: BROKEN_OFF_MESSAGE,
  progress: 30,
  processingMode: 'local',
  createdAt: 1,
}
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isSessionStoreReady: () => true,
  getAllUvrSessionsReactive: () => [SONG],
}))

import type { FirstSong } from './first-song-store'
import { createFirstSong } from './first-song-store'

/** The browser's own locks, as the store asks for them. */
function browserHolds(...names: string[]): void {
  vi.stubGlobal('navigator', {
    locks: { query: async () => ({ held: names.map((name) => ({ name })) }) },
  })
}
const settled = () => new Promise((done) => setTimeout(done, 5))

let stop: () => void = () => {}
const open = (): FirstSong =>
  createRoot((dispose) => {
    stop = dispose
    return createFirstSong()
  })

afterEach(() => {
  stop()
  vi.unstubAllGlobals()
})

it('is offered again when no tab is at work on it', async () => {
  browserHolds('mp:split:another-song')
  const first = open()
  // Not before the browser has answered.
  expect(first.brokenOff()).toBeNull()
  await settled()
  expect(first.brokenOff()?.sessionId).toBe('song-1')
})

it('is left to the tab that is splitting it', async () => {
  browserHolds('mp:split:song-1')
  const first = open()
  await settled()
  expect(first.brokenOff()).toBeNull()
})
