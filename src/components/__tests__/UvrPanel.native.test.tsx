// ============================================================
// The old Karaoke tab as the native app's studio (plan S8 §11)
// ============================================================
//
// In the native app the Karaoke tab is the room, and this panel is the
// studio a singer reaches from the room's Options ("Manage songs"). What it
// must not carry there: a header row that scrolls sideways, on-device
// separation, CPU and GPU, the credits pill, links that navigate the WebView
// out of the app's one document (audit K4), the group tabs that scroll
// sideways (K5), the web's processing and results pages, and a second zen
// stage: a song chosen to sing goes back to the room. The web keeps all of
// it; UvrPanel.test.tsx pins the web.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import type { LivePitchContour, MatchCandidate } from '@/lib/shazam/types'
import type { ProcessingCallbacks } from '@/lib/uvr-processing-pipeline'
import type { UvrSession } from '@/stores/app-store'
import type { UvrStudioControls, UvrStudioHosting } from '../uvr-studio-hosting'

/** What the Sing view's listening hands the panel when it has a match. */
interface SingMatch {
  candidates: MatchCandidate[]
  contour: LivePitchContour
  hummingNormalized: boolean
}

/** The build: a native one, without Cloud until a case gives it Cloud. */
const build = vi.hoisted(() => ({ cloud: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

/**
 * A separation, stood in for: it notes the song it was started for, and
 * finishes at once, as a song's run on the server does when its stems come
 * back.
 */
const pipeline = vi.hoisted(() => ({ started: [] as string[] }))
vi.mock('@/lib/uvr-processing-pipeline', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  runUvrPipeline: async (
    _file: File,
    sessionId: string,
    _mode: string,
    callbacks: ProcessingCallbacks,
  ) => {
    pipeline.started.push(sessionId)
    await callbacks.onComplete({
      outputs: {
        vocal: `blob:${sessionId}-vocal`,
        instrumental: `blob:${sessionId}-instrumental`,
      },
      stemMeta: {},
    })
  },
}))
vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  // The song's original, kept on the phone, so it can run again.
  getOriginalFileBlob: async () =>
    Promise.resolve(new File(['audio'], 'song-c.mp3', { type: 'audio/mpeg' })),
  getStemBlobUrl: async () => Promise.resolve(null),
}))
vi.mock('@/stores/billing-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  refreshBalance: () => undefined,
}))

const viewport = vi.hoisted(() => ({ narrow: false }))
vi.mock('@/lib/use-viewport', async (importOriginal) => {
  const actual = (await importOriginal()) as object
  return { ...actual, isNarrow: () => viewport.narrow }
})
vi.mock('@/lib/device-tier', async (importOriginal) => {
  const actual = (await importOriginal()) as object
  return { ...actual, isTvDevice: () => false }
})
vi.mock('@/stores/sync-store', () => ({ syncCodeToJoin: () => null }))
vi.mock('@/stores/sync-ui-store', () => ({
  openSyncModal: vi.fn(),
  syncModalOpen: () => false,
}))

/** The playlist runner's song callback, so a test can play a playlist. */
const runner = vi.hoisted(() => ({
  onSong: null as null | ((session: unknown) => void),
}))
vi.mock('@/features/stem-mixer/karaoke-playlist-runner', () => ({
  ensureSessionHydrated: async (session: unknown) => Promise.resolve(session),
  useKaraokePlaylistRunner: (onSong: (session: unknown) => void) => {
    runner.onSong = onSong
  },
}))

const playlists = vi.hoisted(() => ({ stop: vi.fn() }))
vi.mock('@/stores/karaoke-playlist-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  stopPlaylist: playlists.stop,
}))

const store = vi.hoisted(() => ({
  sessions: new Map<string, unknown>(),
  groups: [] as { id: string; name: string; sessionIds: string[] }[],
  /** The song the panel has on screen. */
  current: null as unknown,
}))
vi.mock('@/stores/app-store', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>
  return {
    ...actual,
    isSessionStoreReady: () => true,
    getUvrSession: (id: string) => store.sessions.get(id),
    getAllUvrSessions: () => [...store.sessions.values()],
    getAllUvrSessionsReactive: () => [...store.sessions.values()],
    getGroupsReactive: () => store.groups,
    saveAllUvrSessions: () => undefined,
    setCurrentUvrSession: (session: unknown) => {
      store.current = session
    },
    currentUvrSession: () => store.current,
    retryUvrSession: () => undefined,
    completeUvrSession: async () => Promise.resolve(true),
    deleteAllUvrSessions: () => store.sessions.clear(),
  }
})

