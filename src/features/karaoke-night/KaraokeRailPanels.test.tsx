// ============================================================
// Karaoke Night rail — the library must not reload per song
// ============================================================
//
// The regression: the part-count resource took the library's session-id ARRAY
// as its source. An array literal is a fresh reference every time the source
// re-runs, so Solid's !== check saw a change on every session-store tick and
// refetched a result identical to the one it already held. Staging a song
// ticks that store (hydration, orphan pruning), so every song load re-ran one
// IndexedDB query per library song — and because the counts were read through
// `partCounts()` inside a <Suspense>, the loading resource re-suspended the
// whole rail: library and upload card blank for seconds, then back.
//
// These tests pin both halves: a same-id store tick refetches nothing, and a
// genuinely new id set does not blank what is already on screen.

import { fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import { createSignal, Suspense } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LaunchOffer } from '@/db/services/billing-service'
import { parseHash } from '@/lib/hash-router'
import type * as StandaloneAccount from '@/lib/standalone-account'
import type * as SyncUi from '@/stores/sync-ui-store'
import type { SyncSessionSummary } from '@/stores/sync-ui-store'
import { setSyncSummary } from '@/stores/sync-ui-store'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'

/** Hoisted so the vi.mock factories can close over it. */
const store = vi.hoisted(() => ({
  readSessions: () => [] as unknown[],
  mode: 'local' as 'local' | 'server',
  signedIn: false,
  credits: null as number | null,
  offer: null as LaunchOffer | null,
}))

const listStemTypes = vi.hoisted(() => vi.fn())

vi.mock('@/db/services/uvr-service', () => ({ listStemTypes }))
vi.mock('@/components/GroupDeleteConfirmDialog', () => ({
  GroupDeleteConfirmDialog: () => null,
}))
vi.mock('@/components/icons', () => ({
  DeviceSync: () => null,
  MusicNote: () => null,
  Trash2: () => null,
  X: () => null,
}))
vi.mock('@/features/stem-mixer/karaoke-playlist-runner', () => ({
  ensureSessionHydrated: vi.fn(),
}))
vi.mock('@/stores/karaoke-playlist-store', () => ({
  getPlaylistsReactive: () => [],
  initKaraokePlaylistStore: vi.fn(),
  isPlaylistActive: () => false,
  startPlaylist: vi.fn(),
}))
vi.mock('@/stores/notifications-store', () => ({ showNotification: vi.fn() }))
vi.mock('@/stores/uvr-store', () => ({
  completeUvrSession: vi.fn(),
  deleteGroupWithSessions: vi.fn(),
  getAllUvrSessionsReactive: () => store.readSessions(),
  getGroupsReactive: () => [],
  getUvrSession: vi.fn(),
  initGroupStore: vi.fn(),
  initSessionStore: vi.fn(),
  setErrorUvrSession: vi.fn(),
  setUvrProcessingMode: vi.fn(),
  startUvrSession: vi.fn(),
  // The rail reads the SHARED preference reactively rather than copying it
  // once at mount, so the mock is the accessor, not the getter it replaced.
  uvrProcessingMode: () => store.mode,
}))
vi.mock('./demo-song', () => ({ isDemoSessionId: () => false }))
// The shared file-to-session workflow: it hashes the file, so the song can
// be sent and backed up (uvr-song-preparation.test.ts pins that half).
const preparation = vi.hoisted(() => ({
  prepareUvrSong: vi.fn(),
  songIsHere: async () => Promise.resolve(false),
}))
vi.mock('@/lib/uvr-song-preparation', () => preparation)
// What a missing file of the page is called (page-age.test.ts).
const pageAge = vi.hoisted(() => ({
  missingPartMessage:
    vi.fn<(error: unknown, otherwise: string) => Promise<string>>(),
}))
vi.mock('@/lib/page-age', () => pageAge)
const price = vi.hoisted(() => ({
  read: async () => Promise.resolve({ credits: 1, from: false }),
}))
vi.mock('@/lib/song-credits', () => ({
  creditsForSong: async () => price.read(),
}))
vi.mock('./funnel', () => ({ trackKaraoke: vi.fn() }))

