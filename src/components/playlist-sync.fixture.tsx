// ============================================================
// The window that takes a playlist to Drive, for the tests that read it
// ============================================================
//
// It has four faces: what of the playlist is ready, how far the sync is, that
// it is done, and that it is not. Here is every state of each, drawn over a
// Drive store that answers from `sheet`. The sync itself is the real one where
// a state has none of its own: src/stores/drive-sync.fixture.ts then stands
// for the account and the packing, and src/tests/helpers/google-drive.ts for
// Google.
//
// A test that draws it imports this file before anything that it puts a mock
// of in place. Loaded first from inside a mock that is being made, this file
// would draw a window that still holds the real module.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { beforeAll } from 'vitest'
import type { KaraokePlaylistRecord } from '@/db'
import type * as PlaylistDriveSync from '@/db/services/playlist-drive-sync'
import type { PlaylistSyncOutcome, PlaylistSyncProgress, } from '@/db/services/playlist-drive-sync'
import type * as PlaylistReadiness from '@/db/services/playlist-readiness-service'
import type { AuditedPlaylistTrack, PlaylistReadinessAudit, PlaylistTrackIssue, } from '@/db/services/playlist-readiness-service'
import { FAILED_CHECKS, startAgain, world } from '@/stores/drive-sync.fixture'
import type { DriveConnectionState } from '@/stores/drive-sync-store'
import { drive, refusedWith, songFile } from '@/tests/helpers/google-drive'

export const PLAYLIST: KaraokePlaylistRecord = {
  id: 'friday',
  name: 'Friday Night',
  createdAt: '2026-10-01T12:00:00Z',
  updatedAt: '2026-10-15T12:00:00Z',
  items: [],
}

// ------------------------------------------------------------
// What a look at the playlist finds
// ------------------------------------------------------------

/** A song of the playlist, with what it lacks. */
const track = (
  hash: string,
  issues: readonly PlaylistTrackIssue[] = [],
  of: Partial<AuditedPlaylistTrack> = {},
): AuditedPlaylistTrack => ({
  sessionId: `session-${hash}`,
  fileHash: hash,
  title: `Song ${hash}`,
  singerName: 'Mia',
  hasStems: true,
  hasPitch: true,
  lyricsKind: 'word',
  issues: [...issues],
  isFullyReady: issues.length === 0,
  canSync: true,
  ...of,
})

const found = (
  tracks: AuditedPlaylistTrack[],
  truncatedCount = 0,
): PlaylistReadinessAudit => {
  const ready = tracks.filter((one) => one.issues.length === 0).length
  return {
    playlistId: PLAYLIST.id,
    playlistName: PLAYLIST.name,
    totalTracks: tracks.length,
    syncableTracks: tracks.filter((one) => one.canSync).length,
    readyTracks: ready,
    issueTracks: tracks.length - ready,
    unassignedCount: 0,
    missingStemsCount: 0,
    truncatedCount,
    tracks,
    manifest: {
      format: 'mpplay',
      version: 1,
      id: PLAYLIST.id,
      name: PLAYLIST.name,
      updatedAt: PLAYLIST.updatedAt,
      tracks: tracks.map(({ fileHash, title }) => ({
        fileHash: fileHash ?? '',
        title,
      })),
    },
  }
}

const ONE = found([track('One')])
const THREE = found([track('One'), track('Two'), track('Three')])
const SOME_TO_CHECK = found([
  track('One', ['missing_stems'], { hasStems: false, canSync: false }),
  track('Two', ['missing_pitch', 'missing_lyrics']),
  track('Three', ['untimed_lyrics', 'unassigned_singer', 'key_shift_note']),
  track('Four'),
])

// ------------------------------------------------------------
// In place of the modules
// ------------------------------------------------------------

type Report = (progress: PlaylistSyncProgress) => void

const AT_FIRST = {
  state: 'connected' as DriveConnectionState,
  busy: false,
  error: null as string | null,
  check: (): Promise<void> => Promise.resolve(),
  connect: (): Promise<void> => Promise.resolve(),
  look: (): Promise<PlaylistReadinessAudit> => Promise.resolve(THREE),
  /** The sync, where it is not the real one over a fake Google. */
  sync: null as ((report: Report) => Promise<PlaylistSyncOutcome>) | null,
  /** What came back from Google with somebody who had gone to connect. */
  cameBackWith: null as string | null,
}

export type Sheet = typeof AT_FIRST

export const sheet: Sheet = { ...AT_FIRST }

export const driveStore = {
  connectDrive: () => sheet.connect(),
  driveBusy: () => sheet.busy,
  driveError: () => sheet.error,
  driveState: () => sheet.state,
  refreshDriveStatus: () => sheet.check(),
  scanDrive: () => Promise.resolve(),
}

export const readiness = (
  real: typeof PlaylistReadiness,
): typeof PlaylistReadiness => ({
  ...real,
  auditPlaylistReadiness: () => sheet.look(),
})

export const driveSync = (
  real: typeof PlaylistDriveSync,
): typeof PlaylistDriveSync => ({
  ...real,
  syncPlaylistToDrive: (audit, opts = {}) =>
    sheet.sync === null
      ? real.syncPlaylistToDrive(audit, opts)
      : sheet.sync((progress) => opts.onProgress?.(progress)),
})

