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
  ensureAccountKnown: async () => {},
  credits: () => account.credits,
  refreshAccount: async () => {},
  refreshCredits: async () => {},
  signedIn: () => account.signedIn,
}))
vi.mock('@/lib/song-credits', () => ({
  creditsForSong: async () => Promise.resolve({ credits: 1, from: false }),
}))
vi.mock('@/lib/uvr-song-preparation', () => ({
  songIsHere: async () => Promise.resolve(false),
}))
vi.mock('@/features/karaoke-night/funnel', () => ({ trackKaraoke: vi.fn() }))

/** A token as our servers give it, to an account or to a browser without one. */
const holdToken = (provider: 'google' | 'anonymous' | null): void => {
  const inAnHour = Math.floor(Date.now() / 1000) + 3600
  const claims = btoa(JSON.stringify({ sub: 'one', provider, exp: inAnHour }))
  if (provider === null) localStorage.removeItem('mp:authToken')
  else localStorage.setItem('mp:authToken', `e30.${claims}.x`)
}

const AGAIN = "You're signed in. Pick your song again."
const song = new File(['x'], 'Night Tram.mp3')
/** The page as a fresh document has it: every module anew. */
const page = async () => {
  vi.resetModules()
  const module = await import('@/features/karaoke-night/KaraokePickedSong')
  render(() => <module.KaraokePickedSong onSeparate={vi.fn()} />)
  return {
    pick: async () => module.keptForServer(song, new AbortController().signal),
  }
}
/** Leaves the page, as Google's sign-in or a link does. What it listened to
 *  goes with it, which jsdom's one window doesn't do. */
const listened = vi.spyOn(window, 'addEventListener')
const leavePage = () => {
  window.dispatchEvent(new Event('pagehide'))
  cleanup()
  for (const [name, heard] of listened.mock.calls)
    window.removeEventListener(name, heard as EventListener)
  listened.mockClear()
}
const signInPressed = async () => {
  const first = await page()
  await first.pick()
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

let leave: () => void
beforeEach(() => {
  leave = actAsIphone()
  account.signedIn = false
  account.credits = 0
  sessionStorage.clear()
  holdToken(null)
})
afterEach(() => {
  leavePage()
  leave()
})

it.each([
  ['a browser that is new here', null],
  ['a browser with a token but no account', 'anonymous'],
] as const)('says to pick the song again, in %s', async (_who, held) => {
  holdToken(held)
  await signInPressed()
  leavePage()

  account.signedIn = true
  account.credits = 1
  const after = await page()
  expect(screen.getByText(AGAIN)).toBeTruthy()
  account.credits = 0
  await after.pick()
  expect(screen.queryByText(AGAIN)).toBeNull()
  leavePage()

  await page()
  expect(screen.queryAllByText(/pick your song again/iu)).toHaveLength(0)
})

it('says nothing of a song that stayed here through signing in', async () => {
  await signInPressed()
  holdToken('google') // here with an e-mail address, on the same page
  account.signedIn = true
  leavePage()
  await page()
  expect(screen.queryAllByRole('status')).toHaveLength(0)
})

it('remembers it at the second try too, after the Back button', async () => {
  await signInPressed()
  window.dispatchEvent(new Event('pagehide'))
  window.dispatchEvent(new Event('pageshow')) // this page again, song and all
  expect(sessionStorage).toHaveLength(0)
  leavePage()
  account.signedIn = true
  account.credits = 1
  await page()
  expect(screen.getByRole('status')).toHaveTextContent(AGAIN)
})

it('says nothing of a song that was put away', async () => {
  await signInPressed()
  fireEvent.click(screen.getByRole('button', { name: /^Remove/u }))
  leavePage()
  account.signedIn = true
  await page()
  expect(screen.queryAllByRole('status')).toHaveLength(0)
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

it("says nothing of it while the credits aren't known", async () => {
  sessionStorage.setItem('pitchperfect_song-picked', '1')
  account.signedIn = true
  account.credits = null
  await page()
  expect(screen.queryAllByRole('status')).toHaveLength(0)
})

it('says nothing to somebody who came back without signing in', async () => {
  await signInPressed()
  leavePage()
  await page()
  expect(screen.queryByText(AGAIN)).toBeNull()
})
