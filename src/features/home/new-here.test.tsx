// ============================================================
// New here — Home before the first practice, and after it
// ============================================================

import { cleanup, render, screen, waitFor } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import type { UvrSession } from '@/stores/uvr-store'

const [sessions, setSessions] = createSignal<UvrSession[]>([])
const [read, setRead] = createSignal(true)
const [streakDays, setStreakDays] = createSignal(0)

vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isSessionStoreReady: () => read(),
  getAllUvrSessionsReactive: () => sessions(),
}))

import type { StreakState } from '@/db/services/streak-service'
import { createPracticed, newHere, setNewHere } from './new-here'
import { FirstSongMount } from './SongsWaitingMount'

const KEY = 'pitchperfect_home_new_here'

/** Home's first card and its streak card, as HomePage puts them together. */
function Home() {
  const practiced = createPracticed(
    () => ({ longestStreak: streakDays() }) as StreakState,
    () => ({ minutes: 0, met: false, pct: 0 }),
    () => [],
    () => null,
  )
  return (
    <>
      <FirstSongMount practiced={practiced()} />
      <section data-testid="streak" hidden={newHere()} />
    </>
  )
}

const streakCard = () => screen.getByTestId('streak')

// The card is loaded when it is wanted, and its first load takes a while.
beforeAll(async () => void (await import('./SongsWaiting')))
afterEach(() => {
  cleanup()
  setSessions([])
  setRead(true)
  setStreakDays(0)
  setNewHere(false)
})

it('puts a song of their own first, and the streak card away', async () => {
  render(() => <Home />)
  await screen.findByText('Sing your own songs')
  expect(
    screen.getByRole('link', { name: 'Add a song' }).getAttribute('href'),
  ).toBe('/karaoke-night')
  expect(streakCard().hidden).toBe(true)
  expect(screen.queryByText('No thanks')).toBeNull()
  // The next load knows it from the start.
  expect(localStorage.getItem(KEY)).toBe('1')
})

it('brings the streak card with the first practice, for good', async () => {
  render(() => <Home />)
  await screen.findByText('Sing your own songs')
  setStreakDays(1)
  await waitFor(() => expect(streakCard().hidden).toBe(false))
  expect(screen.queryByText('Sing your own songs')).toBeNull()
  expect(localStorage.getItem(KEY)).toBeNull()
})

it('changes nothing for somebody who has a song', async () => {
  setSessions([
    { sessionId: 'song-1', status: 'completed', progress: 100, createdAt: 1 },
  ])
  render(() => <Home />)
  await new Promise((done) => setTimeout(done, 20))
  expect(streakCard().hidden).toBe(false)
  expect(screen.queryByText('Sing your own songs')).toBeNull()
})

it('takes nothing away while the songs are still being read', async () => {
  setRead(false)
  render(() => <Home />)
  await new Promise((done) => setTimeout(done, 20))
  expect(streakCard().hidden).toBe(false)
})
