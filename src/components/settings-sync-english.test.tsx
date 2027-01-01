// ============================================================
// What Settings › Sync says, in English, word for word
// ============================================================
//
// Every state of settings-sync.fixture.tsx, block by block: every line, and
// every name and tip, in order.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock(
  '@/db/durable-write',
  async () => (await import('./settings-sync.fixture')).durableWrite,
)
vi.mock(
  '@/db/persistent-storage',
  async () => (await import('./settings-sync.fixture')).persistentStorage,
)
vi.mock(
  '@/db/services/auth-service',
  async () => (await import('./settings-sync.fixture')).authService,
)
vi.mock(
  '@/db/services/drive-connect-service',
  async () => (await import('./settings-sync.fixture')).connectService,
)
vi.mock('@/db/services/playlist-drive-sync', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import('./settings-sync.fixture')).playlistSync,
}))
vi.mock(
  '@/db/services/song-manifest-service',
  async () => (await import('./settings-sync.fixture')).manifestService,
)
vi.mock(
  '@/lib/pwa-install',
  async () => (await import('./settings-sync.fixture')).pwaInstall,
)
vi.mock(
  '@/stores/drive-sync-store',
  async () => (await import('./settings-sync.fixture')).driveStore,
)
vi.mock(
  '@/stores/karaoke-playlist-store',
  async () => (await import('./settings-sync.fixture')).playlistStore,
)
vi.mock(
  '@/stores/uvr-store',
  async () => (await import('./settings-sync.fixture')).uvrStore,
)
vi.mock('./InstallAppButton', () => ({ InstallAppButton: () => null }))

import { saidIn } from '@/tests/helpers/said-in'
import { askToKeep, block, BOTH_SIDES, DRIVE, leaveOneOut, LIBRARY, openSync, pending, playlistBlock, PLAYLISTS, STORAGE, } from './settings-sync.fixture'

afterEach(cleanup)

// ------------------------------------------------------------
// Storage on this device
// ------------------------------------------------------------

describe('the storage', () => {
  const KEEP = 'Keep my library on this device'
  const KEEP_NOTE =
    'Asks the browser for persistent storage. Some grant it silently, some show a prompt, and some decide for themselves from how often you use the app.'
  const SAFE = 'Your library is protected from being cleared.'
  const NOT_SAFE = 'Your library is not protected from being cleared.'
  const storage = (used: string, ...rest: string[]): string[] => [
    'Storage on this device',
    used,
    'Songs, stems, lyrics and analysis all live here. A browser can clear this if the device runs short, so a library that only exists on one device is a library that can be lost.',
    ...rest,
  ]
  const SOME = 'Using 1.5 MB of 12 MB (12.5%)'

  const SAYS: Record<keyof typeof STORAGE, string[]> = {
    'nothing read yet': storage(
      'Checking…',
      'This browser will not say whether your library is protected.',
      KEEP,
      KEEP_NOTE,
    ),
    'the browser does not say how much': storage(
      'This browser will not say how much storage it has given us.',
      SAFE,
    ),
    'some of it used': storage(SOME, SAFE),
    'more than a gigabyte': storage('Using 300 MB of 2.50 GB (11.7%)', SAFE),
    'none of it used': storage('Using 0.0 MB of 12 MB', SAFE),
    'a browser that gives nothing': storage('Using 0.0 MB of 0.0 MB', SAFE),
    'not protected': storage(SOME, NOT_SAFE, KEEP, KEEP_NOTE),
    'the browser does not say whether': storage(
      SOME,
      'This browser will not say whether your library is protected.',
      KEEP,
      KEEP_NOTE,
    ),
    'not installed': storage(
      SOME,
      NOT_SAFE,
      KEEP,
      KEEP_NOTE,
      'Installing the app makes browsers far more willing to keep your library, and it opens without browser chrome, so there is more room for the words.',
    ),
    'not installed, on an iPhone': storage(
      SOME,
      SAFE,
      'On an iPhone or iPad, adding Mercury Pitch to the Home Screen is what lets Safari keep your library. It also opens without the browser chrome, so there is more room for the words. Until there is a native app, this is the way to do it.',
    ),
  }

  it.each(Object.entries(STORAGE))('%s', async (name, state) => {
    const page = await openSync(state)
    expect(saidIn(block(page, 'storage'))).toEqual(
      SAYS[name as keyof typeof SAYS],
    )
  })

  it('asks the browser to keep the library, and says that it did not', async () => {
    const asking = await openSync({ persisted: false, keeps: pending })
    await askToKeep(asking)
    expect(saidIn(block(asking, 'storage')).at(-2)).toBe('Asking…')

    const refused = await openSync({ persisted: false })
    await askToKeep(refused)
    expect(saidIn(block(refused, 'storage')).slice(-2)).toEqual([
      KEEP,
      'The browser said no for now. Most grant this once the app has been used a few times, or once it is installed to the home screen, so it is worth asking again later.',
    ])
  })
})

