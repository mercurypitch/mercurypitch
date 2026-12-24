// ============================================================
// The import queue in English, pinned before its words move into messages
// ============================================================
//
// Every row a song can have on its way into the library, whole and in order:
// what it waits for, what became of it, and what can be done about it, on
// each device a line names; the line that asks to keep the app open, the
// mark on a new song, the notice of one that is ready, and the text support
// is written. Then what the queue keeps with a song it could not send: that
// is data, saved with the song and read back at the next launch, so it is
// held apart from the words drawn from it. The queue and the session store
// are the app's own (song-import.fixture.ts).
//
// Written before the words moved into messages, and left as it was by the
// move.

import { cleanup, render, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'

vi.mock('@/db', () => ({ getDb: async () => Promise.resolve(disk) }))
vi.mock('@/lib/uvr-processing-pipeline', () => ({
  runUvrPipeline: async (
    ...given: Parameters<typeof pipeline.runUvrPipeline>
  ) => pipeline.runUvrPipeline(...given),
  resumeServerSession: async () => pipeline.resumeServerSession(),
}))
vi.mock('@/lib/file-hash', () => ({
  computeFileHash: async (file: File) => Promise.resolve(`of ${file.name}`),
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('./KaraokeImport', () => ({ KaraokeImport: () => null }))

import { notifications, setNotifications } from '@/stores/notifications-store'
import type { UvrSession } from '@/stores/uvr-store'
import { completeUvrSession, getUvrSession, initSessionStore, } from '@/stores/uvr-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { enqueueImports, importRowLine, KARAOKE_IMPORT_SENDING_KEY, KARAOKE_NEW_SONGS_KEY, resetImportQueueForTests, startKaraokeImportQueue, } from './karaoke-import-queue'
import type { KaraokeSongs } from './karaoke-songs'
import { resetKaraokeSongsForTests } from './karaoke-songs'
import { LibraryImportHead, LibraryQueueRows, SongNewMark, } from './KaraokeLibraryImports'
import { disk, keep, kept, pipeline, sends, song, turnedAway, } from './song-import.fixture'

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

/** The device's connection, up or down. */
const connection = { up: true }

beforeAll(async () => {
  await initSessionStore()
})

beforeEach(async () => {
  await disk.destroy()
  localStorage.clear()
  sends.length = 0
  connection.up = true
  const online = vi
    .spyOn(navigator, 'onLine', 'get')
    .mockImplementation(() => connection.up)
  putBack.push(() => online.mockRestore())
  keep([])
  resetKaraokeSongsForTests(subscriber)
  setNotifications([])
})

afterEach(() => {
  cleanup()
  for (const undo of putBack.splice(0).reverse()) undo()
})

/** The queue's rows on the screen, and what each of them says, by its song. */
function drawRows(): () => Record<string, string[]> {
  render(() => (
    <ul>
      <LibraryQueueRows />
    </ul>
  ))
  return () =>
    Object.fromEntries(
      screen.queryAllByTestId('karaoke-queue-row').map((row) => {
        const [title, ...lines] = saidIn(row)
        return [title, lines]
      }),
    )
}

const start = (): void => {
  putBack.push(startKaraokeImportQueue())
}

/** A song picked and confirmed, and its send, once it is on its way. */
async function sendOne(name = 'Harbour Lights.mp3') {
  start()
  await enqueueImports([song(name)])
  await waitFor(() => expect(sends).toHaveLength(1))
  return sends[0]
}

/** The app comes back to the front, and tries what it had held. */
const comeBack = (): void => {
  document.dispatchEvent(new Event('visibilitychange'))
}

const GONE =
  'The copy of this song on this phone is gone. Choose it again from Files.'
const NOT_SENT = 'This song could not be sent. Nothing was used.'

/** A song in each state a row is read from what is kept of it. */
const KEPT: readonly (readonly [string, Partial<UvrSession>])[] = [
  ['Harbour Lights', {}],
  [
    'Salt and Honey',
    { status: 'processing', apiSessionId: 'a', phase: 'queued' },
  ],
  [
    'Long Road North',
    { status: 'processing', apiSessionId: 'b', progress: 61.6 },
  ],
  ['Lanterns', { status: 'finalizing', apiSessionId: 'c' }],
  ['Midnight Tram', { status: 'error', error: 'The song was refused.' }],
  ['Old Harbour', { status: 'error', error: 'The stems have expired.' }],
  [
    'Paper Moon',
    { status: 'error', apiSessionId: 'e', error: 'The storage is full.' },
  ],
  [
    'Slow Rain',
    { status: 'error', apiSessionId: 'd', error: 'Could not be fetched.' },
  ],
  ['Tall Ships', { status: 'error', error: NOT_SENT }],
  ['Winter Sun', { status: 'cancelled' }],
  ['Yellow Door', { status: 'error', error: GONE }],
]

describe("the queue's rows", () => {
  it.each(DEVICES)('say where each song is, on a %s', (device, act) => {
    putBack.push(act())
    keep(KEPT.map(([title, state]) => kept(title, state)))

    expect(drawRows()()).toEqual({
      'Harbour Lights': ['Waiting to be sent', 'Remove'],
      'Salt and Honey': ['Waiting for a studio slot'],
      'Long Road North': ['Separating · 62%', 'name: Long Road North'],
      Lanterns: [`Saving to this ${device}`],
      'Midnight Tram': [
        'This song could not be separated. It was given back.',
        'Try again',
        'Remove',
      ],
      'Old Harbour': [
        `This song expired on the server before it reached your ${device}.`,
        'Separating it again uses a song.',
        'Separate again',
        'Ask support',
        'Remove',
      ],
      'Paper Moon': [
        `Not enough space on this ${device}. Free up about 20 MB.`,
        'The server keeps it for about a day, and trying again uses no song.',
        'Try again',
        'Remove',
      ],
      'Slow Rain': [
        `The song could not be saved to this ${device}.`,
        'The server keeps it for about a day, and trying again uses no song.',
        'Try again',
        'Remove',
      ],
      'Tall Ships': [NOT_SENT, 'Try again', 'Remove'],
      'Winter Sun': [NOT_SENT, 'Try again', 'Remove'],
      'Yellow Door': [
        `The copy of this song on this ${device} is gone. Choose it again from Files.`,
        'Remove',
      ],
    })
  })

  it('say how much of a song has gone up, and that the next one waits', async () => {
    const rows = drawRows()
    const send = await sendOne()
    await enqueueImports([song('Salt and Honey.flac')])
    const atOnce = rows()
    send.up(0.4549)

    expect(atOnce).toEqual({
      'Salt and Honey': ['Waiting to be sent', 'Remove'],
      'Harbour Lights': ['Sending · 0%'],
    })
    expect(rows()['Harbour Lights']).toEqual([
      'Sending · 45%',
      'name: Harbour Lights',
    ])
  })

  it('say a song is sent again, and why', async () => {
    const rows = drawRows()
    const send = await sendOne()
    send.fail(new TypeError('Failed to fetch'))
    await waitFor(() =>
      expect(rows()).toEqual({
        'Harbour Lights': [
          'Waiting for a connection. It is sent when the phone is back online.',
          'Remove',
        ],
      }),
    )

    comeBack()
    await waitFor(() => expect(sends).toHaveLength(2))
    sends[1].up(0.05)
    expect(rows()['Harbour Lights'][0]).toBe('Sending again · 5%')

    const away = vi
      .spyOn(document, 'visibilityState', 'get')
      .mockReturnValue('hidden')
    comeBack()
    sends[1].fail(new TypeError('Failed to fetch'))
    await waitFor(() => expect(rows()['Harbour Lights'][1]).toBe('Remove'))
    away.mockRestore()
    comeBack()
    await waitFor(() => expect(sends).toHaveLength(3))
    sends[2].up(0.05)

    expect(rows()['Harbour Lights'][0]).toBe(
      'Sending again · 5%. The app closed before it finished.',
    )
  })

  it.each(DEVICES)('wait for a connection, on a %s', async (device, act) => {
    putBack.push(act())
    connection.up = false
    const rows = drawRows()
    start()
    await enqueueImports([song('Harbour Lights.mp3')])

    await waitFor(() =>
      expect(rows()).toEqual({
        'Harbour Lights': [
          `Waiting for a connection. It is sent when the ${device} is back online.`,
          'Remove',
        ],
      }),
    )
  })

  it.each([
    [503, true, ['The studio is busy. Trying again in a minute.', 'Remove']],
    [402, true, ['Waiting for your songs to come back', 'Remove']],
    [402, false, ['Waiting: subscribe to continue', 'Subscribe', 'Remove']],
  ] as const)(
    'wait after a %i, subscribed %s',
    async (status, subscribed, lines) => {
      resetKaraokeSongsForTests({ ...subscriber, left: 0, subscribed })
      const rows = drawRows()
      const send = await sendOne()
      send.fail(turnedAway(status))

      await waitFor(() => expect(rows()).toEqual({ 'Harbour Lights': lines }))
    },
  )

  it('write each whole percent with its sign', () => {
    const hundred = Array.from({ length: 101 }, (_, percent) => percent)
    // Half a percent more, which is never said.
    const share = (percent: number): number => (percent + 0.5) / 100

    expect(
      hundred.map((percent) => [
        importRowLine({ kind: 'sending', share: share(percent), again: null }),
        importRowLine({
          kind: 'sending',
          share: share(percent),
          again: 'network',
        }),
        importRowLine({
          kind: 'sending',
          share: share(percent),
          again: 'closed',
        }),
        importRowLine({ kind: 'separating', percent }),
      ]),
    ).toEqual(
      hundred.map((percent) => [
        `Sending · ${percent}%`,
        `Sending again · ${percent}%`,
        `Sending again · ${percent}%. The app closed before it finished.`,
        `Separating · ${percent}%`,
      ]),
    )
  })
})

describe('round the rows', () => {
  it('ask to keep the app open while a song is sent', async () => {
    render(() => <LibraryImportHead />)
    expect(screen.queryByRole('status')).toBeNull()

    await sendOne()

    expect(screen.getByRole('status').textContent).toBe(
      'Keep Mercury Pitch open until Harbour Lights is sent.',
    )
  })

  it('mark a new song, a space before the word', () => {
    localStorage.setItem(KARAOKE_NEW_SONGS_KEY, JSON.stringify(['paper']))
    resetImportQueueForTests()
    const { container } = render(() => (
      <p>
        Paper Moon
        <SongNewMark sessionId="paper" />
      </p>
    ))

    expect(container.textContent).toBe('Paper Moon New')
  })

  it.each(DEVICES)('write to support in English, from a %s', (device, act) => {
    putBack.push(act())
    keep([kept('Old Harbour', { status: 'error', error: 'expired' })])
    drawRows()

    const link = screen.getByRole('link', { name: 'Ask support' })
    const asked = new URL(link.getAttribute('href') ?? '').searchParams
    expect([...asked]).toEqual([
      ['topic', 'support'],
      [
        'message',
        `A Karaoke song expired on the server before it reached my ${device}.`,
      ],
    ])
  })

  it('say a song is ready, and offer to open it', async () => {
    keep([kept('Long Road North', { status: 'processing', apiSessionId: 'a' })])
    start()
    await Promise.resolve()
    await completeUvrSession('Long Road North', { vocal: 'blob:v' })

    await waitFor(() => expect(notifications()).toHaveLength(1))
    const [notice] = notifications()
    expect([notice.message, notice.type, notice.action?.label]).toEqual([
      'Long Road North is ready to sing.',
      'success',
      'Open',
    ])
  })
})

/** What the disk has on each song that failed. */
const saved = async (): Promise<unknown[]> =>
  (await disk.getRepository('uvrSessions').findAll()).map(
    (row) => (row as { error?: unknown }).error,
  )

/** The app closed and opened again, over the same disk. */
async function relaunch() {
  vi.resetModules()
  const store = await import('@/stores/uvr-store')
  await store.initSessionStore()
  return import('./karaoke-import-queue')
}

describe('what is kept with a song that was not sent', () => {
  it('is saved in these words, which the next launch reads', async () => {
    const send = await sendOne()
    send.fail(turnedAway(400))
    await waitFor(() =>
      expect(getUvrSession(send.sessionId)?.error).toBe(NOT_SENT),
    )

    await waitFor(async () => expect(await saved()).toEqual([NOT_SENT]))
    const queue = await relaunch()
    expect(queue.importRows().map((row) => row.state)).toEqual([
      { kind: 'failed', reason: 'not-sent' },
    ])
  })

  it.each(DEVICES)(
    'names a %s whose copy of it is gone',
    async (device, act) => {
      putBack.push(act())
      connection.up = false
      start()
      const { queued } = await enqueueImports([song('Harbour Lights.mp3')])
      await disk.clearStrict('uvrStemBlobs')
      connection.up = true
      window.dispatchEvent(new Event('online'))
      const gone = `The copy of this song on this ${device} is gone. Choose it again from Files.`
      await waitFor(() => expect(getUvrSession(queued[0])?.error).toBe(gone))

      await waitFor(async () => expect(await saved()).toEqual([gone]))
      const queue = await relaunch()
      expect(queue.importRows().map((row) => row.state)).toEqual([
        { kind: 'failed', reason: 'missing' },
      ])
    },
  )

  it('is left by a launch that sends again what was cut off', async () => {
    const cutOff = 'Session interrupted by page reload or closure.'
    keep([kept('Harbour Lights', { status: 'error', error: cutOff })])
    localStorage.removeItem(KARAOKE_IMPORT_SENDING_KEY)
    connection.up = false
    start()

    await waitFor(() =>
      expect(getUvrSession('Harbour Lights')?.status).toBe('idle'),
    )
    expect(getUvrSession('Harbour Lights')?.error).toBeUndefined()
  })
})