/** A mounted mixer would be a second zen stage: the thing that must not be. */
const mixers = vi.hoisted(() => ({ mounted: [] as string[] }))
vi.mock('../index', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>
  return {
    ...actual,
    StemMixer: (props: { sessionId: string }) => {
      // The stub records at mount on purpose: a mount is the observation.
      // eslint-disable-next-line solid/reactivity
      mixers.mounted.push(props.sessionId)
      return <div data-testid="stem-mixer" />
    },
  }
})

/**
 * The Sing view's listening, stood in for (the real one opens the mic): it
 * keeps the panel's match callback, so a test can hand it a song found.
 */
const sing = vi.hoisted(() => ({
  onMatch: null as null | ((result: SingMatch) => void),
}))
vi.mock('@/components/ShazamListen', () => ({
  ShazamListen: (props: { onMatch: (result: SingMatch) => void }) => {
    // The stand-in records at mount on purpose: a mount is the listening.
    // eslint-disable-next-line solid/reactivity
    sing.onMatch = props.onMatch
    return <div data-testid="shazam-listen" />
  },
}))

beforeAll(() => {
  class MockWorker {
    onmessage: ((e: MessageEvent) => void) | null = null
    onerror: ((e: ErrorEvent) => void) | null = null
    postMessage = vi.fn()
    terminate = vi.fn()
    addEventListener = vi.fn()
    removeEventListener = vi.fn()
    dispatchEvent = vi.fn()
  }
  vi.stubGlobal('Worker', MockWorker)
})

function song(sessionId: string, groupId?: string): UvrSession {
  return {
    sessionId,
    status: 'completed',
    createdAt: sessionId === 'song-a' ? 2 : 1,
    mode: 'separate',
    progress: 100,
    groupId,
    originalFile: {
      name: `${sessionId}.mp3`,
      size: 1024,
      mimeType: 'audio/mpeg',
    },
    outputs: {
      vocal: `blob:${sessionId}-vocal`,
      instrumental: `blob:${sessionId}-instrumental`,
    },
  } as unknown as UvrSession
}

import { setKaraokeActiveGroupId } from '@/stores/app-store'
import { UvrPanel } from '../UvrPanel'

/** A song whose separation failed, with its original kept: its card offers Retry. */
function failed(sessionId: string): UvrSession {
  return {
    ...song(sessionId),
    status: 'error',
    progress: 0,
    processingMode: 'server',
    error: 'The separation failed.',
    outputs: undefined,
  } as unknown as UvrSession
}

beforeEach(() => {
  build.cloud = false
  pipeline.started = []
  viewport.narrow = false
  runner.onSong = null
  playlists.stop.mockClear()
  mixers.mounted = []
  sing.onMatch = null
  store.sessions.clear()
  store.groups = [{ id: 'g1', name: 'Duets', sessionIds: ['song-a'] }]
  store.sessions.set('song-a', song('song-a', 'g1'))
  store.sessions.set('song-b', song('song-b'))
  store.current = null
  setKaraokeActiveGroupId(null)
  localStorage.clear()
})

afterEach(() => {
  cleanup()
})

