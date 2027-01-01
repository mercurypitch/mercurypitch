// ============================================================
// Settings › Sync, in the pseudo-language
// ============================================================
//
// Every state of settings-sync.fixture.tsx, opened in English and turned with
// the page up: each line follows but the names a singer gave. The walk is held
// to every message of the page.

import { cleanup } from '@solidjs/testing-library'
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
vi.mock('./settings-sync.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:settings-sync',
    'SETTINGS_SYNC',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { saidIn } from '@/tests/helpers/said-in'
import type { SyncPage } from './settings-sync.fixture'
import { askToKeep, block, BOTH_SIDES, DRIVE, LIBRARY, openSync, pending, PLAYLISTS, STORAGE, } from './settings-sync.fixture'

/** The names a singer gave, what stands for a reason, an address, the signs
 *  for a size, and the ending of a file. */
const GIVEN = [
  'First Song',
  'Second Song',
  'Third Song',
  'First Night',
  'Second Night',
  'Third Night',
  'Fourth Night',
  'Fifth Night',
  'WHY NOT.',
  'WHY NOT EITHER.',
  'WHAT WENT WRONG.',
  'singer@example.test',
  'MB',
  'GB',
  '.mpplay',
]

const STATES: Record<string, Partial<SyncPage>> = {
  ...STORAGE,
  ...LIBRARY,
  ...DRIVE,
  ...PLAYLISTS,
}

/** The page after somebody asked the browser to keep the library. */
const ASKED: Record<string, Partial<SyncPage>> = {
  'the browser is asked': { persisted: false, keeps: pending },
  'the browser was asked, and said no': { persisted: false },
}

const askedToKeep = async (state: Partial<SyncPage>): Promise<Element> => {
  const page = await openSync(state)
  await askToKeep(page)
  return page
}

afterEach(() => {
  cleanup()
  setAppLocale('en')
})

describe('the Sync page, in the pseudo-language', () => {
  it.each(Object.entries(STATES))('turns: %s', async (_, state) => {
    expect(leftBehind(await openSync(state), GIVEN)).toEqual(NOTHING)
  })

  it.each(Object.entries(ASKED))('turns: %s', async (_, state) => {
    expect(leftBehind(await askedToKeep(state), GIVEN)).toEqual(NOTHING)
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const state of Object.values(STATES)) await openSync(state)
    for (const state of Object.values(ASKED)) await askedToKeep(state)
    expect(neverAsked('i18n:settings-sync')).toEqual([])
  })
})

describe('its figures, in another language', () => {
  it('writes a size and a share the way the language does', async () => {
    const page = await openSync({
      scan: BOTH_SIDES,
      storage: { usage: 1.5 * 1024 ** 2, quota: 2.5 * 1024 ** 3 },
    })
    const sizes = (): string[] =>
      [
        block(page, 'storage').querySelector('p')?.textContent ?? '',
        ...saidIn(block(page, 'drive')),
      ].filter((line) => /\d\s?(?:MB|GB|Mo|Go)/u.test(line))

    setAppLocale('de')
    expect(sizes()).toEqual([
      'Using 1,5\u00a0MB of 2,50\u00a0GB (0,1\u00a0%)',
      '9,4\u00a0MB',
      '11\u00a0MB',
    ])
    setAppLocale('fr')
    expect(sizes()).toEqual([
      'Using 1,5\u00a0Mo of 2,50\u00a0Go (0,1\u00a0%)',
      '9,4\u00a0Mo',
      '11\u00a0Mo',
    ])
  })
})
