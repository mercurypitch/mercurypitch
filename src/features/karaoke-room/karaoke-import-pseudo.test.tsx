// ============================================================
// Importing a song, in the pseudo-language
// ============================================================
//
// Everything the library's head and its queue draw, opened in English and
// turned to the pseudo-language while it is up: the button, each sheet it can
// open, every row a song can have, the mark on a new one and the notice of
// one that is ready. No letter is left that the layer did not write but the
// songs' own titles. The walk is held to every message of the two modules
// (karaoke-import.cloud.messages.ts, karaoke-queue.cloud.messages.ts).
//
// Two things stay English whatever the app is in, and are held to that here:
// what is saved with a song that was not sent, which the queue tells apart by
// its words, and the line a singer sends to support.
//
// The device, the server and the songs are those of the English's own tests
// (song-import.fixture.ts).

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { For } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'

vi.mock('./karaoke-import.cloud.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { SONG_IMPORT } = await importOriginal<{ SONG_IMPORT: object }>()
  return { SONG_IMPORT: noteAsked('i18n:karaoke-import-cloud', SONG_IMPORT) }
})
vi.mock('./karaoke-queue.cloud.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { KARAOKE_QUEUE } = await importOriginal<{ KARAOKE_QUEUE: object }>()
  return { KARAOKE_QUEUE: noteAsked('i18n:karaoke-queue-cloud', KARAOKE_QUEUE) }
})
vi.mock('@/db', () => ({ getDb: async () => Promise.resolve(disk) }))
vi.mock('@/lib/uvr-processing-pipeline', () => ({
  runUvrPipeline: async (
    ...given: Parameters<typeof pipeline.runUvrPipeline>
  ) => pipeline.runUvrPipeline(...given),
  resumeServerSession: async () => pipeline.resumeServerSession(),
}))
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: async (file: File) =>
    Promise.resolve(lengths.get(file.name) ?? 200),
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

import { setAppLocale } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import { notifications, setNotifications } from '@/stores/notifications-store'
import type { UvrSession } from '@/stores/uvr-store'
import { completeUvrSession, getUvrSession, initSessionStore, } from '@/stores/uvr-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { IMPORT_MAX_BYTES, IMPORT_MAX_SECONDS, IMPORT_STEM_BYTES, } from './karaoke-import-checks'
import type { ImportRowState } from './karaoke-import-queue'
import { enqueueImports, IMPORT_QUEUE_CAP, importRowLine, importRows, KARAOKE_NEW_SONGS_KEY, resetImportQueueForTests, startKaraokeImportQueue, } from './karaoke-import-queue'
import { KARAOKE_QUEUE } from './karaoke-queue.cloud.messages'
import type { KaraokeSongs } from './karaoke-songs'
import { resetKaraokeSongsForTests } from './karaoke-songs'
import { LibraryImportHead, LibraryQueueRows, SongNewMark, } from './KaraokeLibraryImports'
import { disk, fillDevice, keep, kept, lengths, MB, pick, pipeline, sends, song, turnedAway, } from './song-import.fixture'

const DEVICES = [
  ['a phone', 'phone', () => () => undefined],
  ['an iPad', 'iPad', actAsIpad],
  ['an Android tablet', 'tablet', actAsAndroidTablet],
] as const

const subscriber: KaraokeSongs = {
  left: 18,
  subscribed: true,
  renewsAt: null,
  perPeriod: 20,
}

/** The songs here, by their files' names, as every language draws them. */
const TITLES = [
  'Harbour Lights',
  'Salt and Honey',
  'Setlist',
  'Long Road North',
  'Paper Moon',
]

const putBack: (() => void)[] = []

beforeAll(async () => {
  await initSessionStore()
})

beforeEach(async () => {
  await disk.destroy()
  localStorage.clear()
  lengths.clear()
  sends.length = 0
  keep([])
  resetKaraokeSongsForTests(subscriber)
  setNotifications([])
})

afterEach(() => {
  cleanup()
  for (const undo of putBack.splice(0).reverse()) undo()
})

/** Turns what is up, as many lines as before, and gives any left in English. */
function leftInEnglish(root: Element): string[] {
  const english = saidIn(root)
  expect(plainIn(root, TITLES)).not.toEqual([])

  setAppLocale('en-XA')

  expect(saidIn(root)).toHaveLength(english.length)
  return plainIn(root, TITLES)
}

/** The same of the sheet that opens under this name. */
const leftInSheet = async (name: string): Promise<string[]> =>
  leftInEnglish(await screen.findByRole('dialog', { name }))

const press = (name: string): void => {
  fireEvent.click(screen.getByRole('button', { name }))
}