// ------------------------------------------------------------
// Your library
// ------------------------------------------------------------

describe('the library', () => {
  const library = (count: string): string[] => [
    'Your library',
    'name: Check again',
    'tip: Check again',
    count,
    'Signing in shares the list of your songs between devices: titles and sizes, never the audio. To move the audio itself, back it up to your Google Drive below, or send it straight to another device from the Karaoke tab.',
  ]
  const SAYS: Record<keyof typeof LIBRARY, string[]> = {
    'nothing anywhere': library('0 songs on this device'),
    'one song here': library('1 song on this device'),
    'some in the account': library(
      '2 songs on this device · 5 in your account',
    ),
    'some not here yet': library(
      '2 songs on this device · 5 in your account · 3 not here yet',
    ),
  }

  it.each(Object.entries(LIBRARY))('%s', async (name, state) => {
    const page = await openSync(state)
    expect(saidIn(block(page, 'library'))).toEqual(
      SAYS[name as keyof typeof SAYS],
    )
  })

  it('says it is being read by a wheel alone', async () => {
    const page = await openSync({ read: pending })
    expect(saidIn(block(page, 'library'))).toEqual(
      library('0 songs on this device'),
    )
  })
})

// ------------------------------------------------------------
// Google Drive
// ------------------------------------------------------------

