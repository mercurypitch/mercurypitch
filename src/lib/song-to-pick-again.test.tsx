// ============================================================
// Back from Google's sign-in, with the picked song gone
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'

const account = vi.hoisted(() => ({
  signedIn: false,
  credits: 0 as number | null,
}))
vi.mock('@/lib/standalone-account', () => ({
  accountReady: () => true,
  credits: () => account.credits,
  refreshAccount: async () => {},
  refreshCredits: async () => {},
  signedIn: () => account.signedIn,
}))
vi.mock('@/lib/song-credits', () => ({ creditsForSong: async () => 1 }))
vi.mock('@/features/karaoke-night/funnel', () => ({ trackKaraoke: vi.fn() }))

const AGAIN = "You're signed in. Pick your song again."
const song = new File(['x'], 'Night Tram.mp3')
/** The page as a fresh document has it: every module anew. */
const page = async () => {
  vi.resetModules()
  const module = await import('@/features/karaoke-night/KaraokePickedSong')
  render(() => <module.KaraokePickedSong onSeparate={vi.fn()} />)
  return module
}

let leave: () => void
beforeEach(() => {
  leave = actAsIphone()
  account.signedIn = false
  account.credits = 0
  sessionStorage.clear()
})
afterEach(() => {
  cleanup()
  leave()
})

it('says to pick the song again, until one is picked', async () => {
  const before = await page()
  await before.keptForServer(song)
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  cleanup()

  account.signedIn = true
  account.credits = 1
  const after = await page()
  expect(screen.getByText(AGAIN)).toBeTruthy()
  account.credits = 0
  await after.keptForServer(song)
  expect(screen.queryByText(AGAIN)).toBeNull()
  cleanup()

  await page()
  expect(screen.queryByText(AGAIN)).toBeNull()
})

it('sends an account without credits to get some first', async () => {
  sessionStorage.setItem('pitchperfect_song-picked', '1')
  account.signedIn = true
  const open = vi.spyOn(window, 'open').mockReturnValue(null)
  await page()
  expect(screen.getByRole('status')).toHaveTextContent(
    "You're signed in. Get credits, then pick your song again.",
  )
  fireEvent.click(screen.getByRole('button', { name: 'Get credits' }))
  expect(open.mock.calls[0]?.[0]).toBe('/#/settings/credits')
  open.mockRestore()
})

it('says nothing of it while the credits aren\'t known', async () => {
  sessionStorage.setItem('pitchperfect_song-picked', '1')
  account.signedIn = true
  account.credits = null
  await page()
  expect(screen.queryAllByRole('status')).toHaveLength(0)
})

it('says nothing to somebody who came back without signing in', async () => {
  const before = await page()
  await before.keptForServer(song)
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  cleanup()
  await page()
  expect(screen.queryByText(AGAIN)).toBeNull()
})
