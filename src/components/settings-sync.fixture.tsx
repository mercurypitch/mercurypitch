// ============================================================
// Settings › Sync in every state, for the tests that read it
// ============================================================
//
// The page draws what the browser, our server and the Drive store answer. Here
// is a value for each of those answers, and a list of what they can be, block
// by block. A test file puts these in place of the modules they are named
// after:
//
//   vi.mock('@/stores/drive-sync-store', async () =>
//     (await import('./settings-sync.fixture')).driveStore)
//
// What the store itself says when a job fails is src/stores/
// drive-sync-english.test.ts's: here a failure is a word of the test's own.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { beforeAll } from 'vitest'
import type { KaraokePlaylistRecord } from '@/db'
import type { DriveConnectResult } from '@/db/services/auth-service'
import type { SyncedPlaylistInfo } from '@/db/services/playlist-drive-sync'
import type { DriveCandidate, DriveConnectionState, DriveFailure, DriveJob, DriveScan, } from '@/stores/drive-sync-store'

const MB = 1024 * 1024
const GB = 1024 * MB

const NOTHING: DriveScan = { inDrive: 0, here: 0, toBackUp: [], toRestore: [] }

const AT_FIRST = {
  // ── The browser ──
  storage: { usage: 1.5 * MB, quota: 12 * MB } as {
    usage: number
    quota: number
  } | null,
  persisted: true as boolean | null,
  /** What it answers when it is asked to keep the library. */
  keeps: (): Promise<boolean> => Promise.resolve(false),
  installed: true,
  onAPhone: false,
  // ── The library ──
  /** When the songs on this device are read. */
  read: (): Promise<void> => Promise.resolve(),
  here: 0,
  known: 0,
  elsewhere: 0,
  // ── The account, and the Drive ──
  signedIn: true,
  /** How a way to Google and back ended, where there was one. */
  cameBack: null as DriveConnectResult | null,
  status: (): Promise<void> => Promise.resolve(),
  state: 'connected' as DriveConnectionState,
  email: null as string | null,
  busy: false,
  scan: null as DriveScan | null,
  folder: null as string | null,
  job: null as DriveJob | null,
  stopping: false,
  failures: [] as DriveFailure[],
  error: null as string | null,
  // ── The karaoke playlists ──
  playlists: [] as KaraokePlaylistRecord[],
  inDrive: {} as Record<string, SyncedPlaylistInfo>,
  reading: false,
}

export type SyncPage = typeof AT_FIRST

/** What the page is drawn from. */
export const page: SyncPage = { ...AT_FIRST }

// ------------------------------------------------------------
// In place of the modules
// ------------------------------------------------------------

export const durableWrite = {
  storageEstimate: () => Promise.resolve(page.storage),
}

export const persistentStorage = {
  isStoragePersisted: () => Promise.resolve(page.persisted),
  requestPersistentStorage: () => page.keeps(),
}

export const pwaInstall = {
  isStandalone: () => page.installed,
  needsIosInstallHint: () => page.onAPhone,
}

export const authService = {
  accountHeld: () => page.signedIn,
  takeDriveConnectResult: () => page.cameBack,
}

export const connectService = {
  finishDriveConnect: () => Promise.resolve({ ok: true }),
}

const times = (count: number): { status: string }[] =>
  Array.from({ length: count }, () => ({ status: 'completed' }))

export const manifestService = {
  syncLibraryList: () => Promise.resolve(times(page.elsewhere)),
  readLibraryManifests: () => Promise.resolve(times(page.known)),
}

export const uvrStore = {
  getAllUvrSessions: () => times(page.here),
  whenSessionStoreReady: () => page.read(),
}

const nothing = (): Promise<void> => Promise.resolve()

export const driveStore = {
  backUpToDrive: nothing,
  connectDrive: nothing,
  disconnectDriveSync: nothing,
  driveBusy: () => page.busy,
  driveEmail: () => page.email,
  driveError: () => page.error,
  driveFolderId: () => page.folder,
  driveJob: () => page.job,
  driveJobFailures: () => page.failures,
  driveJobStopping: () => page.stopping,
  driveScan: () => page.scan,
  driveState: () => page.state,
  refreshDriveStatus: () => page.status(),
  restoreFromDrive: nothing,
  scanDrive: nothing,
  stopDriveJob: () => undefined,
}

