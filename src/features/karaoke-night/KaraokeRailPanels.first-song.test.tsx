// ============================================================
// Somebody's first song: who gets its card, and what it does
// ============================================================

import { cleanup, fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BROKEN_OFF_MESSAGE } from '@/lib/broken-off-song'
import type { UvrSession } from '@/stores/uvr-store'

const [sessions, setSessions] = createSignal<UvrSession[]>([])
const [balance, setBalance] = createSignal<number | null>(null)
const [gift, setGift] = createSignal(0)
const [account, setAccount] = createSignal<{ email: string } | null>(null)
const list = vi.hoisted(() => ({ has: false as boolean | null }))
const runs = vi.hoisted(() => ({ elsewhere: false }))
const store = vi.hoisted(() => ({ cancelUvrSession: vi.fn() }))
const pipeline = vi.hoisted(() => ({ cancelUvrPipeline: vi.fn() }))
const stake = vi.hoisted(() => ({ minutes: 0 }))
const preparation = vi.hoisted(() => ({
  prepareUvrSong: vi.fn(),
  runUvrSessionPreparation: vi.fn(),
  songIsHere: () => Promise.resolve(false),
}))

vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  initSessionStore: async () => {},
  initGroupStore: async () => {},
  isSessionStoreReady: () => true,
  getAllUvrSessionsReactive: () => sessions(),
  getUvrSession: (id: string) =>
    sessions().find((each) => each.sessionId === id),
  uvrProcessingMode: () => ((balance() ?? 0) > 0 ? 'server' : 'local'),
  uvrProcessingModeChoice: () => null,
  cancelUvrSession: store.cancelUvrSession,
}))
vi.mock('./own-song-clock', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  minutesAtStake: () => stake.minutes,
}))
vi.mock('@/lib/standalone-account', () => ({
  account: () => account(),
  accountReady: () => true,
  ensureAccountKnown: async () => {},
  refreshAccount: vi.fn(),
  credits: () => balance(),
  giftCredits: () => gift(),
  offer: () => null,
  refreshCredits: vi.fn(),
  signedIn: () => account() !== null,
}))
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  accountHeld: () => account() !== null,
  currentAccountId: () => account()?.email ?? null,
}))
vi.mock('@/db/services/song-manifest-service', () => ({
  accountHasSongs: () => Promise.resolve(list.has),
}))
vi.mock('@/lib/broken-off-song', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  splitIsRunning: () => Promise.resolve(runs.elsewhere),
}))
vi.mock('@/lib/uvr-song-preparation', () => preparation)
vi.mock('@/lib/uvr-processing-pipeline', () => pipeline)
vi.mock('@/lib/song-credits', () => ({
  creditsForSong: () => Promise.resolve({ credits: 1, from: false }),
}))
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: () => Promise.resolve(190),
}))
const gifts = vi.hoisted(() => ({
  promo: null as { code: string; credits: number; expiresAt: null } | null,
  late: undefined as Promise<void> | undefined,
}))
vi.mock('@/stores/promo-store', () => ({
  loadFeaturedPromo: () => gifts.late ?? Promise.resolve(),
  offeredPromo: () => gifts.promo,
}))
const trackKaraoke = vi.hoisted(() => vi.fn())
vi.mock('./funnel', () => ({ trackKaraoke }))

import { actAsIphone } from '@/tests/helpers/iphone-navigator'
import { KaraokeRailPanels } from './KaraokeRailPanels'

const song = (over: Partial<UvrSession> = {}): UvrSession => ({
  sessionId: 'song-1',
  status: 'completed',
  progress: 100,
  processingMode: 'local',
  createdAt: 1,
  originalFile: { name: 'Night Tram.mp3', size: 1, mimeType: 'audio/mpeg' },
  outputs: { vocal: 'blob:v', instrumental: 'blob:i' },
  ...over,
})
const brokenOff = (): UvrSession =>
  song({ status: 'error', error: BROKEN_OFF_MESSAGE, outputs: undefined })

