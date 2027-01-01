// ============================================================
// Songs waiting — who sees the line on Home, and how it goes
// ============================================================

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { UvrSession } from '@/stores/uvr-store'

const [balance, setBalance] = createSignal<number | null>(null)
const [sessions, setSessions] = createSignal<UvrSession[]>([])
const list = vi.hoisted(() => ({ has: false }))
/** The balance as the server has it: nobody knows it before they ask. */
const refreshCredits = vi.hoisted(() => vi.fn())

vi.mock('@/lib/standalone-account', () => ({
  credits: () => balance(),
  giftCredits: () => balance() ?? 0,
  offer: () => null,
  refreshCredits,
}))
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  accountHeld: () => true,
  currentAccountId: () => 'user-1',
}))
vi.mock('@/db/services/song-manifest-service', () => ({
  accountHasSongs: () => Promise.resolve(list.has),
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isSessionStoreReady: () => true,
  getAllUvrSessionsReactive: () => sessions(),
}))

import { SongsWaiting } from './SongsWaiting'

beforeEach(() => {
  localStorage.clear()
  list.has = false
  refreshCredits.mockImplementation(async () => setBalance(5))
})
afterEach(() => {
  cleanup()
  setBalance(null)
  setSessions([])
  vi.clearAllMocks()
})

it('asks nothing about an account that has songs', async () => {
  list.has = true
  render(() => <SongsWaiting />)
  await new Promise((done) => setTimeout(done, 20))
  expect(refreshCredits).not.toHaveBeenCalled()
  expect(screen.queryByTestId('songs-waiting')).toBeNull()
})

it('goes with the first song', async () => {
  render(() => <SongsWaiting />)
  await waitFor(() => screen.getByTestId('songs-waiting'))
  setSessions([
    { sessionId: 'song-1', status: 'completed', progress: 100, createdAt: 1 },
  ])
  expect(screen.queryByTestId('songs-waiting')).toBeNull()
})

// Last: No thanks holds for the page, and so for whatever came after it here.
it('leads an account that has not used its songs to Karaoke Night', async () => {
  render(() => <SongsWaiting />)
  await screen.findByText('Five free songs are waiting')
  expect(screen.getByRole('link', { name: 'Add a song' })).toHaveAttribute(
    'href',
    '/karaoke-night',
  )
  fireEvent.click(screen.getByRole('button', { name: 'No thanks' }))
  expect(screen.queryByTestId('songs-waiting')).toBeNull()
})
