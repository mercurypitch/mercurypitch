// ============================================================
// What the window says that takes a playlist to Drive, word for word
// ============================================================
//
// Every face of it, in every state of playlist-sync.fixture.tsx: every line,
// and every name and tip, in order.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock(
  '@/stores/drive-sync-store',
  async () => (await import('./playlist-sync.fixture')).driveStore,
)
vi.mock('@/db/services/playlist-readiness-service', async (importOriginal) =>
  (await import('./playlist-sync.fixture')).readiness(await importOriginal()),
)
vi.mock('@/db/services/playlist-drive-sync', async (importOriginal) =>
  (await import('./playlist-sync.fixture')).driveSync(await importOriginal()),
)
vi.mock(
  '@/db/services/auth-service',
  async () => (await import('@/stores/drive-sync.fixture')).authService,
)
vi.mock(
  '@/db/services/drive-connect-service',
  async () => (await import('@/stores/drive-sync.fixture')).connectService,
)
vi.mock('@/db/services/portable-bundle-service', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import('@/stores/drive-sync.fixture')).packing,
}))

import { GOOGLE_SAYS } from '@/stores/drive-sync.fixture'
import { saidIn } from '@/tests/helpers/said-in'
import { AFTER, BEFORE, DURING, FAILED_SYNCS, failSync, openSheet, press, sheet, } from './playlist-sync.fixture'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const HEAD = ['Party TV Playlist', 'Sync “Friday Night” to Drive']

/** The buttons under it. What follows an icon starts with a space. */
const foot = (button: string): string[] => [
  ' Save .mpplay',
  'Cancel',
  ` ${button}`,
]

// ------------------------------------------------------------
// Before it starts
// ------------------------------------------------------------

describe('before a sync', () => {
  const GOES = 'Uploads missing tracks to Drive so you can load this set on TV.'
  const CONNECT =
    'Connect Google Drive to sync this set, or save a .mpplay file locally.'
  const face = (about: string, button: string, ...body: string[]): string[] => [
    ...HEAD,
    about,
    'name: Close',
    ...body,
    ...foot(button),
  ]
  const MIA = ['Song One', 'Mia', 'Song Two', 'Mia', 'Song Three', 'Mia']
  const THREE_READY = [
    'All 3 songs ready',
    '3 songs ready with stems, pitch guide and timed lyrics',
    ...MIA,
  ]
  const ONE_READY = [
    '1 song ready with stems, pitch guide and timed lyrics',
    'Song One',
    'Mia',
  ]

  const SAYS: Record<keyof typeof BEFORE, string[]> = {
    'the songs are looked at': face(
      GOES,
      'Sync to Drive',
      ' Checking stems, pitch guides and lyrics…',
    ),
    'the connection is looked at': face(
      'Checking your Google Drive connection…',
      'Checking Drive…',
      ...THREE_READY,
    ),
    'the connection is not known': face(
      'Could not verify your Google Drive connection. Retry below, or save a .mpplay file locally.',
      'Retry Drive check',
      ...THREE_READY,
    ),
    'the connection is not known, and why': face(
      'WHY NOT.',
      'Retry Drive check',
      ...THREE_READY,
    ),
    'not connected': face(CONNECT, 'Connect Google Drive', ...THREE_READY),
    'on the way to Google': face(CONNECT, 'Connecting…', ...THREE_READY),
    'back from Google without a Drive': face(
      CONNECT,
      'Connect Google Drive',
      'WHY NOT.',
      ...THREE_READY,
    ),
    'every song is ready': face(GOES, 'Sync to Drive', ...THREE_READY),
    'one song, and it is ready': face(
      GOES,
      'Sync to Drive',
      'All 1 song ready',
      ...ONE_READY,
    ),
    'no song at all': face(GOES, 'Sync to Drive', 'All 0 songs ready'),
    'some songs to check': face(
      GOES,
      'Sync anyway',
      '1 of 4 ready',
      '3 to check',
      'tip: Song One',
      'Song One',
      'Stems missing',
      'tip: Song Two',
      'Song Two',
      'No pitch guide · No lyrics',
      'Open song',
      'tip: Song Three',
      'Song Three',
      'Lyrics untimed · No singer · Key shift ignored on TV',
      'Open song',
      '1 song ready with stems, pitch guide and timed lyrics',
      'Song Four',
      'Mia',
    ),
    'one song too many': face(
      GOES,
      'Sync to Drive',
      'All 1 song ready',
      'Party queues hold up to 40 songs. The extra 1 song is left out of this sync.',
      ...ONE_READY,
    ),
    'more songs too many': face(
      GOES,
      'Sync to Drive',
      'All 1 song ready',
      'Party queues hold up to 40 songs. The extra 3 songs are left out of this sync.',
      ...ONE_READY,
    ),
  }

  it.each(Object.entries(BEFORE))('%s', async (name, state) => {
    const root = await openSheet(state)
    expect(saidIn(root)).toEqual(SAYS[name as keyof typeof SAYS])
  })

  it('says why the way to Google did not open', async () => {
    const root = await openSheet({ state: 'disconnected', error: 'WHY NOT.' })
    await press(root)
    expect(root.querySelector('[role="alert"]')).toHaveTextContent('WHY NOT.')
  })

  it('has a sentence for each way back from Google without a Drive', async () => {
    const { driveConnectFailureMessage: said } =
      await import('@/db/services/playlist-drive-sync')
    expect(said('declined')).toBe('Google Drive access was not granted.')
    expect(said('no_refresh_token')).toBe(
      'Google did not return lasting access. Try again and pick your Google account.',
    )
    expect(said('store_failed')).toBe(
      'Drive access could not be saved. Please try again.',
    )
    expect(said('finish_failed')).toBe(
      'Drive access could not be finished. Please try again.',
    )
    expect(said('signed_out')).toBe(
      'Sign in to MercuryPitch first to connect Google Drive.',
    )
    expect(said('offline')).toBe(
      'Could not reach the server to finish connecting Google Drive.',
    )
    expect(said('server_error')).toBe('Google Drive could not be connected.')
  })
})