describe('the button, turned while it is on screen', () => {
  it('leaves no plain letter', () => {
    const { container } = render(() => <LibraryImportHead />)

    expect(saidIn(container)[0]).toBe('Import a song')
    expect(leftInEnglish(container)).toEqual([])
  })
})

describe('the question before a song is sent, turned while it is open', () => {
  it.each([
    ['one song', [4 * MB], 'Separate this song?'],
    ['one that takes longer', [45 * MB], 'Separate this song?'],
    ['two', [4 * MB, 4 * MB], 'Separate 2 songs?'],
    ['two that take longer', [25 * MB, 25 * MB], 'Separate 2 songs?'],
    ['two that take minutes', [50 * MB, 50 * MB], 'Separate 2 songs?'],
  ] as const)('leaves no plain letter for %s', async (_, sizes, title) => {
    render(() => <LibraryImportHead />)
    pick(...sizes.map((bytes, at) => song(`${TITLES[at]}.mp3`, bytes)))

    expect(await leftInSheet(title)).toEqual([])
  })

  it('leaves none in why a song was left out', async () => {
    keep([kept('Paper Moon', { status: 'completed' })], [])
    resetKaraokeSongsForTests({ ...subscriber, left: 1 })
    render(() => <LibraryImportHead />)
    pick(
      song('.mp3', 0),
      song('Setlist.pdf', MB, 'application/pdf'),
      song('Paper Moon.mp3'),
      song('Harbour Lights.mp3'),
      song('Salt and Honey.mp3'),
    )

    expect(await leftInSheet('Separate this song?')).toEqual([])
  })
})

/** A file for each check that refuses one, under the title of its sheet. */
const REFUSED: readonly (readonly [title: string, file: () => File])[] = [
  ['This file is empty', () => song('.mp3', 0)],
  [
    'This file cannot be separated',
    () => song('Setlist.pdf', MB, 'application/pdf'),
  ],
  ['This song is too big', () => song('Harbour Lights.mp3', 61 * MB)],
  [
    'This song is too long',
    () => {
      lengths.set('Harbour Lights.mp3', 845)
      return song('Harbour Lights.mp3')
    },
  ],
  ['Paper Moon is already in your songs', () => song('Paper Moon.mp3')],
  ['Salt and Honey is already on its way', () => song('Salt and Honey.mp3')],
]

describe('why a song cannot be sent, turned while it is open', () => {
  it.each(REFUSED)('leaves no plain letter: %s', async (title, file) => {
    keep(
      [kept('Paper Moon', { status: 'completed' }), kept('Salt and Honey', {})],
      [kept('Salt and Honey', {})],
    )
    render(() => <LibraryImportHead />)
    pick(file())

    expect(await leftInSheet(title)).toEqual([])
  })

  it.each(DEVICES)(
    'leaves none where %s has no room',
    async (_, device, act) => {
      putBack.push(act(), fillDevice())
      render(() => <LibraryImportHead />)
      pick(song('Harbour Lights.mp3'))

      const left = await leftInSheet(`Not enough space on this ${device}`)
      expect(left).toEqual([])
    },
  )

  it('leaves none where the copy finds no room', async () => {
    const write = vi
      .spyOn(disk.getRepository('uvrStemBlobs'), 'create')
      .mockRejectedValue(new DOMException('no room', 'QuotaExceededError'))
    const log = vi.spyOn(console, 'error').mockReturnValue(undefined)
    putBack.push(
      () => write.mockRestore(),
      () => log.mockRestore(),
    )
    render(() => <LibraryImportHead />)
    pick(song('Harbour Lights.mp3'))
    await screen.findByRole('dialog', { name: 'Separate this song?' })
    press('Separate')

    expect(await leftInSheet('Not enough space on this phone')).toEqual([])
  })

  it('leaves none where the queue is full', async () => {
    keep(
      Array.from({ length: IMPORT_QUEUE_CAP }, (_, index) =>
        kept(`Song ${index + 1}`, {}),
      ),
    )
    render(() => <LibraryImportHead />)
    pick(song('Harbour Lights.mp3'))
    await screen.findByRole('dialog', { name: 'Separate this song?' })
    press('Separate')

    expect(await leftInSheet('The queue is full')).toEqual([])
  })

  it.each(DEVICES)(
    "leaves none on %s whose month's songs are used",
    async (_, _device, act) => {
      putBack.push(act())
      resetKaraokeSongsForTests({ ...subscriber, left: 0 })
      render(() => <LibraryImportHead />)
      press('Import a song')

      expect(await leftInSheet('No songs left this month')).toEqual([])
    },
  )
})

