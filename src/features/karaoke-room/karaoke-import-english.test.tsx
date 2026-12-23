// ============================================================
// Import a song in English, pinned before its words move into messages
// ============================================================
//
// The button and the line under it, and every sheet it opens, whole and line
// by line: the question asked before a song is sent, at one song and at
// several, with how long the send takes and why a song was left out of it;
// why nothing can be sent, by each check on the device and by the queue; and
// the note of a month whose songs are used. The checks, the queue and the
// session store are the app's own (song-import.fixture.ts). Four of the
// lines are the month's songs' (karaoke-songs.cloud.messages.ts): the sheets
// are held whole, so what the two modules say reads as one.
//
// Written before the words moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/db', () => ({ getDb: async () => Promise.resolve(disk) }))
vi.mock('@/lib/uvr-processing-pipeline', () => ({
  runUvrPipeline: async (
    ...given: Parameters<typeof pipeline.runUvrPipeline>
  ) => pipeline.runUvrPipeline(...given),
  resumeServerSession: async () => pipeline.resumeServerSession(),
}))
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: async (file: File) =>
    Promise.resolve(lengths.has(file.name) ? lengths.get(file.name) : 200),
}))
vi.mock('@/lib/file-hash', () => ({
  computeFileHash: async (file: File) => Promise.resolve(`of ${file.name}`),
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('@/db/services/auth-service', () => ({
  accountHeld: () => false,
  hasUpgradedAccount: () => false,
  hasValidToken: () => true,
  requireAuth: async () => Promise.resolve(true),
}))

import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { IMPORT_QUEUE_CAP } from './karaoke-import-queue'
import type { KaraokeSongs } from './karaoke-songs'
import { resetKaraokeSongsForTests } from './karaoke-songs'
import { KaraokeImport } from './KaraokeImport'
import { disk, fillDevice, keep, kept, lengths, MB, pick, pipeline, song, } from './song-import.fixture'

const DEVICES = [
  ['phone', () => () => undefined],
  ['iPad', actAsIpad],
  ['tablet', actAsAndroidTablet],
] as const

const subscriber: KaraokeSongs = {
  left: 18,
  subscribed: true,
  renewsAt: null,
  perPeriod: 20,
}

const putBack: (() => void)[] = []

beforeEach(async () => {
  await disk.destroy()
  localStorage.clear()
  lengths.clear()
  keep([])
  resetKaraokeSongsForTests(subscriber)
})

afterEach(() => {
  cleanup()
  for (const undo of putBack.splice(0)) undo()
})

const row = (): string[] => saidIn(screen.getByTestId('karaoke-import'))

/** What the sheet of this name says, from the top, once it is open. */
const sheet = async (name: string): Promise<string[]> =>
  saidIn(await screen.findByRole('dialog', { name }))

/** A sheet's lines: its name, its title and the way out, then the rest. */
const headed = (title: string, ...lines: string[]): string[] => [
  `name: ${title}`,
  title,
  'name: Close',
  ...lines,
]

const press = (name: string): void => {
  fireEvent.click(screen.getByRole('button', { name }))
}

describe('the button, and the line under it', () => {
  it('names the import, with the songs left beside it', () => {
    render(() => <KaraokeImport />)

    expect(row()).toEqual([
      'Import a song',
      '18 of 20 songs left',
      'Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes.',
    ])
    expect(screen.getByRole('button')).toHaveAccessibleName(
      'Import a song 18 of 20 songs left',
    )
  })

  it('stands alone where no songs are left', () => {
    resetKaraokeSongsForTests({ ...subscriber, left: 0, subscribed: false })
    render(() => <KaraokeImport />)

    expect(row()[0]).toBe('Import a song')
    expect(screen.getByRole('button')).toHaveAccessibleName('Import a song')
  })
})

describe('the question before a song is sent', () => {
  it.each(DEVICES)('reads for one song, on a %s', async (device, act) => {
    putBack.push(act())
    render(() => <KaraokeImport />)
    pick(song('Harbour Lights.mp3'))

    expect(await sheet('Separate this song?')).toEqual(
      headed(
        'Separate this song?',
        'Harbour Lights',
        'Uses 1 of your 20 songs this month. 17 left after this.',
        'Sends: this song to our server, which splits it into voice and music.',
        `Open Mercury Pitch within about a day to save it to this ${device}.`,
        'Keep Mercury Pitch open while it is sent, about half a minute. The separating carries on if you leave.',
        'Separate',
        'Cancel',
      ),
    )
  })

  it.each(DEVICES)('reads for several, on a %s', async (device, act) => {
    putBack.push(act())
    render(() => <KaraokeImport />)
    pick(song('Harbour Lights.mp3'), song('Salt and Honey.flac'))

    expect(await sheet('Separate 2 songs?')).toEqual(
      headed(
        'Separate 2 songs?',
        'Harbour Lights',
        'Salt and Honey',
        'Uses 2 of your 20 songs this month. 16 left after this.',
        'Sends: these songs to our server, which splits them into voice and music.',
        `Open Mercury Pitch within about a day to save them to this ${device}.`,
        'Keep Mercury Pitch open while they are sent, about half a minute. The separating carries on if you leave.',
        'Separate',
        'Cancel',
      ),
    )
  })

  // A megabyte a second, on the slow side. One song is 50 MB at the most, so
  // only several take longer than "about a minute".
  it.each([
    ['one of 40 MB', [40 * MB], 'it is sent, about half a minute'],
    ['one just over', [40 * MB + 1], 'it is sent, about a minute'],
    ['one of 50 MB', [50 * MB], 'it is sent, about a minute'],
    ['two of 20 MB', [20 * MB, 20 * MB], 'they are sent, about half a minute'],
    ['two just over', [20 * MB, 20 * MB + 1], 'they are sent, about a minute'],
    ['two of 45 MB', [45 * MB, 45 * MB], 'they are sent, about a minute'],
    ['two past it', [45 * MB, 45 * MB + 1], 'they are sent, about 2 minutes'],
    ['two of 50 MB', [50 * MB, 50 * MB], 'they are sent, about 2 minutes'],
    ['three', [50 * MB, 50 * MB, 50 * MB], 'they are sent, about 3 minutes'],
    [
      'the whole queue',
      Array.from({ length: IMPORT_QUEUE_CAP }, () => 50 * MB),
      'they are sent, about 13 minutes',
    ],
  ] as const)('says how long %s takes', async (_, sizes, said) => {
    render(() => <KaraokeImport />)
    pick(...sizes.map((bytes, index) => song(`Song ${index + 1}.mp3`, bytes)))
    const name =
      sizes.length === 1
        ? 'Separate this song?'
        : `Separate ${sizes.length} songs?`

    expect(await sheet(name)).toContain(
      `Keep Mercury Pitch open while ${said}. The separating carries on if you leave.`,
    )
  })
})

/** A file for each check that can refuse one, and what the sheet says. */
const REFUSED: readonly (readonly [
  why: string,
  file: () => File,
  title: string,
  body: string,
])[] = [
  [
    'an empty file',
    () => song('Harbour Lights.mp3', 0),
    'This file is empty',
    'Choose Harbour Lights again from Files. Nothing was used.',
  ],
  [
    'an empty file without a name',
    () => song('.mp3', 0),
    'This file is empty',
    'Choose Untitled song again from Files. Nothing was used.',
  ],
  [
    'a file that is no song',
    () => song('Setlist.pdf', MB, 'application/pdf'),
    'This file cannot be separated',
    'Songs can be MP3, M4A, WAV or FLAC. Setlist is not one of them. Nothing was used.',
  ],
  [
    'a song of 61 MB',
    () => song('Midnight Tram (live).wav', 61 * MB, 'audio/wav'),
    'This song is too big',
    'Songs up to 50 MB can be separated. Midnight Tram (live) is 61 MB. Nothing was used.',
  ],
  [
    'a song just over 50 MB',
    () => song('Midnight Tram (live).wav', 50 * MB + 1, 'audio/wav'),
    'This song is too big',
    'Songs up to 50 MB can be separated. Midnight Tram (live) is 51 MB. Nothing was used.',
  ],
  [
    'a song of 14 minutes',
    () => {
      lengths.set('Midnight Tram (live).wav', 845)
      return song('Midnight Tram (live).wav')
    },
    'This song is too long',
    'Songs up to 12 minutes can be separated. Midnight Tram (live) is 14:05. Nothing was used.',
  ],
  [
    'a song just over 12 minutes',
    () => {
      lengths.set('Long Road North.m4a', 720.5)
      return song('Long Road North.m4a')
    },
    'This song is too long',
    'Songs up to 12 minutes can be separated. Long Road North is 12:01. Nothing was used.',
  ],
  [
    'a song longer than an hour',
    () => {
      lengths.set('Long Road North.m4a', 3725)
      return song('Long Road North.m4a')
    },
    'This song is too long',
    'Songs up to 12 minutes can be separated. Long Road North is 62:05. Nothing was used.',
  ],
]

describe('a song that cannot be sent', () => {
  it.each(REFUSED)('says why: %s', async (_, file, title, body) => {
    render(() => <KaraokeImport />)
    pick(file())

    expect(await sheet(title)).toEqual(headed(title, body, 'OK'))
  })

  it.each(DEVICES)('says there is no room on a %s', async (device, act) => {
    putBack.push(act(), fillDevice())
    render(() => <KaraokeImport />)
    pick(song('Harbour Lights.mp3', 7.5 * MB))
    const title = `Not enough space on this ${device}`

    expect(await sheet(title)).toEqual(
      headed(
        title,
        'Free up about 28 MB and try again. Nothing was used.',
        'OK',
      ),
    )
  })

  it('says it is here already, or on its way', async () => {
    keep(
      [
        kept('Harbour Lights', { status: 'completed' }),
        kept('Salt and Honey', { status: 'error' }),
      ],
      [kept('Salt and Honey', {})],
    )
    render(() => <KaraokeImport />)

    pick(song('Harbour Lights.mp3'))
    const here = 'Harbour Lights is already in your songs'
    expect(await sheet(here)).toEqual(headed(here, 'Nothing was used.', 'OK'))

    pick(song('Salt and Honey.mp3'))
    const coming = 'Salt and Honey is already on its way'
    expect(await sheet(coming)).toEqual(
      headed(
        coming,
        'It is in your songs as soon as it is ready. Nothing was used.',
        'OK',
      ),
    )
  })

  it('says what left each song out of the rest', async () => {
    keep([kept('Paper Moon Waltz', { status: 'completed' })], [])
    resetKaraokeSongsForTests({ ...subscriber, left: 1 })
    render(() => <KaraokeImport />)

    pick(
      ...REFUSED.map(([, file]) => file()),
      song('Paper Moon Waltz.mp3'),
      song('Old Harbour.mp3'),
      song('Lanterns on the Water.mp3'),
    )

    expect(await sheet('Separate this song?')).toEqual(
      headed(
        'Separate this song?',
        'Old Harbour',
        'Uses 1 of your 20 songs this month. 0 left after this.',
        'Sends: this song to our server, which splits it into voice and music.',
        'Open Mercury Pitch within about a day to save it to this phone.',
        'Keep Mercury Pitch open while it is sent, about half a minute. The separating carries on if you leave.',
        'Left out: Harbour Lights. This file is empty.',
        'Left out: Untitled song. This file is empty.',
        'Left out: Setlist. This file cannot be separated.',
        'Left out: Midnight Tram (live). This song is too big.',
        'Left out: Midnight Tram (live). This song is too big.',
        'Left out: Midnight Tram (live). This song is too long.',
        'Left out: Long Road North. This song is too long.',
        'Left out: Long Road North. This song is too long.',
        'Left out: Paper Moon Waltz. Paper Moon Waltz is already in your songs.',
        'Left out: Lanterns on the Water. No songs left for it.',
        'Separate',
        'Cancel',
      ),
    )
  })
})

describe('a song the queue does not take', () => {
  it.each(DEVICES)(
    'finds no room for its copy, on a %s',
    async (device, act) => {
      putBack.push(act())
      const full = new DOMException('no room', 'QuotaExceededError')
      const write = vi
        .spyOn(disk.getRepository('uvrStemBlobs'), 'create')
        .mockRejectedValue(full)
      const log = vi.spyOn(console, 'error').mockReturnValue(undefined)
      putBack.push(
        () => write.mockRestore(),
        () => log.mockRestore(),
      )
      render(() => <KaraokeImport />)
      pick(song('Harbour Lights.mp3'))
      await sheet('Separate this song?')
      press('Separate')
      const title = `Not enough space on this ${device}`

      expect(await sheet(title)).toEqual(
        headed(
          title,
          'Free up some space and try again. Nothing was used.',
          'OK',
        ),
      )
    },
  )

  it('finds the queue full', async () => {
    keep(
      Array.from({ length: IMPORT_QUEUE_CAP }, (_, index) =>
        kept(`Song ${index + 1}`, {}),
      ),
    )
    render(() => <KaraokeImport />)
    pick(song('Harbour Lights.mp3'))
    await sheet('Separate this song?')
    press('Separate')

    expect(await sheet('The queue is full')).toEqual(
      headed(
        'The queue is full',
        'Up to 15 songs can wait at once. Import this one when some are ready. Nothing was used.',
        'OK',
      ),
    )
  })
})

describe("a month's songs all used", () => {
  it.each(DEVICES)('says so to a subscriber, on a %s', async (device, act) => {
    putBack.push(act())
    resetKaraokeSongsForTests({
      ...subscriber,
      left: 0,
      renewsAt: new Date(2026, 9, 27, 12).toISOString(),
    })
    render(() => <KaraokeImport />)
    press('Import a song')
    const title = 'No songs left this month'

    expect(await sheet(title)).toEqual(
      headed(
        title,
        "You've used all your songs this month. 20 more on 27 October.",
        `The songs you imported stay on this ${device} and still play.`,
        'OK',
      ),
    )
    press('OK')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})