// The real modal drags WebRTC signaling and the bundle machinery in; the
// scanned-code test only needs to see that the door OPENED.
const syncStore = vi.hoisted(() => ({ setSyncCodeToJoin: vi.fn() }))
vi.mock('@/stores/sync-store', () => syncStore)
// The dialog mounts at page scope (KaraokeNightApp → SyncHost); the
// rail only rings the bell, so the bell is the mock. Everything else
// here is the REAL sync-ui module: it is a leaf on solid-js, the card
// reads a live session through it, and mocking `syncSummaryLabel` would
// let the card's wording drift from the corner chip's — which is the
// one thing REQ-SYNC-036 is for.
const syncUi = vi.hoisted(() => ({ openSyncModal: vi.fn() }))
vi.mock('@/stores/sync-ui-store', async (importOriginal) => {
  const actual = await importOriginal<typeof SyncUi>()
  return { ...actual, openSyncModal: syncUi.openSyncModal }
})
vi.mock('@/lib/standalone-account', async (importOriginal) => ({
  ...(await importOriginal<typeof StandaloneAccount>()),
  accountReady: () => true,
  ensureAccountKnown: async () => {},
  credits: () => store.credits,
  offer: () => store.offer,
  refreshCredits: vi.fn(),
  signedIn: () => store.signedIn,
}))

const { KaraokeRailPanels } = await import('./KaraokeRailPanels')

/** Minimum shape librarySongs() accepts: completed, with outputs. */
function session(sessionId: string, createdAt: number) {
  return {
    sessionId,
    status: 'completed',
    progress: 100,
    createdAt,
    processingMode: 'local',
    originalFile: { name: `${sessionId}.mp3`, size: 1, mimeType: 'audio/mpeg' },
    outputs: { vocal: 'blob:v', instrumental: 'blob:i' },
  }
}

const railProps = {
  onSing: vi.fn(),
  stageBusy: () => false,
  activeSessionId: () => null,
}

beforeEach(() => {
  listStemTypes.mockReset()
  listStemTypes.mockResolvedValue(['vocal', 'instrumental', 'drums'])
})

afterEach(() => {
  store.readSessions = () => []
  store.mode = 'local'
  store.signedIn = false
  store.credits = null
  store.offer = null
  // Module-level and shared with every other suite in the run.
  setSyncSummary(null)
})

/** A live session, as sync-store mirrors one into sync-ui. */
function liveSession(
  overrides: Partial<SyncSessionSummary> = {},
): SyncSessionSummary {
  return {
    connected: true,
    peerLabel: 'Kitchen TV',
    transfer: null,
    queued: 0,
    ...overrides,
  }
}

