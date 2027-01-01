// ============================================================
// The Studio's Karaoke tab on an iPhone: a song goes to our servers
// ============================================================
//
// No page separates a song on an iPhone (splits-here.ts). What the tab offers
// instead: the message in the queue until there is an account with credits for
// the next song, and our servers, by their price, for a song that a browser
// once began.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { Suspense } from 'solid-js'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { UvrSession } from '@/stores/app-store'

// Before any module loads, as on the phone itself: the mode is read as it does.
vi.hoisted(() => {
  Object.defineProperty(navigator, 'userAgent', {
    configurable: true,
    value:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 26_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.2 Mobile/15E148 Safari/604.1',
  })
})

const account = vi.hoisted(() => ({ held: false, credits: 0 }))
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  accountHeld: () => account.held,
}))
vi.mock('@/db/services/user-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getAuthToken: () => (account.held ? 'a-token' : null),
}))
const PRICES = { uvrModelCredits: { roformer: 1, 'demucs-6s': 1 } }
vi.mock('@/db/services/billing-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  fetchPricing: async () => Promise.resolve(PRICES),
  fetchBillingMe: async () =>
    Promise.resolve(
      account.held ? { creditBalance: account.credits, offer: null } : null,
    ),
}))
const length = vi.hoisted(() => ({ seconds: 200 as number | null }))
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: async () => Promise.resolve(length.seconds),
}))
const openAuthModal = vi.hoisted(() => vi.fn())
vi.mock('@/stores/ui-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  openAuthModal,
}))

const pipeline = vi.hoisted(() => ({ started: [] as string[] }))
vi.mock('@/lib/uvr-processing-pipeline', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  runUvrPipeline: async (_file: File, _id: string, mode: string) => {
    pipeline.started.push(mode)
    await new Promise(() => {}) // it runs on
  },
}))
const original = vi.hoisted(() => ({ file: null as File | null }))
vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getOriginalFileBlob: async () => Promise.resolve(original.file),
}))

const store = vi.hoisted(() => ({ sessions: new Map<string, unknown>() }))
vi.mock('@/stores/app-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isSessionStoreReady: () => true,
  getUvrSession: (id: string) => store.sessions.get(id),
  getAllUvrSessions: () => [...store.sessions.values()],
  getAllUvrSessionsReactive: () => [...store.sessions.values()],
  saveAllUvrSessions: () => undefined,
  retryUvrSession: () => undefined,
}))
const notices = vi.hoisted(() => ({
  show: vi.fn(),
  act: vi.fn<
    (text: string, kind: string, action: { onClick: () => void }) => void
  >(),
}))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: notices.show,
  showActionNotification: notices.act,
}))

import { uvrUploadQueue } from '@/stores/uvr-upload-queue-store'
import { UvrPanel } from '../UvrPanel'

const song = () => new File(['audio'], 'Night Tram.mp3', { type: 'audio/mpeg' })
const openTab = () =>
  render(() => (
    <UvrPanel
      initialView="upload"
      onPracticeStart={vi.fn()}
      onExport={vi.fn()}
      onClose={vi.fn()}
    />
  ))

function pick(container: HTMLElement): void {
  const input = container.querySelector<HTMLInputElement>(
    '.uvr-upload-control input[type=file], input[type=file]',
  )!
  Object.defineProperty(input, 'files', { value: [song()], configurable: true })
  fireEvent.change(input)
}

/** A song that the browser of another day began and didn't finish. */
function begunHere(): void {
  store.sessions.set('old', {
    sessionId: 'old',
    status: 'error',
    error: 'The separation failed.',
    progress: 0,
    createdAt: 1,
    mode: 'separate',
    processingMode: 'local',
    originalFile: { name: 'Old song.mp3', size: 5, mimeType: 'audio/mpeg' },
  } as unknown as UvrSession)
}
const retry = async () =>
  fireEvent.click(
    (await screen.findAllByRole('button', { name: /retry/iu }))[0],
  )