/** Long enough for a run the panel started to reach the pipeline. */
async function settle(): Promise<void> {
  for (let i = 0; i < 10; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

function openStudio(
  onSing = vi.fn(),
  onViewChange = vi.fn(),
  onRetry?: UvrStudioHosting['onRetry'],
  onAllDeleted?: UvrStudioHosting['onAllDeleted'],
  failureOf?: UvrStudioHosting['failureOf'],
): {
  container: HTMLElement
  onSing: typeof onSing
  onViewChange: typeof onViewChange
  controls: () => UvrStudioControls
} {
  let attached: UvrStudioControls | null = null
  const studio: UvrStudioHosting = {
    onSing,
    onRetry,
    onAllDeleted,
    failureOf,
    attach: (controls) => {
      attached = controls
    },
  }
  const view = render(() => (
    <UvrPanel
      initialView="upload"
      studio={studio}
      onViewChange={onViewChange}
    />
  ))
  return {
    container: view.container,
    onSing,
    onViewChange,
    controls: () => {
      if (attached === null) throw new Error('the panel attached nothing')
      return attached
    },
  }
}

describe('the studio around the panel', () => {
  for (const narrow of [false, true]) {
    it(`gets no header row from the panel, which the studio draws (${narrow ? 'upright' : 'on its side'})`, () => {
      viewport.narrow = narrow
      const { container } = openStudio()

      expect(container.querySelector('.panel-header')).toBeNull()
      expect(screen.queryByTestId('uvr-tab-sing')).toBeNull()
      expect(screen.queryByTestId('uvr-tab-upload')).toBeNull()
      expect(screen.queryByTestId('uvr-mobile-options')).toBeNull()
    })
  }

  it('is handed the view, and a way to change it', () => {
    const { controls, onViewChange } = openStudio()
    expect(controls().view()).toBe('upload')

    controls().showView('shazam-listen')

    expect(controls().view()).toBe('shazam-listen')
    expect(onViewChange).toHaveBeenLastCalledWith('shazam-listen')
  })

  it('is handed the guide, named as the studio options name it', () => {
    const { controls } = openStudio()
    expect(screen.queryByRole('heading', { name: 'Guide' })).toBeNull()

    controls().openGuide()

    // The studio's options open it as Guide, and it names no separation,
    // which a native build without Cloud does not do.
    expect(screen.getByRole('heading', { name: 'Guide' })).toBeInTheDocument()
  })

  it('finds nothing that separates on the phone, costs credits or leaves the app', () => {
    viewport.narrow = true
    const { container } = openStudio()

    for (const id of [
      'uvr-mode-server',
      'uvr-device-cpu',
      'uvr-device-gpu',
      'uvr-stems-two',
      'uvr-stems-band',
      'uvr-server-cost-hint',
      'uvr-stage-lead',
    ]) {
      expect(screen.queryByTestId(id), id).toBeNull()
    }
    expect(screen.queryByRole('radio', { name: 'Browser' })).toBeNull()
    expect(document.body.textContent).not.toContain('Karaoke Night')
    expect(
      container.ownerDocument.querySelectorAll('a[href*="karaoke-night"]'),
    ).toHaveLength(0)
  })
})

describe('the studio library', () => {
  it('imports nothing: no upload box, no queue, no ZIP import or export', () => {
    const { container } = openStudio()

    expect(container.querySelectorAll('input[type="file"]')).toHaveLength(0)
    expect(screen.queryByText('Upload Audio')).toBeNull()
    expect(
      screen.queryByTitle('Choose stems and export all sessions to a ZIP file'),
    ).toBeNull()
    expect(
      screen.queryByTitle(
        'Import sessions from ZIP files (multi-select supported)',
      ),
    ).toBeNull()
  })

  it('keeps every song on this phone: no sync, no share link, no download or export', () => {
    // Everything the web's card menu can offer: a hashed song separated in
    // the browser, with its original kept.
    store.sessions.set('song-a', {
      ...song('song-a', 'g1'),
      fileHash: 'hash-a',
      processingMode: 'local',
    } as UvrSession)
    openStudio()

    expect(
      screen.queryByRole('button', {
        name: 'Sync songs with another of your devices',
      }),
    ).toBeNull()
    // One row is left on each song, so each menu is that one button.
    expect(
      screen
        .getAllByTestId('session-more')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Delete this song', 'Delete this song'])
  })

  // The Karaoke room's queue sends the songs one after another, and their
  // separations overlap on the server. A phone has no reason to wait here.
  it('leaves the other songs usable while one is separated', () => {
    build.cloud = true
    store.sessions.set('song-p', {
      ...song('song-p'),
      status: 'processing',
      progress: 40,
      outputs: undefined,
    } as unknown as UvrSession)
    store.sessions.set('song-c', failed('song-c'))
    openStudio(undefined, undefined, vi.fn())

    const sing = screen.getAllByRole('button', {
      name: 'Sing in the Karaoke room',
    })
    expect(sing).toHaveLength(2)
    for (const button of sing) expect(button).toBeEnabled()
    expect(screen.getByRole('button', { name: /Retry/u })).toBeEnabled()
  })

  it('calls a song a song, and asks before all of them are deleted', () => {
    const { container } = openStudio()

    expect(screen.getByRole('heading', { name: 'Your songs' })).toBeTruthy()
    fireEvent.click(screen.getByTitle('Delete all songs'))

    const dialog = container.querySelector('.delete-all-dialog')
    expect(
      [...(dialog?.querySelectorAll('h4, p, button') ?? [])].map((part) =>
        part.textContent?.trim(),
      ),
    ).toEqual([
      'Delete all songs?',
      'Everything you imported leaves this phone. The example songs stay in the Karaoke room. This cannot be undone.',
      'Cancel',
      'Delete all',
    ])
    expect(container.textContent).not.toMatch(/session/iu)
  })

  it('tells the studio once every song is deleted, and not before', () => {
    // What was left when the studio heard: the panel deletes first.
    const left: number[] = []
    const { container } = openStudio(undefined, undefined, undefined, () => {
      left.push(store.sessions.size)
    })
    fireEvent.click(screen.getByTitle('Delete all songs'))
    expect(left).toEqual([])

    const yes = container.querySelector('.delete-all-confirm')
    if (yes === null) throw new Error('the question has no answer')
    fireEvent.click(yes)

    expect(left).toEqual([0])
  })

  it('says of a group with no songs that it has none, and how one gets in', () => {
    store.groups.push({ id: 'g2', name: 'Warm-ups', sessionIds: [] })
    openStudio()
    const none = (): HTMLElement | null =>
      screen.queryByRole('heading', { name: 'No songs in this group yet' })
    expect(none()).toBeNull()

    setKaraokeActiveGroupId('g2')
    expect(none()?.nextElementSibling?.textContent).toBe(
      "To put a song in it, open Show more on the song's card and choose this group.",
    )

    setKaraokeActiveGroupId('g1')
    expect(none()).toBeNull()
  })

  it('shows every song once the chosen group is deleted, as the bar says', () => {
    setKaraokeActiveGroupId('gone')
    const { container } = openStudio()

    expect(
      container.querySelectorAll('.history-list-inline .uvr-session-result'),
    ).toHaveLength(2)
  })

  it('leaves the groups to the studio: no row of tabs', () => {
    const { container } = openStudio()

    expect(screen.queryByTestId('group-tab-all')).toBeNull()
    expect(container.querySelector('.uvr-groups-inline')).toBeNull()
    // The list itself is still the panel's, filtered by the chosen group.
    expect(
      container.querySelectorAll('.history-list-inline .uvr-session-result'),
    ).toHaveLength(2)
  })

  it('hands a song chosen to sing back to the room', async () => {
    const { onSing } = openStudio()

    fireEvent.click(screen.getAllByTitle('Select Vocal for Mix')[0] as Element)
    fireEvent.click(screen.getByRole('button', { name: /Mix/ }))

    await waitFor(() => expect(onSing).toHaveBeenCalledWith('song-a'))
    expect(mixers.mounted).toEqual([])
  })

  it("hands a playlist's song back to the room, and leaves the playlist", () => {
    const { onSing } = openStudio()

    runner.onSong?.(song('song-b'))

    expect(onSing).toHaveBeenCalledWith('song-b')
    expect(playlists.stop).toHaveBeenCalled()
    expect(mixers.mounted).toEqual([])
  })
})

// The web's two song pages: a separation in progress (UvrProcessControl.tsx)
// and its results (UvrResultViewer.tsx). They show the server's GPU, signing
// in to split a song into parts, a share link, downloads and "Back to
// Upload", none of it true on a phone, so the studio has neither. A song's
// card says how far it is, and the room plays it.
describe("the web's song pages", () => {
  /** Whatever of either page is on screen: its own root, or its way back. */
  const songPage = (container: HTMLElement) => [
    ...container.querySelectorAll('.uvr-process-control, .uvr-result-viewer'),
    ...screen.queryAllByRole('button', { name: 'Back to Upload' }),
  ]
  const cards = (container: HTMLElement) =>
    container.querySelectorAll('.history-list-inline .uvr-session-result')
  const statusLines = (container: HTMLElement) =>
    [...container.querySelectorAll('.status-text')].map(
      (line) => line.textContent,
    )

  for (const view of ['processing', 'results'] as const) {
    it(`are not drawn when the panel is asked for its ${view} view: the studio stays on its list`, () => {
      store.current = store.sessions.get('song-a')
      const { container } = render(() => (
        <UvrPanel
          initialView={view}
          studio={{ onSing: vi.fn(), attach: () => undefined }}
        />
      ))

      expect(songPage(container)).toEqual([])
      expect(cards(container)).toHaveLength(2)
    })
  }

  it('are offered by no song card, finished or separating', () => {
    store.sessions.set('song-p', {
      ...song('song-p'),
      status: 'processing',
      progress: 40,
      outputs: undefined,
    } as unknown as UvrSession)
    const { container } = openStudio()

    expect(
      screen.queryAllByRole('button', { name: /View (results|progress)/iu }),
    ).toEqual([])
    // The separating song says how far it is on its own card.
    expect(statusLines(container)).toContain('Processing… 40%')
  })

  // The room's queue sends every song (karaoke-import-queue.ts). The web's
  // own run went round it: a second send beside the queue's, no plans when
  // no songs were left, and a song the server still kept paid for again.
  it("are not opened by a song's Retry, which goes to the studio and starts no run here", async () => {
    build.cloud = true
    store.sessions.set('song-c', failed('song-c'))
    const onRetry = vi.fn()
    const { container } = openStudio(undefined, undefined, onRetry)

    fireEvent.click(screen.getByRole('button', { name: /Retry/u }))
    await settle()

    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(onRetry).toHaveBeenCalledWith('song-c')
    expect(pipeline.started).toEqual([])
    expect(store.current).toBeNull()
    expect(songPage(container)).toEqual([])
    expect(cards(container)).toHaveLength(3)
  })

  // What is saved with a failed song is English, the server's or the queue's
  // own. The room's queue says the reason in the app's language.
  it('say of a failed song what the studio says, and not what was saved with it', () => {
    build.cloud = true
    store.sessions.set('song-c', failed('song-c'))
    const why = vi.fn(() => ({ line: 'It never got there.', canRetry: true }))
    const { container } = openStudio(
      undefined,
      undefined,
      vi.fn(),
      undefined,
      why,
    )

    expect(statusLines(container)).toContain('It never got there.')
    expect(why).toHaveBeenCalledWith(
      expect.objectContaining({
        sessionId: 'song-c',
        error: 'The separation failed.',
      }),
    )
    expect(screen.getAllByRole('button', { name: /Retry/u })).toHaveLength(1)
    cleanup()

    const lines = statusLines(openStudio().container)
    expect(lines).toContain('Processing failed')
    expect(lines).not.toContain('The separation failed.')
  })

  it('leave a failed song with no Retry where a second try cannot bring it', () => {
    build.cloud = true
    store.sessions.set('song-c', failed('song-c'))
    const { container } = openStudio(
      undefined,
      undefined,
      vi.fn(),
      undefined,
      () => ({
        line: 'Its copy is gone.',
        canRetry: false,
      }),
    )

    expect(statusLines(container)).toContain('Its copy is gone.')
    expect(screen.queryByRole('button', { name: /Retry/u })).toBeNull()
  })

  it('leave a failed song with no Retry where the studio sends none again', () => {
    build.cloud = true
    store.sessions.set('song-c', failed('song-c'))
    const { container } = openStudio()

    expect(screen.queryByRole('button', { name: /Retry/u })).toBeNull()
    expect(cards(container)).toHaveLength(3)
  })
})

describe("the studio's Sing view", () => {
  /** A sure match for `sessionId`, placed `matchOffsetSec` into the song. */
  const found = (
    sessionId: string,
    matchOffsetSec: number | undefined,
  ): MatchCandidate => ({
    melodyId: `stem:${sessionId}`,
    name: sessionId,
    confidence: 92,
    source: 'stem',
    sessionId,
    matchOffsetSec,
    breakdown: {
      pitchScore: 0.9,
      intervalScore: 0.9,
      chromaScore: 0.9,
      rhythmScore: 0.9,
      lengthBonus: 1,
    },
  })

  const NO_CONTOUR: LivePitchContour = {
    frames: [],
    onsets: [],
    durationSec: 0,
    noteSequence: [],
    ioiSequence: [],
    noteDurations: [],
  }

  /** The Sing view, listening, and the match it hands the panel. */
  const singAndFind = async (candidate: MatchCandidate) => {
    const studio = openStudio()
    studio.controls().showView('shazam-listen')
    await waitFor(() => expect(sing.onMatch).not.toBeNull())
    sing.onMatch?.({
      candidates: [candidate],
      contour: NO_CONTOUR,
      hummingNormalized: false,
    })
    return studio
  }

  it('hands a song found by singing to the room, from where the singing began', async () => {
    const { onSing } = await singAndFind(found('song-b', 42.5))

    expect(onSing.mock.calls).toEqual([['song-b', 42.5]])
    expect(mixers.mounted).toEqual([])
  })

  it('hands one found with no place to the room as any other song, from the top', async () => {
    const { onSing } = await singAndFind(found('song-b', undefined))

    expect(onSing).toHaveBeenCalledTimes(1)
    expect(onSing.mock.calls[0]).toStrictEqual(['song-b'])
    expect(mixers.mounted).toEqual([])
  })
})