describe('the library survives a song change', () => {
  it('does not re-query stems when the store ticks with the same songs', async () => {
    const [sessions, setSessions] = createSignal<unknown[]>([
      session('uvr-a', 3),
      session('uvr-b', 2),
    ])
    store.readSessions = sessions

    render(() => <KaraokeRailPanels {...railProps} />)
    await waitFor(() => expect(listStemTypes).toHaveBeenCalledTimes(2))

    // What staging a song does to the store: same songs, new array. Before the
    // fix this alone refetched every count and blanked the rail.
    setSessions([session('uvr-a', 3), session('uvr-b', 2)])
    await Promise.resolve()
    await Promise.resolve()

    expect(listStemTypes).toHaveBeenCalledTimes(2)
  })

  it('re-queries only when the set of songs actually changes', async () => {
    const [sessions, setSessions] = createSignal<unknown[]>([
      session('uvr-a', 3),
    ])
    store.readSessions = sessions

    render(() => <KaraokeRailPanels {...railProps} />)
    await waitFor(() => expect(listStemTypes).toHaveBeenCalledTimes(1))

    setSessions([session('uvr-a', 3), session('uvr-new', 4)])
    await waitFor(() => expect(listStemTypes).toHaveBeenCalledTimes(3))
  })

  it('keeps the songs on screen while a new set is counted', async () => {
    const [sessions, setSessions] = createSignal<unknown[]>([
      session('uvr-a', 3),
    ])
    store.readSessions = sessions

    // Rendered inside a <Suspense>, exactly as the page mounts it (lazy()).
    // That boundary is the whole problem: reading a loading resource under it
    // replaces the rail with the fallback, which is why the library vanished.
    const { container } = render(() => (
      <Suspense fallback={<div data-testid="rail-fallback" />}>
        <KaraokeRailPanels {...railProps} />
      </Suspense>
    ))
    // Wait for the FIRST count to settle. On a first load there is nothing to
    // show yet, so suspending there is correct — that is what the rail's new
    // fallback covers. The bug was suspending again afterwards.
    await waitFor(() =>
      expect(container.querySelectorAll('.kn-library-song').length).toBe(1),
    )
    const before = container.querySelectorAll('.kn-library-song').length

    // A count that never settles. Reading .latest must not suspend, so the
    // rows already on screen stay there instead of the rail going blank.
    listStemTypes.mockReturnValue(new Promise(() => {}))
    setSessions([session('uvr-a', 3), session('uvr-new', 4)])
    await Promise.resolve()
    await Promise.resolve()

    expect(container.querySelector('[data-testid="rail-fallback"]')).toBeNull()
    expect(
      container.querySelectorAll('.kn-library-song').length,
    ).toBeGreaterThanOrEqual(before)
  })
})

describe('the studio-quality card', () => {
  it('sends the singer to Settings for what a song costs', () => {
    store.mode = 'server'
    store.signedIn = true
    store.credits = 5
    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    const link = container.querySelector('[data-testid="kn-credit-costs-link"]')
    const href = link?.getAttribute('href') ?? ''
    expect(href).toBe('/#/settings/credits?open=costs')
    // A full page load into the main app: its router must read the link as
    // Credits with the cost guide open, not as the bare section.
    expect(parseHash(href.slice(href.indexOf('#')))).toEqual({
      type: 'settings-section',
      section: 'credits',
      open: 'costs',
    })
    expect(container.textContent).toContain('5 cr left · what a song costs')
    // A song's price depends on its length and parts; the rail names none.
    expect(container.textContent).not.toMatch(/1\/song|per song/)
  })
})

describe("Merc's tour", () => {
  // The tour's last stop rings the card a song of your own goes in by, on
  // either side of a sign-in (karaoke-tour.ts, R20).
  it.each([false, true])(
    'names the Add a song card for its last stop, signed in: %s',
    (signedIn) => {
      store.signedIn = signedIn
      const { container } = render(() => <KaraokeRailPanels {...railProps} />)

      const card = container.querySelector('[data-tour="karaoke.own-song"]')
      expect(card?.tagName).toBe('SECTION')
      expect(
        within(card as HTMLElement).getByRole('heading', {
          name: 'Add a song',
        }),
      ).toBeInTheDocument()
      expect(
        container.querySelectorAll('[data-tour="karaoke.own-song"]'),
      ).toHaveLength(1)
    },
  )
})