export const playlistSync = {
  refreshSyncedPlaylists: nothing,
  syncedPlaylists: () => page.inDrive,
  syncedPlaylistsBusy: () => page.reading,
  syncedPlaylistsLoaded: () => true,
}

export const playlistStore = {
  getPlaylistsReactive: () => page.playlists,
  initKaraokePlaylistStore: nothing,
  playlistSongCount: (playlist: KaraokePlaylistRecord) => playlist.items.length,
}

// ------------------------------------------------------------
// Drawing it
// ------------------------------------------------------------

// On a busy machine it takes longer to load the page, with all that it draws,
// than a test may take. So it is loaded once, before the first.
beforeAll(async () => {
  await import('./SyncSettings')
}, 30_000)

/** Until everything that was asked for has come and been drawn. */
async function settled(): Promise<void> {
  for (let turn = 0; turn < 6; turn += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

/** The page, drawn from `state` and from what it starts with. */
export async function openSync(state: Partial<SyncPage>): Promise<Element> {
  cleanup()
  Object.assign(page, AT_FIRST, state)
  const { SyncSettings } = await import('./SyncSettings')
  const { container } = render(() => <SyncSettings />)
  await settled()
  return container
}

/** One of the page's blocks, by its heading's place. */
export function block(root: Element, which: 'storage' | 'library' | 'drive') {
  return root.children[['storage', 'library', 'drive'].indexOf(which)]
}

export const pending = (): Promise<never> => new Promise(() => undefined)

/** Somebody presses the button that asks the browser to keep the library. */
export async function askToKeep(root: Element): Promise<void> {
  const button = block(root, 'storage').querySelector('button')
  if (button !== null) fireEvent.click(button)
  await settled()
}

/** Somebody takes the first song of the list out of the restore. */
export async function leaveOneOut(): Promise<void> {
  fireEvent.click(screen.getAllByRole('checkbox')[1])
  await settled()
}

// ------------------------------------------------------------
// What the page can be drawn from
// ------------------------------------------------------------

export const STORAGE = {
  'nothing read yet': { read: pending },
  'the browser does not say how much': { storage: null },
  'some of it used': {},
  'more than a gigabyte': {
    storage: { usage: 300.4 * MB, quota: 2.5 * GB },
  },
  'none of it used': { storage: { usage: 0, quota: 12 * MB } },
  'a browser that gives nothing': { storage: { usage: 0, quota: 0 } },
  'not protected': { persisted: false },
  'the browser does not say whether': { persisted: null },
  'not installed': { persisted: false, installed: false },
  'not installed, on an iPhone': {
    persisted: true,
    installed: false,
    onAPhone: true,
  },
} satisfies Record<string, Partial<SyncPage>>

export const LIBRARY = {
  'nothing anywhere': {},
  'one song here': { here: 1 },
  'some in the account': { here: 2, known: 5 },
  'some not here yet': { here: 2, known: 5, elsewhere: 3 },
} satisfies Record<string, Partial<SyncPage>>

const song = (title: string, bytes?: number): DriveCandidate => ({
  fileHash: title,
  title,
  ref: title,
  ...(bytes === undefined ? {} : { bytes }),
})

const scan = (
  inDrive: number,
  toBackUp: readonly string[],
  toRestore: readonly DriveCandidate[],
): DriveScan => ({
  ...NOTHING,
  inDrive,
  toBackUp: toBackUp.map((title) => song(title)),
  toRestore: [...toRestore],
})

export const BOTH_SIDES = scan(
  12,
  ['Third Song', 'Fourth Song'],
  [song('First Song', 9.44 * MB), song('Second Song', 11.2 * MB)],
)

const job = (of: Partial<DriveJob>): DriveJob => ({
  kind: 'backup',
  title: '',
  done: 0,
  total: 3,
  ratio: 0,
  failed: 0,
  movedBytes: null,
  totalBytes: null,
  ...of,
})

const refusal = (error: string): Partial<SyncPage> => ({
  state: 'disconnected',
  cameBack: { ok: false, error },
})

export const DRIVE = {
  'nobody signed in': { signedIn: false },
  'not known yet': { state: 'unknown' },
  'not known, and why': { state: 'unknown', error: 'WHY NOT.' },
  'not connected': { state: 'disconnected' },
  'on the way to Google': { state: 'disconnected', busy: true },
  'back from Google: declined': refusal('declined'),
  'back from Google: no_refresh_token': refusal('no_refresh_token'),
  'back from Google: store_failed': refusal('store_failed'),
  'back from Google: finish_failed': refusal('finish_failed'),
  'back from Google: signed_out': refusal('signed_out'),
  'back from Google: offline': refusal('offline'),
  'back from Google: a word nobody knows': refusal('server_error'),
  'the check on the way in fails': {
    state: 'disconnected',
    status: () => Promise.reject(new Error('no')),
  },
  connected: {},
  'connected, with an address': { email: 'singer@example.test' },
  'being checked': { busy: true },
  'nothing in it': { scan: NOTHING },
  'one song, here too': { scan: scan(1, [], []) },
  'one song more on each side': {
    scan: scan(2, ['Third Song'], [song('First Song')]),
  },
  'songs on both sides': { scan: BOTH_SIDES, folder: 'folder-1' },
  'a song without a name': { scan: scan(1, [], [song('Untitled song')]) },
  'a backup that starts': { scan: BOTH_SIDES, job: job({}) },
  'a song on its way': {
    scan: BOTH_SIDES,
    job: job({
      title: 'Third Song',
      done: 1,
      movedBytes: 4.25 * MB,
      totalBytes: 11.4 * MB,
    }),
  },
  'a song on its way back': {
    scan: BOTH_SIDES,
    job: job({ kind: 'restore', title: 'First Song', total: 2, failed: 1 }),
  },
  'a song without a name on its way back': {
    scan: BOTH_SIDES,
    job: job({ kind: 'restore', title: 'Untitled song', total: 2 }),
  },
  'a job that stops': {
    scan: BOTH_SIDES,
    job: job({ kind: 'restore', failed: 2 }),
    stopping: true,
  },
  'one song did not make it': {
    failures: [{ title: 'First Song', reason: 'WHY NOT.' }],
  },
  'some songs did not make it': {
    failures: [
      { title: 'First Song', reason: 'WHY NOT.' },
      { title: 'Untitled song', reason: 'WHY NOT EITHER.' },
    ],
    error: 'WHAT WENT WRONG.',
  },
} satisfies Record<string, Partial<SyncPage>>

const playlist = (
  id: string,
  name: string,
  songs: number,
  updatedAt = '2026-10-15T12:00:00Z',
): KaraokePlaylistRecord => ({
  id,
  name,
  createdAt: '2026-10-01T12:00:00Z',
  updatedAt,
  items: Array.from({ length: songs }, (_, at) => ({
    id: `${id}-${at}`,
    kind: 'session' as const,
    refId: `song-${at}`,
  })),
})

const synced = (
  name: string,
  songCount: number,
  updatedAt = '2026-10-15T12:00:00Z',
): SyncedPlaylistInfo => ({ fileId: name, name, updatedAt, songCount })

export const PLAYLISTS = {
  'none anywhere': {},
  'being read': { reading: true },
  'one here and not there': { playlists: [playlist('a', 'First Night', 1)] },
  'some of each': {
    playlists: [
      playlist('a', 'First Night', 1),
      playlist('b', 'Second Night', 12, '2026-10-16T12:00:00Z'),
      playlist('c', 'Third Night', 0),
    ],
    inDrive: {
      a: synced('First Night', 1),
      b: synced('Second Night', 12),
      d: synced('Fourth Night', 1),
      e: synced('Fifth Night', 20),
    },
    reading: true,
  },
  'one there and not here': { inDrive: { d: synced('Fourth Night', 2) } },
  'one there without a name': { inDrive: { d: synced('Karaoke playlist', 2) } },
} satisfies Record<string, Partial<SyncPage>>

/** The playlists' part of the Drive block. */
export const playlistBlock = (): Element =>
  screen.getByTestId('sync-drive-playlists')
