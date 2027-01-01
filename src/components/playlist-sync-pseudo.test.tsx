// ============================================================
// The window that takes a playlist to Drive, in the pseudo-language
// ============================================================
//
// Every face of it, in every state of playlist-sync.fixture.tsx, opened in
// English and turned with the window up: each line follows but the names a
// singer gave. What went wrong follows too: a failure is kept, and worded as
// it is drawn. The walk is held to every message of the window.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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
vi.mock('./playlist-sync.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:playlist-sync',
    'PLAYLIST_SYNC',
    original,
  ),
)

import { failureWords } from '@/lib/failure-words'
import { setAppLocale } from '@/lib/i18n/locale'
import { sayFailures } from '@/lib/no-answer-copy'
import { inPseudo, leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { Sheet } from './playlist-sync.fixture'
import { AFTER, BEFORE, DURING, FAILED_SYNCS, failSync, openSheet, press, sheet, } from './playlist-sync.fixture'
import { PLAYLIST_SYNC } from './playlist-sync.messages'

/** The names a singer gave, what stands for a reason, the ending of a file,
 *  and an address. */
const GIVEN = [
  'Friday Night',
  'Song One',
  'Song Two',
  'Song Three',
  'Song Four',
  'Mia',
  'WHY NOT.',
  '.mpplay',
  '/party',
]

/** Each face, and how somebody comes to it. */
const FACES: Record<string, () => Promise<Element>> = {}
for (const [name, state] of Object.entries<Partial<Sheet>>(BEFORE)) {
  FACES[`before: ${name}`] = () => openSheet(state)
}
for (const [name, state] of Object.entries<Partial<Sheet>>({
  ...DURING,
  ...AFTER,
})) {
  FACES[`from the press on: ${name}`] = async () =>
    press(await openSheet(state))
}
FACES['it failed, and then the connection is not known either'] = async () => {
  const root = await failSync(FAILED_SYNCS['Google says no'])
  sheet.state = 'unknown'
  return press(root)
}
FACES['the songs cannot be looked at'] = () =>
  openSheet({ look: () => Promise.reject(new Error('no')) })

let release: () => void
beforeEach(() => {
  release = sayFailures(failureWords)
})
afterEach(() => {
  cleanup()
  release()
  setAppLocale('en')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the window for a playlist, in the pseudo-language', () => {
  it.each(Object.entries(FACES))('turns: %s', async (_, open) => {
    expect(leftBehind(await open(), GIVEN)).toEqual(NOTHING)
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const open of Object.values(FACES)) await open()
    await failSync(FAILED_SYNCS['something else goes wrong'])
    setAppLocale('en-XA')
    expect(neverAsked('i18n:playlist-sync')).toEqual([])
  })
})

// ------------------------------------------------------------
// A failure that is drawn as the language changes
// ------------------------------------------------------------

describe('a sync that failed, in another language', () => {
  /** What Google or the browser wrote, which only English draws. */
  const ALERT = '[role="alert"]'

  it.each(Object.entries(FAILED_SYNCS))('turns: %s', async (_, goWrong) => {
    const root = await failSync(goWrong)
    setAppLocale('en-XA')
    const line = root.querySelector(ALERT)?.textContent ?? ''
    expect(line).toMatch(/^⟦.*⟧$/u)
  })

  it('says it with its own line where nobody knows why', async () => {
    const root = await failSync(FAILED_SYNCS['something else goes wrong'])
    expect(root.querySelector(ALERT)).toHaveTextContent('THE BROWSER SAYS WHY.')
    setAppLocale('en-XA')
    expect(root.querySelector(ALERT)).toHaveTextContent(
      inPseudo(() => PLAYLIST_SYNC.notSynced),
    )
  })
})