describe('the launch offer', () => {
  const counting: LaunchOffer = {
    state: 'counting',
    used: 2,
    goal: 5,
    deadline: '2026-10-23T23:59:59.999Z',
    bonusCredits: 30,
  }

  it('counts the launch credits on the song card', () => {
    store.signedIn = true
    store.credits = 3
    store.offer = counting
    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    const progress = container.querySelector(
      '[data-testid="launch-offer-progress"]',
    )
    expect(progress?.textContent).toContain('2 of 5 used')
    expect(progress?.textContent).toContain(
      'Use all 5 by 23 October and your next pack comes with 30 extra credits.',
    )
  })

  it('says nothing of it to a singer who is signed out', () => {
    store.offer = counting
    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    expect(
      container.querySelector('[data-testid="launch-offer-progress"]'),
    ).toBeNull()
  })

  it('opens the reward once it is earned, and takes the singer to the packs', () => {
    localStorage.clear()
    store.signedIn = true
    store.credits = 0
    store.offer = { ...counting, state: 'unlocked', used: 5 }
    render(() => <KaraokeRailPanels {...railProps} />)

    const sheet = screen.getByRole('dialog', { name: 'All 5 used' })
    fireEvent.click(
      within(sheet).getByRole('button', { name: 'See the packs' }),
    )
    expect(window.location.hash).toBe('#/settings/credits')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('the door to another device', () => {
  // The point of putting sync in Karaoke Night at all is the phone that has
  // nothing on it yet: it is the device that needs to RECEIVE. Gating the
  // door on already owning songs would hide it from exactly that case, so
  // this pins the placement, not just the presence.
  it('REQ-SKL-008: offers to send or receive even with an empty library', async () => {
    store.readSessions = () => []

    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    await waitFor(() =>
      expect(
        [...container.querySelectorAll('.kn-btn')].some((b) =>
          /Send or receive/.test(b.textContent ?? ''),
        ),
      ).toBe(true),
    )
    expect(container.querySelectorAll('.kn-library-song').length).toBe(0)
  })

  it('REQ-SKL-009: does not open the sync machinery until the door is pressed', async () => {
    syncUi.openSyncModal.mockClear()
    store.readSessions = () => [session('uvr-a', 3)]

    const { container } = render(() => <KaraokeRailPanels {...railProps} />)
    await waitFor(() => expect(listStemTypes).toHaveBeenCalled())

    // The dialog — and the WebRTC/bundle machinery behind it — sits at
    // page scope behind SyncHost's lazy(); painting the rail must not
    // ask for it, pressing the door is what does.
    expect(syncUi.openSyncModal).not.toHaveBeenCalled()
    const door = [...container.querySelectorAll('.kn-btn')].find((b) =>
      /Send or receive/.test(b.textContent ?? ''),
    )!
    fireEvent.click(door)
    expect(syncUi.openSyncModal).toHaveBeenCalledTimes(1)
  })

  it('REQ-SKL-011: a scanned link opens the door and hands over its code', async () => {
    // The PAGE catches and consumes #/sync:CODE (the rail does not mount
    // at all while collapsed) and hands the code down exactly once; the
    // rail's half of the contract is to take it, stash it for the modal
    // and open the door.
    const take = vi.fn(() => 'ABCD2345')
    syncUi.openSyncModal.mockClear()
    render(() => (
      <KaraokeRailPanels {...railProps} takeScannedSyncCode={take} />
    ))

    await waitFor(() => expect(syncUi.openSyncModal).toHaveBeenCalled())
    expect(take).toHaveBeenCalledTimes(1)
    expect(syncStore.setSyncCodeToJoin).toHaveBeenCalledWith('ABCD2345')
  })

  it('REQ-SKL-011: leaves the door shut when nothing was scanned', async () => {
    syncStore.setSyncCodeToJoin.mockClear()
    syncUi.openSyncModal.mockClear()
    render(() => (
      <KaraokeRailPanels {...railProps} takeScannedSyncCode={() => null} />
    ))

    // Give any stray dynamic import a beat to land before asserting.
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(syncUi.openSyncModal).not.toHaveBeenCalled()
    expect(syncStore.setSyncCodeToJoin).not.toHaveBeenCalled()
  })
})

// The card used to be a kicker, a sentence and a button, and nothing
// else — it read no sync state at all. On the standalone page that made
// it the only surface unable to say a device was connected or a song was
// arriving, which is exactly how it was reported: "not even in 'other
// devices' as a connection or progress".
describe('the other device, while it is actually there', () => {
  it('REQ-SYNC-036: explains itself when no session is running', async () => {
    store.readSessions = () => []

    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    await waitFor(() =>
      expect(
        container.querySelector('[data-testid="kn-sync-status"]'),
      ).toBeNull(),
    )
    expect(container.textContent).toContain('Move a song between two of your')
    expect(
      [...container.querySelectorAll('.kn-btn')].some((b) =>
        /Send or receive/.test(b.textContent ?? ''),
      ),
    ).toBe(true)
  })

  it('REQ-SYNC-036: names the device it is connected to', async () => {
    store.readSessions = () => []
    setSyncSummary(liveSession())

    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    await waitFor(() =>
      expect(
        container.querySelector('[data-testid="kn-sync-status"]')?.textContent,
      ).toBe('Sync ready: Kitchen TV'),
    )
    // The door becomes the way back to the dialog, not an invitation to
    // start something that is already running.
    expect(
      [...container.querySelectorAll('.kn-btn')].some((b) =>
        /Open sync/.test(b.textContent ?? ''),
      ),
    ).toBe(true)
    expect(container.textContent).not.toContain('Nothing is uploaded')
  })

  it('REQ-SYNC-036: says a session is open before anybody has joined it', async () => {
    store.readSessions = () => []
    setSyncSummary(liveSession({ connected: false, peerLabel: null }))

    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    await waitFor(() =>
      expect(
        container.querySelector('[data-testid="kn-sync-status"]')?.textContent,
      ).toBe('Sync open, waiting for the other device'),
    )
  })

  it("REQ-SYNC-036: follows a transfer, in the corner chip's words", async () => {
    store.readSessions = () => []
    setSyncSummary(
      liveSession({
        transfer: { title: 'Song A', activity: 'receiving', pct: 0 },
        queued: 2,
      }),
    )

    const { container } = render(() => <KaraokeRailPanels {...railProps} />)
    const line = () =>
      container.querySelector('[data-testid="kn-sync-status"]')?.textContent

    await waitFor(() =>
      expect(line()).toBe('Receiving “Song A”: 0% · 2 more queued'),
    )
    // 0% is a percentage, not an absence: the bar is there from the
    // first byte, not from the first chunk.
    const bar = container.querySelector(
      '[data-testid="kn-sync-bar"] > span',
    ) as HTMLElement | null
    expect(bar?.style.width).toBe('0%')

    setSyncSummary(
      liveSession({
        transfer: { title: 'Song A', activity: 'receiving', pct: 63 },
        queued: 1,
      }),
    )
    await waitFor(() =>
      expect(line()).toBe('Receiving “Song A”: 63% · 1 more queued'),
    )
    expect(
      (
        container.querySelector(
          '[data-testid="kn-sync-bar"] > span',
        ) as HTMLElement | null
      )?.style.width,
    ).toBe('63%')
  })

  it('REQ-SYNC-036: gives `preparing` no bar, because it has no number', async () => {
    store.readSessions = () => []
    setSyncSummary(
      liveSession({
        transfer: { title: 'Song A', activity: 'preparing', pct: null },
      }),
    )

    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    await waitFor(() =>
      expect(
        container.querySelector('[data-testid="kn-sync-status"]')?.textContent,
      ).toBe('Preparing “Song A”'),
    )
    expect(container.querySelector('[data-testid="kn-sync-bar"]')).toBeNull()
  })

  it('REQ-SKL-009: reading a live session still costs no sync machinery', async () => {
    // The card's state arrives through sync-ui, a leaf on solid-js.
    // A static `import ... from '@/stores/sync-store'` here would drag
    // the WebRTC/bundle graph — and with it the app entry — onto the
    // standalone page's first paint (vite.config, the QrCode note).
    syncUi.openSyncModal.mockClear()
    store.readSessions = () => []
    setSyncSummary(liveSession())

    render(() => <KaraokeRailPanels {...railProps} />)
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(syncStore.setSyncCodeToJoin).not.toHaveBeenCalled()
    expect(syncUi.openSyncModal).not.toHaveBeenCalled()
  })
})

describe('a song the singer brings in', () => {
  // The owner's phone, Dec 2026: a song separated here was saved with no
  // hash, so Send to device listed nothing. The rail now goes through the
  // workflow every other upload surface uses.
  const pick = (container: HTMLElement, file: File): void => {
    const input = container.querySelector('input.kn-file-input')
    fireEvent.change(input!, { target: { files: [file] } })
  }
  const file = new File(['audio'], 'Tonight.mp3', { type: 'audio/mpeg' })

  beforeEach(() => {
    pageAge.missingPartMessage
      .mockReset()
      .mockImplementation(async (_error, otherwise) =>
        Promise.resolve(otherwise),
      )
    preparation.prepareUvrSong.mockReset()
  })

  describe('on an iPhone', () => {
    let leave: () => void
    beforeEach(() => {
      leave = actAsIphone()
      store.mode = 'server'
    })
    afterEach(() => leave())

    it('waits for an account, and no separator is asked for', async () => {
      const { container } = render(() => <KaraokeRailPanels {...railProps} />)
      expect(container.textContent).not.toMatch(/on (this|your) device/iu)
      pick(container, file)
      await screen.findByTestId('song-needs-server')
      expect(screen.getByText('Tonight.mp3')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Choose a song' })).toBeNull()
      expect(preparation.prepareUvrSong).not.toHaveBeenCalled()
      fireEvent.click(screen.getByRole('button', { name: /^Remove/u }))
      screen.getByRole('button', { name: 'Choose a song' })
    })

    it('goes to our servers at once with credits, and offers no switch', async () => {
      store.signedIn = true
      store.credits = 2
      preparation.prepareUvrSong.mockResolvedValue({ status: 'cancelled' })
      const { container } = render(() => <KaraokeRailPanels {...railProps} />)
      expect(screen.queryByTitle(/Switch between on-device/u)).toBeNull()
      pick(container, file)
      await waitFor(() =>
        expect(preparation.prepareUvrSong).toHaveBeenCalledWith(
          file,
          expect.objectContaining({ mode: 'server' }),
        ),
      )
      expect(screen.queryByTestId('song-needs-server')).toBeNull()
    })

    it('starts one song, however often it is picked while its price is read', async () => {
      store.signedIn = true
      store.credits = 2
      preparation.prepareUvrSong.mockResolvedValue({ status: 'cancelled' })
      let known = (): void => {}
      const read = vi.spyOn(price, 'read').mockReturnValue(
        new Promise((resolve) => {
          known = () => resolve({ credits: 1, from: false })
        }),
      )
      const { container } = render(() => <KaraokeRailPanels {...railProps} />)
      pick(container, file)
      await waitFor(() => expect(read).toHaveBeenCalled())
      expect(screen.getByRole('button', { name: 'Separating…' })).toBeDisabled()
      pick(container, file)
      pick(container, new File(['other'], 'Another.mp3'))
      known()
      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: 'Choose a song' }),
        ).toBeEnabled(),
      )
      expect(read).toHaveBeenCalledTimes(1)
      expect(preparation.prepareUvrSong).toHaveBeenCalledTimes(1)
      expect(preparation.prepareUvrSong.mock.calls[0][0]).toBe(file)
      read.mockRestore()
    })
  })

  // The same line as under the app's own upload box.
  it.each([false, true])(
    'falls under the terms named below Choose a song, signed in: %s',
    (signedIn) => {
      store.signedIn = signedIn
      const { container } = render(() => <KaraokeRailPanels {...railProps} />)

      const card = container.querySelector<HTMLElement>(
        '[data-tour="karaoke.own-song"]',
      )!
      const terms = within(card).getByRole('link', { name: 'terms' })
      expect(terms.closest('p')).toHaveTextContent(
        /^By uploading, you accept our terms\.$/,
      )
      // The Terms' section on a singer's own songs, in a tab of its own.
      expect(terms).toHaveAttribute(
        'href',
        'https://about.mercurypitch.com/terms/#your-content',
      )
      expect(terms).toHaveAttribute('target', '_blank')
      expect(terms).toHaveAttribute('rel', 'noopener noreferrer')
      const choose = within(card).getByRole('button', { name: 'Choose a song' })
      expect(
        choose.compareDocumentPosition(terms) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    },
  )

  it('is separated through the shared workflow, never a session of its own', async () => {
    preparation.prepareUvrSong.mockResolvedValue({
      status: 'completed',
      sessionId: 'uvr-new',
    })
    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    pick(container, file)

    await waitFor(() =>
      expect(preparation.prepareUvrSong).toHaveBeenCalledWith(
        file,
        expect.objectContaining({ mode: 'local' }),
      ),
    )
    const uvrStore = await import('@/stores/uvr-store')
    expect(vi.mocked(uvrStore.startUvrSession)).not.toHaveBeenCalled()
  })

  it("shows the workflow's refusal under the card", async () => {
    preparation.prepareUvrSong.mockResolvedValue({
      status: 'error',
      message: 'That file is too large for on-device separation.',
    })
    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    pick(container, file)

    await waitFor(() =>
      expect(container.querySelector('.kn-error')).toHaveTextContent(
        'That file is too large for on-device separation.',
      ),
    )
  })

  it('opens a song already in the library rather than separating it again', async () => {
    preparation.prepareUvrSong.mockResolvedValue({
      status: 'existing',
      sessionId: 'uvr-old',
    })
    const { container } = render(() => <KaraokeRailPanels {...railProps} />)
    const notifications = await import('@/stores/notifications-store')

    pick(container, file)

    await waitFor(() =>
      expect(vi.mocked(notifications.showNotification)).toHaveBeenCalledWith(
        'That song is already in your library.',
        'info',
      ),
    )
  })

  // The file with the workflow is gone once the site has a newer version.
  it('says what to do when a part of the page is gone', async () => {
    const gone = new TypeError('Importing a module script failed.')
    preparation.prepareUvrSong.mockRejectedValue(gone)
    pageAge.missingPartMessage.mockResolvedValueOnce('Reload this page.')
    const { container } = render(() => <KaraokeRailPanels {...railProps} />)
    pick(container, file)
    await waitFor(() =>
      expect(container.querySelector('.kn-error')).toHaveTextContent(
        'Reload this page.',
      ),
    )
    expect(pageAge.missingPartMessage.mock.calls[0]?.[0]).toBe(gone)
  })

  it('reports nothing of a song that was cancelled meanwhile', async () => {
    let say!: (words: string) => void
    pageAge.missingPartMessage.mockReturnValueOnce(
      new Promise((answer) => {
        say = answer
      }),
    )
    preparation.prepareUvrSong.mockRejectedValue(
      new TypeError('Importing a module script failed.'),
    )
    const { container } = render(() => <KaraokeRailPanels {...railProps} />)
    pick(container, file)
    await waitFor(() => expect(pageAge.missingPartMessage).toHaveBeenCalled())
    fireEvent.click(container.querySelector('.kn-cancel')!)
    say('Reload this page.')
    await waitFor(() =>
      expect(container.querySelector('.kn-cancel')).toBeNull(),
    )
    expect(container.querySelector('.kn-error')).toBeNull()
  })

  it('is busy from the pick, and Cancel stops the workflow', async () => {
    let signal: AbortSignal | undefined
    preparation.prepareUvrSong.mockImplementation(
      (_file: File, options: { signal?: AbortSignal }) => {
        signal = options.signal
        return new Promise((resolve) => {
          if (options.signal?.aborted === true) resolve({ status: 'cancelled' })
          options.signal?.addEventListener('abort', () =>
            resolve({ status: 'cancelled' }),
          )
        })
      },
    )
    const { container } = render(() => <KaraokeRailPanels {...railProps} />)

    pick(container, file)

    // While the file is hashed there is no session yet, and the card says
    // it is working all the same.
    const cancel = await waitFor(() => {
      const button = container.querySelector('.kn-cancel')
      expect(button).not.toBeNull()
      return button!
    })
    expect(screen.getByText('Separating…')).toBeInTheDocument()
    // Nothing to pick now: the progress has the card, without the terms.
    expect(screen.queryByRole('link', { name: 'terms' })).toBeNull()
    await waitFor(() => expect(signal).toBeDefined())
    fireEvent.click(cancel)
    expect(signal?.aborted).toBe(true)
    await waitFor(() =>
      expect(container.querySelector('.kn-cancel')).toBeNull(),
    )
    expect(screen.getByRole('link', { name: 'terms' })).toBeInTheDocument()
  })
})