const open = () =>
  render(() => (
    <KaraokeRailPanels
      onSing={vi.fn()}
      stageBusy={() => false}
      activeSessionId={() => null}
    />
  ))
const signInWith = (credits: number, given = credits): void => {
  setAccount({ email: 'singer@example.com' })
  setBalance(credits)
  setGift(given)
}
/** Long enough for the account's list and the other tabs to have answered. */
const settled = () => new Promise((done) => setTimeout(done, 20))
const pick = (container: HTMLElement): void => {
  const input = container.querySelector<HTMLInputElement>('.kn-file-input')!
  const file = new File(['x'], 'Night Tram.mp3', { type: 'audio/mpeg' })
  fireEvent.change(input, { target: { files: [file] } })
}

beforeEach(() => {
  // jsdom lays nothing out, and has no scrolling.
  Element.prototype.scrollIntoView = vi.fn()
  localStorage.clear()
  list.has = false
  runs.elsewhere = false
  stake.minutes = 0
  gifts.promo = null
  gifts.late = undefined
})
afterEach(() => {
  cleanup()
  setSessions([])
  setBalance(null)
  setGift(0)
  setAccount(null)
  vi.clearAllMocks()
})

describe('the songs that wait for an account', () => {
  it('are named by the balance, with one way to choose a song', async () => {
    signInWith(5)
    open()
    expect(
      await screen.findByText('Five free songs are waiting'),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Choose a/u })).toHaveLength(
      1,
    )
    // The terms and the price stay beside it. The number is said once.
    expect(screen.getByRole('link', { name: 'terms' })).toBeInTheDocument()
    expect(screen.getByTestId('kn-credit-costs-link')).toHaveTextContent(
      'What a song costs',
    )
    expect(screen.queryByText(/5 cr/u)).toBeNull()
  })

  it('go for good with No thanks', async () => {
    signInWith(3)
    open()
    await screen.findByText('Three free songs are waiting')
    fireEvent.click(screen.getByRole('button', { name: 'No thanks' }))
    expect(screen.queryByTestId('kn-first-song')).toBeNull()
    cleanup()
    open()
    await settled()
    expect(screen.queryByTestId('kn-first-song')).toBeNull()
  })

  it.each([
    ['nobody is signed in', () => {}],
    ['there are no credits', () => signInWith(0)],
    ['a gift credit has been used', () => signInWith(4, 5)],
    ['the credits were bought', () => signInWith(10, 0)],
    [
      'a song is on this device',
      () => {
        signInWith(5)
        setSessions([song()])
      },
    ],
    [
      'the account has songs elsewhere',
      () => {
        signInWith(5)
        list.has = true
      },
    ],
    [
      "the account's list cannot be read",
      () => {
        signInWith(5)
        list.has = null
      },
    ],
  ])('are not mentioned when %s', async (_why, arrange) => {
    arrange()
    open()
    await settled()
    expect(screen.queryByTestId('kn-first-song')).toBeNull()
  })
})