describe('Google Drive', () => {
  const NOT_CONNECTED =
    'Back your songs up to a folder in your own Google Drive, and get them back on any device you sign in on. The audio goes from this browser straight to Google. It never passes through our servers, and we only ever see the folder we created. You can pick any Google account here; it does not have to be the one you signed in with, and choosing one will not change who you are signed in as.'
  const without = (...rest: string[]): string[] => [
    'Google Drive',
    NOT_CONNECTED,
    'Connect Google Drive',
    ...rest,
  ]
  const NO_PLAYLISTS = [
    '0 playlists in Drive',
    'No Karaoke Party playlists (.mpplay) yet. Create one in the Karaoke tab and sync it here or from its card to load full sets on TV.',
  ]
  const connected = (who: string, ...rest: string[]): string[] => [
    'Google Drive',
    'name: Check Drive again',
    'tip: Check Drive again',
    who,
    ...rest,
  ]
  const after = (...rest: string[]): string[] => [
    ...NO_PLAYLISTS,
    'Songs are stored in a MercuryPitch folder in your Drive: one file each, at the portable quality, with the lyrics and analysis alongside.',
    ...rest,
  ]
  const KEEP_OPEN =
    'Keep the app open. Packing and moving songs pause while it is in the background.'
  const TWELVE =
    '12 songs in Drive · 2 here not backed up · 2 in Drive not here'

  const SAYS: Record<keyof typeof DRIVE, string[]> = {
    'nobody signed in': [
      'Google Drive',
      'Sign in to back your library up to your own Google Drive. The songs go to your Drive, not to us, but the connection belongs to an account, so there has to be one.',
    ],
    'not known yet': ['Google Drive', 'Checking your Google Drive…'],
    'not known, and why': [
      'Google Drive',
      'Checking your Google Drive…',
      'WHY NOT.',
    ],
    'not connected': without(),
    'on the way to Google': ['Google Drive', NOT_CONNECTED, 'Starting…'],
    'back from Google: declined': without(
      'Google Drive access was not granted.',
    ),
    'back from Google: no_refresh_token': without(
      'Google did not return lasting access. Try again, and choose the account rather than a saved session.',
    ),
    'back from Google: store_failed': without(
      'Drive access could not be saved. Please try again.',
    ),
    'back from Google: finish_failed': without(
      'Google Drive could not be connected.',
    ),
    'back from Google: signed_out': without(
      'Google Drive could not be connected.',
    ),
    'back from Google: offline': without(
      'Google Drive could not be connected.',
    ),
    'back from Google: a word nobody knows': without(
      'Google Drive could not be connected.',
    ),
    'the check on the way in fails': without(
      'Could not check your Google Drive.',
    ),
    connected: connected('Connected', 'Disconnect', ...after()),
    'connected, with an address': connected(
      'Connected as singer@example.test',
      'Disconnect',
      ...after(),
    ),
    'being checked': connected(
      'Connected',
      'name: Checking your Drive',
      'Disconnect',
      ...after(),
    ),
    'nothing in it': connected(
      'Connected',
      '0 songs in Drive · everything matches',
      'Disconnect',
      ...after(),
    ),
    'one song, here too': connected(
      'Connected',
      '1 song in Drive · everything matches',
      'Disconnect',
      ...after(),
    ),
    'one song more on each side': connected(
      'Connected',
      '2 songs in Drive · 1 here not backed up · 1 in Drive not here',
      'name: Songs in Drive to restore',
      'In Drive, not here',
      '1 of 1 chosen',
      'First Song',
      'Back up 1 song',
      'Restore 1 song',
      'Disconnect',
      ...after(),
    ),
    'songs on both sides': connected(
      'Connected',
      TWELVE,
      'name: Songs in Drive to restore',
      'In Drive, not here',
      '2 of 2 chosen',
      'First Song',
      '9.4 MB',
      'Second Song',
      '11 MB',
      'Back up 2 songs',
      'Restore 2 songs',
      'Open in Drive',
      'Disconnect',
      ...after(),
    ),
    'a song without a name': connected(
      'Connected',
      '1 song in Drive · 1 in Drive not here',
      'name: Songs in Drive to restore',
      'In Drive, not here',
      '1 of 1 chosen',
      'Untitled song',
      'Restore 1 song',
      'Disconnect',
      ...after(),
    ),
    'a backup that starts': connected(
      'Connected',
      TWELVE,
      'Backing up',
      '0 / 3',
      KEEP_OPEN,
      'Stop',
      ...after(),
    ),
    'a song on its way': connected(
      'Connected',
      TWELVE,
      'Backing up “Third Song”',
      '1 / 3 · 4.3 MB of 11 MB',
      KEEP_OPEN,
      'Stop',
      ...after(),
    ),
    'a song on its way back': connected(
      'Connected',
      TWELVE,
      'Restoring “First Song”',
      '0 / 2',
      '1 song could not be moved; the rest are still going.',
      KEEP_OPEN,
      'Stop',
      ...after(),
    ),
    'a song without a name on its way back': connected(
      'Connected',
      TWELVE,
      'Restoring “Untitled song”',
      '0 / 2',
      KEEP_OPEN,
      'Stop',
      ...after(),
    ),
    'a job that stops': connected(
      'Connected',
      TWELVE,
      'Restoring',
      '0 / 3',
      '2 songs could not be moved; the rest are still going.',
      KEEP_OPEN,
      'Stopping…',
      ...after(),
    ),
    'one song did not make it': connected(
      'Connected',
      'One song did not make it:',
      'First Song: WHY NOT.',
      'Disconnect',
      ...after(),
    ),
    'some songs did not make it': connected(
      'Connected',
      'These songs did not make it:',
      'First Song: WHY NOT.',
      'Untitled song: WHY NOT EITHER.',
      'Disconnect',
      ...after('WHAT WENT WRONG.'),
    ),
  }

  it.each(Object.entries(DRIVE))('%s', async (name, state) => {
    const page = await openSync(state)
    expect(saidIn(block(page, 'drive'))).toEqual(
      SAYS[name as keyof typeof SAYS],
    )
  })

  it('counts the songs that are chosen', async () => {
    const page = await openSync({ scan: BOTH_SIDES })
    await leaveOneOut()
    const one = saidIn(block(page, 'drive'))
    expect(one).toContain('1 of 2 chosen')
    expect(one).toContain('Restore 1 song')

    for (const box of screen.getAllByRole('checkbox').slice(1)) {
      if ((box as HTMLInputElement).checked) fireEvent.click(box)
    }
    const none = saidIn(block(page, 'drive'))
    expect(none).toContain('0 of 2 chosen')
    expect(none).toContain('Restore 0 songs')
  })
})