beforeEach(() => {
  account.held = false
  account.credits = 0
  length.seconds = 200
  original.file = song()
  pipeline.started = []
  store.sessions.clear()
  localStorage.clear()
  vi.clearAllMocks()
})
afterEach(() => {
  uvrUploadQueue.clear()
  cleanup()
})

it('offers no switch between browser and server', () => {
  openTab()
  expect(screen.queryByTestId('uvr-mode-server')).toBeNull()
  expect(screen.queryByRole('radio', { name: 'Browser' })).toBeNull()
})

it('says in the queue what a picked song needs, and opens the sign-in', async () => {
  const { container } = openTab()
  pick(container)
  const message = await screen.findByTestId('song-needs-server')
  await waitFor(() =>
    expect(message).toHaveTextContent('Our servers do it for 1 credit.'),
  )
  expect(screen.getByText('Not separated yet')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^process/iu })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(openAuthModal).toHaveBeenCalledWith('login')
  expect(pipeline.started).toEqual([])
})

it('remembers no song that was put away before the page is left', async () => {
  const { container } = openTab()
  pick(container)
  await screen.findByTestId('song-needs-server')
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  fireEvent.click(screen.getByRole('button', { name: /^remove/iu }))
  window.dispatchEvent(new Event('pagehide'))
  expect(sessionStorage.getItem('pitchperfect_song-picked')).toBeNull()
})

it('asks for credits for a long song that costs more than there are', async () => {
  account.held = true
  account.credits = 1
  length.seconds = 20 * 60
  const { container } = openTab()
  pick(container)
  const message = await screen.findByTestId('song-needs-server')
  await waitFor(() => expect(message).toHaveTextContent('for 3 credits.'))
  expect(screen.getByRole('button', { name: 'Get credits' })).toBeEnabled()
})

it('has Process as ever once the account can pay for the song', async () => {
  account.held = true
  account.credits = 1
  const { container } = openTab()
  pick(container)
  expect(
    await screen.findByRole('button', { name: /^process/iu }),
  ).toBeEnabled()
  expect(screen.queryByTestId('song-needs-server')).toBeNull()
})

it('offers our servers for a song that a browser began, and starts it once', async () => {
  account.held = true
  account.credits = 2
  begunHere()
  openTab()
  await retry()
  await waitFor(() => expect(notices.act).toHaveBeenCalledTimes(1))
  await retry()
  await waitFor(() => expect(notices.act).toHaveBeenCalledTimes(2))
  expect(notices.act.mock.calls[0][0]).toContain(
    'Our servers do it for 1 credit.',
  )
  expect(pipeline.started).toEqual([])
  for (const [, , action] of notices.act.mock.calls) action.onClick()
  await waitFor(() => expect(pipeline.started).toEqual(['server']))
})

it('says so when the file of such a song is gone', async () => {
  original.file = null
  begunHere()
  openTab()
  await retry()
  await waitFor(() =>
    expect(notices.show).toHaveBeenCalledWith(
      expect.stringContaining("original file isn't stored"),
      'warning',
    ),
  )
  expect(notices.act).not.toHaveBeenCalled()
})

// KaraokePage wraps the tab in one boundary, whose fallback is a skeleton.
it('keeps the tab on screen while the first song is looked up', async () => {
  Object.assign(account, { held: true, credits: 0 })
  const bytes = vi.fn(async () => new Promise<ArrayBuffer>(() => undefined))
  Object.defineProperty(File.prototype, 'arrayBuffer', {
    configurable: true,
    value: bytes,
  })
  const { container } = render(() => (
    <Suspense fallback={<p>skeleton</p>}>
      <UvrPanel
        initialView="upload"
        onPracticeStart={vi.fn()}
        onExport={vi.fn()}
        onClose={vi.fn()}
      />
    </Suspense>
  ))
  await waitFor(() => expect(screen.queryByText('skeleton')).toBeNull())
  pick(container)
  await waitFor(() => expect(bytes).toHaveBeenCalled())
  expect(screen.queryByText('skeleton')).toBeNull()
  Reflect.deleteProperty(File.prototype, 'arrayBuffer')
})