describe('a first song before it is chosen', () => {
  it('has two buttons for somebody signed out, each with what it takes', async () => {
    gifts.promo = { code: 'LAUNCH', credits: 5, expiresAt: null }
    open()
    const card = await screen.findByTestId('kn-first-visit')
    expect(
      within(card)
        .getAllByRole('button')
        .map((button) => [
          button.textContent,
          button.nextElementSibling?.textContent?.replaceAll('\u00a0', ' '),
        ]),
    ).toEqual([
      [
        'Create my free account',
        'Up to 5 songs free on our servers, in studio quality.',
      ],
      [
        'Choose a song',
        'Free on this device. It loads 70 MB once, then a song takes about 6 to 23 minutes.',
      ],
    ])
  })

  it('has one filled button while no gift is on offer', async () => {
    open()
    const card = await screen.findByTestId('kn-first-visit')
    const buttons = within(card).getAllByRole('button')
    expect(buttons.map((button) => button.textContent)).toEqual([
      'Choose a song',
    ])
    expect(buttons[0]).toHaveClass('kn-btn--primary')
  })

  it('stands right under the opener, where the page has a place for it', async () => {
    const place = document.createElement('div')
    document.body.append(place)
    render(() => (
      <KaraokeRailPanels
        onSing={vi.fn()}
        stageBusy={() => false}
        activeSessionId={() => null}
        secondSlot={() => place}
      />
    ))
    const card = await screen.findByTestId('kn-first-visit')
    expect(place.contains(card)).toBe(true)
    place.remove()
  })

  it('is drawn once the songs are read, and not before', async () => {
    gifts.late = new Promise(() => {})
    open()
    await settled()
    expect(screen.queryByRole('button', { name: /^Choose a/u })).toBeNull()
  })

  it('leaves the card as it is for somebody signed out who has a song', async () => {
    setSessions([song()])
    open()
    await settled()
    expect(screen.queryByTestId('kn-first-visit')).toBeNull()
    expect(
      screen.getByRole('button', { name: 'Choose a song' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/70\sMB/u)).toBeNull()
  })

  it('is not asked where it should be split', async () => {
    signInWith(0)
    open()
    await settled()
    expect(screen.queryByTitle(/Switch between on-device/u)).toBeNull()
    cleanup()
    setSessions([song()])
    open()
    expect(screen.getByTitle(/Switch between on-device/u)).toBeInTheDocument()
  })
})

describe('a first song on an iPhone', () => {
  let leave: () => void
  beforeEach(() => {
    leave = actAsIphone()
  })
  afterEach(() => leave())
  const visit = () => within(screen.getByTestId('kn-first-visit'))

  it('is said to go to our servers, and to load nothing', async () => {
    open()
    await screen.findByText('Our servers separate it, in studio quality.')
    expect(visit().getAllByRole('button')).toHaveLength(1)
    cleanup()
    gifts.promo = { code: 'LAUNCH', credits: 5, expiresAt: null }
    open()
    await screen.findByRole('button', { name: 'Create my free account' })
    expect(visit().queryByText(/this device|MB/u)).toBeNull()
  })

  it('keeps its place through signing in, and starts with one tap', async () => {
    gifts.promo = { code: 'LAUNCH', credits: 5, expiresAt: null }
    preparation.prepareUvrSong.mockReturnValue(new Promise(() => {}))
    const { container } = open()
    await screen.findByTestId('kn-first-visit')
    pick(container)
    await visit().findByTestId('song-needs-server')
    expect(
      visit().queryByRole('button', { name: /^(Create|Choose)/u }),
    ).toBeNull()

    signInWith(5)
    await settled()
    fireEvent.click(await visit().findByRole('button', { name: 'Separate it' }))
    await waitFor(() =>
      expect(preparation.prepareUvrSong.mock.calls).toEqual([
        [
          expect.objectContaining({ name: 'Night Tram.mp3' }),
          expect.objectContaining({ mode: 'server' }),
        ],
      ]),
    )
    expect(screen.getByTestId('kn-first-song')).toHaveTextContent(
      'Night Tram.mp3',
    )
    expect(screen.queryByTestId('kn-first-visit')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  })

  it('goes to our servers at once with credits', async () => {
    signInWith(5)
    preparation.prepareUvrSong.mockResolvedValue({ status: 'cancelled' })
    const { container } = open()
    await settled()
    pick(container)
    await waitFor(() =>
      expect(preparation.prepareUvrSong).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ mode: 'server' }),
      ),
    )
    expect(screen.queryByTestId('song-needs-server')).toBeNull()
  })
})

describe('a first song with credits that were bought', () => {
  it('is said to go to our servers, and nobody is asked', async () => {
    signInWith(10, 0)
    open()
    await waitFor(() =>
      expect(screen.queryByTitle(/Switch between on-device/u)).toBeNull(),
    )
    expect(screen.getByText('Studio quality')).toBeInTheDocument()
    expect(screen.queryByText('On this device')).toBeNull()
  })
})