// ------------------------------------------------------------
// While it goes on, and when it is over
// ------------------------------------------------------------

describe('during a sync', () => {
  const going = (step: string, percent: string): string[] => [
    'Party TV Playlist',
    'Syncing “Friday Night”',
    step,
    percent,
    '1. Tracks to Drive',
    '2. Save playlist manifest',
    'Cancel sync',
  ]
  const SAYS: Record<keyof typeof DURING, string[]> = {
    'nothing heard of it': going('Checking Google Drive folder…', '0%'),
    'the folder is looked for': going('Checking Google Drive folder…', '4%'),
    'the first song of three': going('Uploading missing track 1 of 3', '8%'),
    'the last song of three': going('Uploading missing track 3 of 3', '61%'),
    'the list itself': going('Saving playlist manifest to Drive', '93%'),
    'all but done': going('Synced to Google Drive', '100%'),
  }

  it.each(Object.entries(DURING))('%s', async (name, state) => {
    const root = await press(await openSheet(state))
    expect(saidIn(root)).toEqual(SAYS[name as keyof typeof SAYS])
  })
})

describe('after a sync', () => {
  const done = (what: string): string[] => [
    ...HEAD,
    'name: Close',
    'Synced to Google Drive',
    what,
    'Open Karaoke Party',
    'Done',
  ]
  const SAYS: Record<keyof typeof AFTER, string[]> = {
    'one song': done(
      '1 track ready for Karaoke Party. Open /party on your phone to load this set on TV.',
    ),
    'more songs': done(
      '12 tracks ready for Karaoke Party. Open /party on your phone to load this set on TV.',
    ),
    'all but one': done(
      '11 tracks ready for Karaoke Party. Open /party on your phone to load this set on TV. (1 failed to upload and were skipped.)',
    ),
    'all but two': done(
      '1 track ready for Karaoke Party. Open /party on your phone to load this set on TV. (2 failed to upload and were skipped.)',
    ),
  }

  it.each(Object.entries(AFTER))('%s', async (name, state) => {
    const root = await press(await openSheet(state))
    expect(saidIn(root)).toEqual(SAYS[name as keyof typeof SAYS])
  })
})

// ------------------------------------------------------------
// When it fails
// ------------------------------------------------------------

describe('a sync that fails', () => {
  const EXPIRED =
    'Google Drive access has expired. Reconnect Drive to continue.'
  const SAYS: Record<keyof typeof FAILED_SYNCS, string> = {
    'Google says no': 'Drive answered 503',
    'Google says no, and why': 'Drive answered 403: Rate Limit Exceeded',
    'Google says no, at length': `Drive answered 403: ${GOOGLE_SAYS.slice(0, 300)}`,
    'Google makes a folder and does not name it':
      'Drive did not return a folder id.',
    'there is no network': 'Failed to fetch',
    'the key is refused twice': EXPIRED,
    'there is no key this time': EXPIRED,
    'the connection is gone': EXPIRED,
    'our server does not answer':
      'No answer from https://api.test/api/auth/drive/token within 20000 ms',
    'something else goes wrong': 'THE BROWSER SAYS WHY.',
    'something goes wrong without a word': '',
    'no song goes there':
      'None of the playlist songs could be uploaded to Drive.',
    'Google opens no upload for the list':
      'Drive would not open a playlist upload session.',
    'Google does not say where to send the list':
      'Drive did not return a playlist upload URL.',
    'Google refuses the list': 'Drive refused the playlist upload (500).',
    'Google does not name the list':
      'Drive did not return the playlist file id.',
    'something else goes wrong, and it is no error':
      'Could not sync this playlist.',
  }

  it.each(Object.entries(FAILED_SYNCS))('%s', async (way, goWrong) => {
    const root = await failSync(goWrong)
    const why = SAYS[way as keyof typeof SAYS]
    expect(saidIn(root)).toEqual([
      ...HEAD,
      'name: Close',
      ...(why === '' ? [] : [why]),
      ...foot('Sync to Drive'),
    ])
  })

  it('says it in a line of its own once the connection is not known either', async () => {
    const root = await failSync(FAILED_SYNCS['Google says no'])
    sheet.state = 'unknown'
    await press(root)
    expect(root.querySelector('[role="alert"]')).toHaveTextContent(
      'Could not sync this playlist to Drive.',
    )
  })

  it('says it too when the songs cannot be looked at', async () => {
    const why = async (error: unknown): Promise<string> => {
      const root = await openSheet({ look: () => Promise.reject(error) })
      return root.querySelector('[role="alert"]')?.textContent ?? ''
    }
    expect(await why(new Error('THE BROWSER SAYS WHY.'))).toBe(
      'THE BROWSER SAYS WHY.',
    )
    expect(await why('no')).toBe('Could not inspect this playlist.')
  })
})