/** The text of an error the queue saved, for each reason it tells apart. */
const NOT_SENT = 'This song could not be sent. Nothing was used.'
const goneFrom = (device: string): string =>
  `The copy of this song on this ${device} is gone. Choose it again from Files.`

/** What is kept of a song in each state its row reads from it. */
const KEPT: readonly Partial<UvrSession>[] = [
  {},
  { status: 'processing', apiSessionId: 'a', phase: 'queued' },
  { status: 'processing', apiSessionId: 'b', progress: 61.6 },
  { status: 'finalizing', apiSessionId: 'c' },
  { status: 'error', error: 'The song was refused.' },
  { status: 'error', error: 'The stems have expired.' },
  { status: 'error', error: 'Our servers have only part of this song.' },
  { status: 'error', apiSessionId: 'e', error: 'The storage is full.' },
  { status: 'error', apiSessionId: 'd', error: 'Could not be fetched.' },
  { status: 'error', error: NOT_SENT },
  { status: 'error', error: goneFrom('phone') },
]

/** The states a row has only while the queue runs. */
const RUNNING: readonly ImportRowState[] = [
  { kind: 'waiting-network' },
  { kind: 'sending', share: 0.45, again: null },
  { kind: 'sending', share: 0.05, again: 'network' },
  { kind: 'sending', share: 0.05, again: 'closed' },
  { kind: 'busy' },
  { kind: 'blocked', subscribed: true },
  { kind: 'blocked', subscribed: false },
]

/** The queue's rows, and under them the line of each state above. */
const Rows = (): JSX.Element => (
  <ul>
    <LibraryQueueRows />
    <For each={RUNNING}>{(state) => <li>{importRowLine(state)}</li>}</For>
  </ul>
)

/** A song picked, and confirmed, and on its way up. */
async function sendOne() {
  putBack.push(startKaraokeImportQueue())
  await enqueueImports([song('Harbour Lights.mp3')])
  await waitFor(() => expect(sends).toHaveLength(1))
  return sends[0]
}

describe("the queue's rows, turned while they are on screen", () => {
  it.each(DEVICES)('leave no plain letter on %s', (_, _device, act) => {
    putBack.push(act())
    keep([
      ...KEPT.map((state, index) => ({
        ...kept('Harbour Lights', state),
        sessionId: `song-${index}`,
      })),
      // And one whose file has no name.
      { ...kept('', {}), sessionId: 'nameless' },
    ])
    const { container } = render(() => <Rows />)
    expect(screen.getAllByTestId('karaoke-queue-row')).toHaveLength(
      KEPT.length + 1,
    )
    expect(container).toHaveTextContent('Untitled song')

    expect(leftInEnglish(container)).toEqual([])
  })

  it('leave none while a song is sent, nor does the line over them', async () => {
    const { container } = render(() => (
      <>
        <LibraryImportHead />
        <Rows />
      </>
    ))
    const send = await sendOne()
    send.up(0.45)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Keep Mercury Pitch open until Harbour Lights is sent.',
    )

    expect(leftInEnglish(container)).toEqual([])
  })

  it('leave none on a row that waits for the subscription', async () => {
    resetKaraokeSongsForTests({ ...subscriber, left: 0, subscribed: false })
    const { container } = render(() => <LibraryQueueRows />)
    const send = await sendOne()
    send.fail(turnedAway(402))
    await screen.findByRole('button', { name: 'Subscribe' })

    expect(leftInEnglish(container)).toEqual([])
  })

  it('leave none in the mark on a new song', () => {
    localStorage.setItem(KARAOKE_NEW_SONGS_KEY, JSON.stringify(['paper']))
    resetImportQueueForTests()
    const { container } = render(() => <SongNewMark sessionId="paper" />)

    expect(leftInEnglish(container)).toEqual([])
  })
})

describe('what is said once, with the app in another language', () => {
  it('has no plain letter in the notice of a song that is ready', async () => {
    keep([kept('Paper Moon', { status: 'processing', apiSessionId: 'a' })])
    putBack.push(startKaraokeImportQueue())
    setAppLocale('en-XA')
    await Promise.resolve()
    await completeUvrSession('Paper Moon', { vocal: 'blob:v' })

    await waitFor(() => expect(notifications()).toHaveLength(1))
    const [{ message, action }] = notifications()
    expect(message).toContain('Paper Moon')
    expect(holdsPlain(message, TITLES)).toBe(false)
    expect(action?.label).toMatch(/^⟦[^a-z]+⟧$/iu)
  })
})

/**
 * The app closed, and opened again over the same disk. The two modules of
 * messages are still the ones this walk listens to, in the language it set.
 */
async function relaunch() {
  vi.resetModules()
  const store = await import('@/stores/uvr-store')
  await store.initSessionStore()
  return import('./karaoke-import-queue')
}