describe('a first song in work', () => {
  it('has the card to itself, from the pick on', async () => {
    preparation.prepareUvrSong.mockReturnValue(new Promise(() => {}))
    const { container } = open()
    pick(container)
    const card = await screen.findByTestId('kn-first-song')
    expect(card).toHaveTextContent('Night Tram.mp3')
    expect(card).toHaveTextContent('Keep this page open.')
    // Nothing is being split yet, and the card does not say so.
    expect(card).not.toHaveTextContent('Taking the voice out')
    expect(screen.queryByRole('button', { name: /^Choose a/u })).toBeNull()
    await waitFor(() => expect(card).toHaveTextContent('About 6 to 23 minutes'))
    expect(trackKaraoke.mock.calls.flat()).toEqual([
      'karaoke_upload_start',
      'karaoke_upload_on_device',
    ])
    // Nothing is lost yet, so nothing is asked.
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(trackKaraoke).toHaveBeenLastCalledWith('karaoke_upload_cancel')
    expect(screen.queryByTestId('kn-first-song')).toBeNull()
  })
})

describe('Cancel, once minutes of work are behind the song', () => {
  it('asks once, and goes on when told to', async () => {
    preparation.prepareUvrSong.mockReturnValue(new Promise(() => {}))
    const { container } = open()
    pick(container)
    await screen.findByTestId('kn-first-song')
    stake.minutes = 3
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(
      await screen.findByText('3 minutes of work would be lost.'),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Keep going' }))
    expect(screen.getByTestId('kn-first-song')).toBeInTheDocument()
    expect(trackKaraoke).not.toHaveBeenCalledWith('karaoke_upload_cancel')

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Stop' }))
    expect(trackKaraoke).toHaveBeenLastCalledWith('karaoke_upload_cancel')
  })
})

describe('Cancel, for a song on our servers that an earlier page sent off', () => {
  const sentOff = (over: Partial<UvrSession>): UvrSession =>
    song({
      status: 'processing',
      progress: 30,
      processingMode: 'server',
      apiSessionId: 'job',
      ...over,
    })

  it('asks when its credit would be lost, and then calls the job off', async () => {
    signInWith(4, 5)
    setSessions([sentOff({ phase: 'processing' })])
    open()
    const card = await screen.findByTestId('kn-first-song')
    expect(card).toHaveTextContent(
      'Taking the voice out of the music. You can leave this page.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await screen.findByText('The credit for this song would be lost.')
    expect(store.cancelUvrSession).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(store.cancelUvrSession).toHaveBeenCalledWith('song-1', false)
    await waitFor(() =>
      expect(pipeline.cancelUvrPipeline).toHaveBeenCalledWith('server', 'job'),
    )
  })

  it('does not ask while the song waits for its turn', async () => {
    signInWith(4, 5)
    setSessions([sentOff({ phase: 'queued', progress: 0 })])
    open()
    await screen.findByTestId('kn-first-song')
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(store.cancelUvrSession).toHaveBeenCalledWith('song-1', false)
  })
})

describe('a first song that a reload broke off', () => {
  it('is started again from the file the browser kept', async () => {
    preparation.runUvrSessionPreparation.mockResolvedValue({
      status: 'cancelled',
    })
    setSessions([brokenOff()])
    open()
    const card = await screen.findByTestId('kn-first-song')
    expect(card).toHaveTextContent("This song wasn't finished.")
    fireEvent.click(screen.getByRole('button', { name: 'Start again' }))
    await waitFor(() =>
      expect(preparation.runUvrSessionPreparation).toHaveBeenCalledWith(
        'song-1',
        expect.objectContaining({ mode: 'local' }),
      ),
    )
  })

  it('is put away for good with Remove it', async () => {
    setSessions([brokenOff()])
    open()
    await screen.findByTestId('kn-first-song')
    fireEvent.click(screen.getByRole('button', { name: 'Remove it' }))
    expect(store.cancelUvrSession).toHaveBeenCalledWith('song-1', false)
  })

  it('is not offered while another tab is splitting it', async () => {
    runs.elsewhere = true
    setSessions([brokenOff()])
    open()
    await settled()
    expect(screen.queryByTestId('kn-first-song')).toBeNull()
  })
})
