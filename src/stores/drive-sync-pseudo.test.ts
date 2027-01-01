// ============================================================
// What the backup to Google Drive says, in the pseudo-language
// ============================================================
//
// The same ways to fail as in drive-sync-english.test.ts. Each fails in
// English and is read again once the app has turned to the pseudo-language, so
// what the store keeps is what went wrong and never its sentence. A notice is
// said in the language of the moment. And what goes to Drive is the same in
// every language: another device reads it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock(
  '@/db/services/auth-service',
  async () => (await import('./drive-sync.fixture')).authService,
)
vi.mock(
  '@/db/services/drive-connect-service',
  async () => (await import('./drive-sync.fixture')).connectService,
)
vi.mock(
  '@/db/services/uvr-service',
  async () => (await import('./drive-sync.fixture')).uvrService,
)
vi.mock(
  '@/stores/uvr-store',
  async () => (await import('./drive-sync.fixture')).uvrStore,
)
vi.mock('@/db/services/portable-bundle-service', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import('./drive-sync.fixture')).packing,
}))
vi.mock('./drive-jobs.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:drive-jobs',
    'DRIVE_JOBS',
    original,
  ),
)

import { failureWords } from '@/lib/failure-words'
import { setAppLocale } from '@/lib/i18n/locale'
import { sayFailures } from '@/lib/no-answer-copy'
import { resetNotifications } from '@/stores/notifications-store'
import { drive } from '@/tests/helpers/google-drive'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { driveJobNotice } from './drive-job-words'
import { FAILED_BACKUPS, FAILED_CHECKS, FAILED_RESTORES, GOOGLE_SAYS, inDrive, songHere, startAgain, world, } from './drive-sync.fixture'
import { backUpToDrive, connectDrive, disconnectDriveSync, driveError, driveJobFailures, refreshDriveStatus, restoreFromDrive, scanDrive, } from './drive-sync-store'

/** What Google wrote, as it came, and the parts of a song by their names in
 *  its file. */
const GIVEN = [
  GOOGLE_SAYS.slice(0, 300),
  'Rate Limit Exceeded',
  'Bad Gateway',
  'stem:vocal',
  'stem:instrumental',
  'MB',
]

let release: () => void

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  localStorage.clear()
  release = sayFailures(failureWords)
  startAgain()
})

afterEach(() => {
  release()
  resetNotifications()
  setAppLocale('en')
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** A job to its end, with the waits before it tries a song again. */
async function toTheEnd(job: Promise<void>): Promise<void> {
  let isOver = false
  void job.finally(() => {
    isOver = true
  })
  while (!isOver) await vi.advanceTimersByTimeAsync(500)
}

/** What `read` says now, and after the turn whether it still holds a word
 *  that is plain English. */
function turnedFrom(read: () => string | null | undefined): string[] {
  const before = read() ?? ''
  expect(before).not.toBe('')
  setAppLocale('en-XA')
  return [read() ?? 'nothing'].filter((line) => holdsPlain(line, GIVEN))
}

describe('what went wrong, once the language has changed', () => {
  it.each(Object.entries(FAILED_CHECKS))('a check: %s', async (_, goWrong) => {
    goWrong()
    await scanDrive({ userAction: true })
    expect(turnedFrom(driveError)).toEqual([])
  })

  const CONNECTION = {
    'nobody can say whether there is one': () => {
      world.status = () => Promise.resolve({ known: false })
      return refreshDriveStatus()
    },
    'it does not start, for our server is not there': () => {
      world.connect = () => Promise.resolve({ ok: false, error: 'offline' })
      return connectDrive()
    },
    'it does not start': () => {
      world.connect = () => Promise.resolve({ ok: false, error: 'no' })
      return connectDrive()
    },
    'it does not end': () => {
      world.disconnect = () => Promise.resolve(false)
      return disconnectDriveSync()
    },
  }

  it.each(Object.entries(CONNECTION))(
    'the connection: %s',
    async (_, goWrong) => {
      await goWrong()
      expect(turnedFrom(driveError)).toEqual([])
    },
  )

  const reason = (): string | undefined => driveJobFailures()[0]?.reason

  it.each(Object.entries(FAILED_BACKUPS))(
    'a song on its way to Drive: %s',
    async (_, goWrong) => {
      await goWrong()
      world.songs = [songHere('One')]
      await scanDrive()
      await toTheEnd(backUpToDrive())
      expect(turnedFrom(reason)).toEqual([])
    },
  )

  it.each(Object.entries(FAILED_RESTORES))(
    'a song on its way back: %s',
    async (_, goWrong) => {
      inDrive('One')
      await scanDrive()
      goWrong()
      await toTheEnd(restoreFromDrive())
      expect(turnedFrom(reason)).toEqual([])
    },
  )
})

describe('the notice at the end, in another language', () => {
  const ends = (['backup', 'restore'] as const).flatMap((kind) =>
    [
      [2, 0],
      [2, 1],
      [0, 1],
    ].flatMap(([done, failed]) =>
      [false, true].map((stopped) => ({ kind, done, failed, stopped })),
    ),
  )

  it('has no plain English, however it ends', () => {
    forgetAsked()
    setAppLocale('en-XA')
    const said = ends.map(driveJobNotice)
    expect(said.filter((line) => holdsPlain(line))).toEqual([])
    expect(neverAsked('i18n:drive-jobs')).toEqual([])
  })
})

describe('what a backup writes into Drive, in another language', () => {
  it('is what it writes in English', async () => {
    const sent: unknown[] = []
    for (const language of ['en', 'en-XA'] as const) {
      startAgain()
      setAppLocale(language)
      world.songs = [songHere('one', 'A Song.mp3'), songHere('two', '')]
      await scanDrive()
      await toTheEnd(backUpToDrive())
      sent.push(drive.sent.map(({ head }) => head))
    }
    expect(sent[1]).toEqual(sent[0])
    expect(sent[1]).toMatchObject([
      { name: 'A Song.mpsong' },
      { name: 'Untitled song.mpsong' },
    ])
  })

  it('goes into a folder of the same name', async () => {
    const made: unknown[] = []
    for (const language of ['en', 'en-XA'] as const) {
      startAgain()
      setAppLocale(language)
      drive.answers.set('findFolder', () => Response.json({ files: [] }))
      drive.answers.set('makeFolder', ({ init }) => {
        made.push(JSON.parse(String(init.body)))
        return Response.json({ id: 'folder-1' })
      })
      await scanDrive()
    }
    const folder = {
      name: 'MercuryPitch',
      mimeType: 'application/vnd.google-apps.folder',
    }
    expect(made).toEqual([folder, folder])
  })
})