describe('what stays in English, with the app in another language', () => {
  it('is saved with a song that was not sent, and told apart by it', async () => {
    setAppLocale('en-XA')
    const send = await sendOne()
    send.fail(turnedAway(400))

    await waitFor(() =>
      expect(getUvrSession(send.sessionId)?.error).toBe(NOT_SENT),
    )
    const [{ state }] = importRows()
    expect(state).toEqual({ kind: 'failed', reason: 'not-sent' })
    expect(holdsPlain(importRowLine(state))).toBe(false)
  })

  it.each(DEVICES)(
    'is saved on %s that lost its copy',
    async (_, device, act) => {
      const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
      putBack.push(act(), () => online.mockRestore())
      setAppLocale('en-XA')
      putBack.push(startKaraokeImportQueue())
      const { queued } = await enqueueImports([song('Harbour Lights.mp3')])
      await disk.clearStrict('uvrStemBlobs')
      online.mockReturnValue(true)
      window.dispatchEvent(new Event('online'))

      await waitFor(() =>
        expect(getUvrSession(queued[0])?.error).toBe(goneFrom(device)),
      )
      const [{ state }] = importRows()
      expect(state).toEqual({ kind: 'failed', reason: 'missing' })
      expect(holdsPlain(importRowLine(state))).toBe(false)
    },
  )

  it('is told apart by a launch in that language', async () => {
    keep([
      kept('Paper Moon', { status: 'error', error: NOT_SENT }),
      kept('Setlist', { status: 'error', error: goneFrom('phone') }),
    ])
    await waitFor(async () =>
      expect(await disk.getRepository('uvrSessions').findAll()).toHaveLength(2),
    )
    setAppLocale('en-XA')
    const queue = await relaunch()

    const states = queue.importRows().map((row) => row.state)
    expect(states).toContainEqual({ kind: 'failed', reason: 'not-sent' })
    expect(states).toContainEqual({ kind: 'failed', reason: 'missing' })
    const lines = states.map((state) => queue.importRowLine(state))
    expect(lines.filter((line) => holdsPlain(line))).toEqual([])
  })

  it('is what a singer sends to support', () => {
    keep([kept('Paper Moon', { status: 'error', error: 'expired' })])
    render(() => <LibraryQueueRows />)
    setAppLocale('en-XA')

    const href = screen.getByRole('link').getAttribute('href') ?? ''
    expect(new URL(href).searchParams.get('message')).toBe(
      'A Karaoke song expired on the server before it reached my phone.',
    )
  })
})

describe("how much of a song is there, in the app's language", () => {
  it('is written as Spanish writes a percentage', () => {
    // No Spanish catalog is loaded here, so the shares alone are Spanish.
    const lines = withLocale('es', () => [
      importRowLine({ kind: 'sending', share: 0.45, again: null }),
      importRowLine({ kind: 'sending', share: 0.05, again: 'network' }),
      importRowLine({ kind: 'sending', share: 0, again: 'closed' }),
      importRowLine({ kind: 'separating', percent: 62 }),
    ])

    expect(lines.map((line) => line.match(/\d+.?%/u)?.[0])).toEqual([
      '45\u00a0%',
      '5\u00a0%',
      '0\u00a0%',
      '62\u00a0%',
    ])
  })
})

describe('the numbers the words write out', () => {
  it('are the ones the code holds a song to', () => {
    const said = [
      KARAOKE_QUEUE.tooBigText({ title: 'Paper Moon', mb: 61 }),
      KARAOKE_QUEUE.tooLongText({ title: 'Paper Moon', length: '14:05' }),
      KARAOKE_QUEUE.queueFullText,
      KARAOKE_QUEUE.storageFull('phone'),
    ]

    expect(
      said.map((line) => line.match(/\d+(?= (?:MB|minutes|songs)\b)/u)?.[0]),
    ).toEqual([
      String(IMPORT_MAX_BYTES / MB),
      String(IMPORT_MAX_SECONDS / 60),
      String(IMPORT_QUEUE_CAP),
      String(IMPORT_STEM_BYTES / MB),
    ])
  })

  it('leave out more than a minute for one song, which none takes', async () => {
    render(() => <LibraryImportHead />)
    pick(song('Harbour Lights.mp3', IMPORT_MAX_BYTES))

    const sheet = await screen.findByRole('dialog')
    expect(sheet).toHaveTextContent('while it is sent, about a minute.')
  })
})

describe('the walks above', () => {
  it.each(['i18n:karaoke-import-cloud', 'i18n:karaoke-queue-cloud'])(
    'come to every message of %s',
    (id) => {
      expect(neverAsked(id)).toEqual([])
    },
  )
})
