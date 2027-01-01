// ============================================================
// What a sync with Google Drive says when it is done, and when it fails
// ============================================================
//
// The sentences the Drive store keeps for the Sync page, and its notices,
// word for word: every way a check, a backup and a restore can fail
// (drive-sync.fixture.ts), with the client that talks to Google as it is.
//
// Written before this English moved into messages, and left as it was by the
// move.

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

import { notifications, resetNotifications } from '@/stores/notifications-store'
import { drive } from '@/tests/helpers/google-drive'
import { FAILED_BACKUPS, FAILED_CHECKS, FAILED_RESTORES, GOOGLE_SAYS, inDrive, songHere, startAgain, world, } from './drive-sync.fixture'
import { backUpToDrive, connectDrive, disconnectDriveSync, driveError, driveJobFailures, driveState, refreshDriveStatus, restoreFromDrive, scanDrive, stopDriveJob, } from './drive-sync-store'

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  localStorage.clear()
  startAgain()
})

afterEach(() => {
  resetNotifications()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** A job to its end, with the waits before it tries a song again, and no
 *  longer: a notice goes by itself. */
async function toTheEnd(job: Promise<void>): Promise<void> {
  let isOver = false
  void job.finally(() => {
    isOver = true
  })
  while (!isOver) await vi.advanceTimersByTimeAsync(500)
}

async function backUp(...songs: readonly string[]): Promise<void> {
  world.songs = songs.map((song) => songHere(song))
  await scanDrive()
  await toTheEnd(backUpToDrive())
}

async function restore(...songs: readonly string[]): Promise<void> {
  inDrive(...songs)
  await scanDrive()
  await toTheEnd(restoreFromDrive())
}

const whyNot = (): string[] =>
  driveJobFailures().map(({ title, reason }) => `${title}: ${reason}`)

const notices = (): string[] =>
  notifications().map(({ type, message }) => `${type}: ${message}`)

const NO_ANSWER =
  "Couldn't reach Mercury Pitch's servers. Check your connection and try again."
const EXPIRED = 'Google Drive access has expired. Reconnect to continue.'
const NOT_NOW =
  'Could not reach Google Drive just now. Your connection is still set up. Try again.'

describe('a check that fails', () => {
  const SAYS: Record<keyof typeof FAILED_CHECKS, string> = {
    'Google says no': 'Drive answered 503',
    'Google says no, and why': 'Drive answered 403: Rate Limit Exceeded',
    'Google says no, at length': `Drive answered 403: ${GOOGLE_SAYS.slice(0, 300)}`,
    'Google makes a folder and does not name it':
      'Drive did not return a folder id.',
    'there is no network': 'Failed to fetch',
    'the key is refused twice': NOT_NOW,
    'there is no key this time': NOT_NOW,
    'the connection is gone': EXPIRED,
    'our server does not answer': NO_ANSWER,
    'something else goes wrong': 'THE BROWSER SAYS WHY.',
    'something goes wrong without a word': 'Error',
  }

  it.each(Object.entries(FAILED_CHECKS))('%s', async (way, goWrong) => {
    goWrong()

    await scanDrive({ userAction: true })

    expect(driveError()).toBe(SAYS[way as keyof typeof SAYS])
  })

  it('leaves the Drive connected, unless the connection is gone', async () => {
    await refreshDriveStatus()
    FAILED_CHECKS['there is no key this time']()
    await scanDrive()
    expect(driveState()).toBe('connected')

    FAILED_CHECKS['the connection is gone']()
    await scanDrive()
    expect(driveState()).toBe('disconnected')
  })
})

describe('the connection', () => {
  it('is not known', async () => {
    world.status = () => Promise.resolve({ known: false })

    await refreshDriveStatus()

    expect(driveError()).toBe(
      'Could not check your Google Drive connection. Check your connection, or sign in again.',
    )
  })

  it.each([
    ['offline', 'Could not reach the server to start connecting Drive.'],
    [
      'start_failed',
      'Could not start connecting Google Drive. Please try again.',
    ],
    [
      'signed_out',
      'Could not start connecting Google Drive. Please try again.',
    ],
  ])('does not start: %s', async (error, says) => {
    world.connect = () => Promise.resolve({ ok: false, error })

    await connectDrive()

    expect(driveError()).toBe(says)
  })

  it.each([
    ['our server says no', () => Promise.resolve(false)],
    ['nobody is there', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('does not end: %s', async (_way, answer) => {
    world.disconnect = answer

    await disconnectDriveSync()

    expect(driveError()).toBe(
      'Google Drive could not be disconnected just now. It is still connected. Please try again.',
    )
  })

  it.each([
    ['gone', EXPIRED],
    ['failed', NOT_NOW],
  ])('has no key for a press: %s', async (reason, says) => {
    world.songs = [songHere('One')]
    await scanDrive()
    vi.setSystemTime(Date.now() + 3_600_000)
    world.key = () =>
      Promise.resolve({
        ok: false,
        reason: reason === 'gone' ? 'disconnected' : 'failed',
      })

    await backUpToDrive({ userAction: true })

    expect(driveError()).toBe(says)
  })
})

describe('a song that did not make it', () => {
  const TO_DRIVE: Record<keyof typeof FAILED_BACKUPS, string> = {
    'a stem cannot be read': 'A stem could not be read on this device.',
    'the browser cannot pack':
      'This browser cannot re-encode audio for backup.',
    'packing ends with nothing': 'Encoding produced no output.',
    'a part of the song is missing':
      'The bundle is missing its stem:vocal part.',
    'there is no network':
      'The connection dropped. It will be offered again on the next scan.',
    'Google opens no upload': 'Drive would not open an upload session.',
    'Google does not say where to send it':
      'Drive did not return an upload session.',
    'Google keeps none of it':
      'Drive stopped accepting this song. The upload made no progress.',
    'Google refuses a piece': 'Drive refused an upload slice (500).',
    'Google does not name the file': 'Drive did not return the uploaded file.',
    'the file is too short':
      'The upload did not arrive intact. Drive stored a different number of bytes than was sent.',
    'Google does not say how long the file is':
      'Drive answered 502: Bad Gateway',
  }

  it.each(Object.entries(FAILED_BACKUPS))(
    'on the way to Drive: %s',
    async (way, goWrong) => {
      await goWrong()

      await backUp('One')

      expect(whyNot()).toEqual([
        `One: ${TO_DRIVE[way as keyof typeof TO_DRIVE]}`,
      ])
      expect(notices()).toEqual([
        'warning: No songs could be backed up to Drive.',
      ])
    },
  )

  const BACK: Record<keyof typeof FAILED_RESTORES, string> = {
    'there is no network':
      'The connection dropped. It will be offered again on the next scan.',
    'Google refuses the file': 'Drive refused the download (404).',
    'the file is no song': 'That file is not a song this version can read.',
    'the file lacks a part': 'The file has no stem:instrumental part.',
    'a part came broken': 'The stem:vocal part did not arrive intact.',
    'the device is full':
      'There is no room on this device for the vocal part. This device allows 16.0 MB for the app and 15.5 MB is already used. Free some space, or remove a song you no longer need, and try again.',
    'something else goes wrong': 'THE BROWSER SAYS WHY.',
  }

  it.each(Object.entries(FAILED_RESTORES))(
    'on the way back: %s',
    async (way, goWrong) => {
      inDrive('One')
      await scanDrive()
      goWrong()

      await toTheEnd(restoreFromDrive())

      expect(whyNot()).toEqual([`One: ${BACK[way as keyof typeof BACK]}`])
      expect(notices()).toEqual([
        'warning: No songs could be restored from Drive.',
      ])
    },
  )

  it('has no name of its own', async () => {
    FAILED_BACKUPS['Google refuses a piece']()
    world.songs = [songHere('one', '')]
    await scanDrive()

    await toTheEnd(backUpToDrive())

    expect(whyNot()).toEqual([
      'Untitled song: Drive refused an upload slice (500).',
    ])
  })
})

describe('the notice at the end', () => {
  /** The first song goes, and every one after it fails. */
  const onlyTheFirst = (way: 'pack' | 'keep'): void => {
    let gone = 0
    const before = { ...world }
    const fails = (): Promise<never> => Promise.reject(new Error('no'))
    if (way === 'pack') {
      world.pack = (id) => (gone++ === 0 ? before.pack(id) : fails())
    } else {
      world.keep = (manifest, getPart) =>
        gone++ === 0 ? before.keep(manifest, getPart) : fails()
    }
  }

  /** Somebody presses Stop while song number `at` is on its way. */
  const stopAt = (at: number, way: 'pack' | 'keep'): void => {
    let begun = 0
    const before = { ...world }
    const look = (): void => {
      begun += 1
      if (begun === at) stopDriveJob()
    }
    if (way === 'pack') {
      world.pack = (id) => {
        look()
        return before.pack(id)
      }
    } else {
      world.keep = (manifest, getPart) => {
        look()
        return before.keep(manifest, getPart)
      }
    }
  }

  it('says how many songs went to Drive', async () => {
    await backUp('One')
    await backUp('One', 'Two')
    expect(notices()).toEqual([
      'success: 1 song backed up to Drive.',
      'success: 2 songs backed up to Drive.',
    ])
  })

  it('says how many did not', async () => {
    onlyTheFirst('pack')
    await backUp('One', 'Two', 'Three')
    expect(notices()).toEqual([
      'warning: 1 song backed up to Drive, 2 could not be.',
    ])
  })

  it('says that somebody stopped it', async () => {
    stopAt(1, 'pack')
    await backUp('One', 'Two')
    startAgain()
    stopAt(2, 'pack')
    await backUp('One', 'Two')
    expect(notices()).toEqual([
      'success: 0 songs backed up to Drive before you stopped.',
      'success: 1 song backed up to Drive before you stopped.',
    ])
  })

  it('says both', async () => {
    onlyTheFirst('pack')
    stopAt(3, 'pack')
    await backUp('One', 'Two', 'Three')
    expect(notices()).toEqual([
      'warning: 1 song backed up to Drive, 1 could not be before you stopped.',
    ])
  })

  it('says the same of songs that came back', async () => {
    await restore('One')
    startAgain()
    await restore('One', 'Two')
    startAgain()
    onlyTheFirst('keep')
    await restore('One', 'Two', 'Three')
    expect(notices()).toEqual([
      'success: 1 song restored from Drive.',
      'success: 2 songs restored from Drive.',
      'warning: 1 song restored from Drive, 2 could not be.',
    ])
  })

  it('says the same of a restore that somebody stopped', async () => {
    stopAt(1, 'keep')
    await restore('One', 'Two')
    startAgain()
    stopAt(2, 'keep')
    await restore('One', 'Two')
    startAgain()
    onlyTheFirst('keep')
    stopAt(3, 'keep')
    await restore('One', 'Two', 'Three')
    expect(notices()).toEqual([
      'success: 0 songs restored from Drive before you stopped.',
      'success: 1 song restored from Drive before you stopped.',
      'warning: 1 song restored from Drive, 1 could not be before you stopped.',
    ])
  })
})

// Another device reads what is written into Drive, so it is English in every
// language the app speaks.
describe('what a backup writes into Drive', () => {
  it('names the file after the song', async () => {
    world.songs = [songHere('one', 'A Song.mp3'), songHere('two', '')]
    await scanDrive()
    await toTheEnd(backUpToDrive())

    expect(drive.sent.map(({ head }) => head.name)).toEqual([
      'A Song.mpsong',
      'Untitled song.mpsong',
    ])
  })
})