// ------------------------------------------------------------
// What stands out in its lines
// ------------------------------------------------------------

describe('what stands out in its lines', () => {
  /** What a block sets off from the words around it, and how. */
  const setOff = (part: Element): string[] =>
    [...part.querySelectorAll('strong, em, a')].map(
      (piece) => `${piece.tagName.toLowerCase()}: ${piece.textContent}`,
    )

  it('has the figures in bold, a word in italics, and its links', async () => {
    const page = await openSync({
      ...LIBRARY['some not here yet'],
      ...DRIVE['songs on both sides'],
      ...PLAYLISTS['some of each'],
    })
    expect(setOff(block(page, 'storage'))).toEqual([
      'strong: 1.5 MB',
      'strong: 12 MB',
    ])
    expect(setOff(block(page, 'library'))).toEqual([
      'strong: 2',
      'strong: 5',
      'strong: 3',
      'em: list',
    ])
    expect(setOff(block(page, 'drive'))).toEqual([
      'strong: 12',
      'strong: 2',
      'strong: 2',
      'a: Open in Drive',
      'strong: 4',
      'strong: 2 of 3',
    ])
  })

  it('has the way to the Karaoke tab as a link', async () => {
    await openSync({})
    expect(setOff(playlistBlock())).toEqual(['strong: 0', 'a: Karaoke tab'])
  })
})

// ------------------------------------------------------------
// The karaoke playlists in Drive
// ------------------------------------------------------------

describe('the karaoke playlists', () => {
  const LIST = 'name: Karaoke playlists in Google Drive'
  const SAYS: Record<keyof typeof PLAYLISTS, string[]> = {
    'none anywhere': [
      '0 playlists in Drive',
      'No Karaoke Party playlists (.mpplay) yet. Create one in the Karaoke tab and sync it here or from its card to load full sets on TV.',
    ],
    'being read': [
      '0 playlists in Drive · Checking…',
      'No Karaoke Party playlists (.mpplay) yet. Create one in the Karaoke tab and sync it here or from its card to load full sets on TV.',
    ],
    'one here and not there': [
      '0 playlists in Drive · 0 of 1 from this device synced',
      LIST,
      'tip: First Night',
      'First Night',
      '1 song · Not synced',
      'Sync',
    ],
    'some of each': [
      '4 playlists in Drive · 2 of 3 from this device synced · Checking…',
      LIST,
      'tip: First Night',
      'First Night',
      '1 song · Synced',
      'Re-sync',
      'tip: Second Night',
      'Second Night',
      '12 songs · Updated locally',
      'Update',
      'tip: Third Night',
      'Third Night',
      '0 songs · Not synced',
      'Sync',
      'tip: Fourth Night',
      'Fourth Night',
      '1 song · In Drive only',
      '.mpplay',
      'tip: Fifth Night',
      'Fifth Night',
      '20 songs · In Drive only',
      '.mpplay',
    ],
    'one there and not here': [
      '1 playlist in Drive',
      LIST,
      'tip: Fourth Night',
      'Fourth Night',
      '2 songs · In Drive only',
      '.mpplay',
    ],
    'one there without a name': [
      '1 playlist in Drive',
      LIST,
      'tip: Karaoke playlist',
      'Karaoke playlist',
      '2 songs · In Drive only',
      '.mpplay',
    ],
  }

  it.each(Object.entries(PLAYLISTS))('%s', async (name, state) => {
    await openSync(state)
    expect(saidIn(playlistBlock())).toEqual(SAYS[name as keyof typeof SAYS])
  })

  it('leads to the Karaoke tab', async () => {
    await openSync({})
    expect(screen.getByRole('link', { name: 'Karaoke tab' })).toHaveAttribute(
      'href',
      '#/karaoke?playlists=1',
    )
  })
})