// ------------------------------------------------------------
// Drawing it
// ------------------------------------------------------------

// On a busy machine it takes longer to load the window, with all that it
// draws, than a test may take. So it is loaded once, before the first.
beforeAll(async () => {
  await import('./PlaylistSyncDialog')
}, 30_000)

async function settled(turns: number): Promise<void> {
  for (let turn = 0; turn < turns; turn += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

/** The window over `state`, and over what it starts with. */
export async function openSheet(state: Partial<Sheet> = {}): Promise<Element> {
  cleanup()
  Object.assign(sheet, AT_FIRST, state)
  const { PlaylistSyncDialog } = await import('./PlaylistSyncDialog')
  render(() => (
    <PlaylistSyncDialog
      playlist={PLAYLIST}
      onClose={() => undefined}
      onOpenSession={() => undefined}
      initialError={sheet.cameBackWith}
    />
  ))
  await settled(6)
  return screen.getByRole('dialog')
}

/** Somebody presses the button the window is there for, its last, and the sync
 *  goes as far as it will. */
export async function press(root: Element): Promise<Element> {
  const button = [...root.querySelectorAll('footer button')].at(-1)
  if (button !== undefined) fireEvent.click(button)
  await settled(20)
  return root
}

const pending = (): Promise<never> => new Promise(() => undefined)

// ------------------------------------------------------------
// Its states
// ------------------------------------------------------------

export const BEFORE = {
  'the songs are looked at': { look: pending },
  'the connection is looked at': { state: 'unknown', check: pending },
  'the connection is not known': { state: 'unknown' },
  'the connection is not known, and why': {
    state: 'unknown',
    error: 'WHY NOT.',
  },
  'not connected': { state: 'disconnected' },
  'on the way to Google': { state: 'disconnected', busy: true },
  'back from Google without a Drive': {
    state: 'disconnected',
    cameBackWith: 'WHY NOT.',
  },
  'every song is ready': {},
  'one song, and it is ready': { look: () => Promise.resolve(ONE) },
  'no song at all': { look: () => Promise.resolve(found([])) },
  'some songs to check': { look: () => Promise.resolve(SOME_TO_CHECK) },
  'one song too many': {
    look: () => Promise.resolve(found([track('One')], 1)),
  },
  'more songs too many': {
    look: () => Promise.resolve(found([track('One')], 3)),
  },
} satisfies Record<string, Partial<Sheet>>

const going =
  (progress?: Partial<PlaylistSyncProgress>): Sheet['sync'] =>
  (report) => {
    if (progress !== undefined) {
      report({
        phase: 'tracks',
        currentTitle: 'Song One',
        doneTracks: 0,
        totalMissing: 0,
        percent: 8,
        ...progress,
      })
    }
    return pending()
  }

export const DURING = {
  'nothing heard of it': { sync: going() },
  'the folder is looked for': {
    sync: going({ phase: 'checking', percent: 4 }),
  },
  'the first song of three': { sync: going({ totalMissing: 3 }) },
  'the last song of three': {
    sync: going({ doneTracks: 2, totalMissing: 3, percent: 61 }),
  },
  'the list itself': { sync: going({ phase: 'manifest', percent: 93 }) },
  'all but done': { sync: going({ phase: 'done', percent: 100 }) },
} satisfies Record<string, Partial<Sheet>>

const ended = (syncedTracks: number, failed = 0): Sheet['sync'] => {
  const failedTracks = Array.from({ length: failed }, (_, at) => ({
    title: `Song ${at}`,
    reason: 'WHY NOT.',
  }))
  return () =>
    Promise.resolve({
      fileId: 'file-1',
      uploadedTracks: syncedTracks,
      failedTracks,
      syncedTracks,
    })
}

export const AFTER = {
  'one song': { sync: ended(1) },
  'more songs': { sync: ended(12) },
  'all but one': { sync: ended(11, 1) },
  'all but two': { sync: ended(1, 2) },
} satisfies Record<string, Partial<Sheet>>

/** Every song of `THREE` is in Drive already: only the list goes there. */
const songsAreThere = (): void => {
  drive.songs = ['One', 'Two', 'Three'].map((hash) => songFile(hash, hash))
}

/** A way for the real sync to end: what is set up before it starts. */
export const FAILED_SYNCS = {
  ...FAILED_CHECKS,
  'no song goes there': () => {
    world.pack = () => Promise.reject(new Error('no'))
  },
  'Google opens no upload for the list': () => {
    songsAreThere()
    drive.answers.set('openUpload', refusedWith(403))
  },
  'Google does not say where to send the list': () => {
    songsAreThere()
    drive.answers.set('openUpload', () => new Response(''))
  },
  'Google refuses the list': () => {
    songsAreThere()
    drive.answers.set('send', refusedWith(500))
  },
  'Google does not name the list': () => {
    songsAreThere()
    drive.answers.set('send', () => Response.json({}))
  },
  'something else goes wrong, and it is no error': () => {
    world.key = () => Promise.reject('no')
  },
} as const

/** The window once the real sync has ended that way. */
export async function failSync(goWrong: () => void): Promise<Element> {
  startAgain()
  goWrong()
  return press(await openSheet())
}
