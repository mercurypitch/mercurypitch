// ============================================================
// A paid song that did not arrive, with the Studio open
// ============================================================
//
// The real store, pipeline and panel over an in-memory db; only the server is
// faked. Every job it is sent costs a credit, so the tests count them.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { Suspense } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UvrPanel } from '@/components/UvrPanel'
import type * as UvrService from '@/db/services/uvr-service'
import { NO_ANSWER_TEXT } from '@/lib/no-answer-copy'
import type { OutputFile } from '@/lib/uvr-api'
import { isServerPollActive } from '@/lib/uvr-processing-pipeline'
import { prepareUvrSong, songIsHere } from '@/lib/uvr-song-preparation'
import * as store from '@/stores/uvr-store'
import { InMemoryAdapter } from '@/tests/utils/in-memory-db'

const adapter = new InMemoryAdapter()
const server = vi.hoisted(() => ({
  jobs: 0,
  downloads: 0,
  /** What the device says when a stem is to be stored. */
  diskFull: false,
  /** Nobody answers. */
  away: false,
  /** Its answer takes until the page gives up. */
  busy: false,
  /** It answers that the song still waits there. */
  atWork: false,
  /** A download that brings nothing until it is given up. */
  stuck: false,
  /** A call-off gets lost on the way. */
  deaf: false,
  /** What it says of a job that it was not told to call off. */
  says: 'completed',
  /** How long a call-off and an answer take. */
  slow: 0,
  /** The jobs it was told to call off. */
  calledOff: [] as string[],
  whileAsked: (): void => undefined,
  whileFetched: (): void => undefined,
}))

vi.mock('@/db', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getDb: async () => adapter,
}))
vi.mock('@/db/persistent-storage', () => ({
  ensurePersistentStorage: async () => Promise.resolve(true),
}))
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: async () => Promise.resolve(200),
}))
vi.mock('@/db/services/uvr-service', async (importOriginal) => {
  const real = await importOriginal<typeof UvrService>()
  const saveStemBlobDurable: typeof real.saveStemBlobDurable = async (
    sessionId,
    stem,
    ...rest
  ) =>
    server.diskFull && stem !== 'original'
      ? { ok: false, quotaExceeded: true }
      : real.saveStemBlobDurable(sessionId, stem, ...rest)
  return { ...real, saveStemBlobDurable }
})
const splitTheMusic = vi.hoisted(() => vi.fn())
vi.mock('@/lib/uvr-auto-resume', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  startManagedStemSplit: splitTheMusic,
}))
vi.mock('@/lib/uvr-api', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  processAudio: async () => {
    server.jobs += 1
    return Promise.resolve({
      status: 'processing',
      session_id: `rp_gpu_job${server.jobs}`,
    })
  },
  getProcessStatus: async (job: string) =>
    new Promise((answer) =>
      setTimeout(
        () =>
          answer({
            status: server.calledOff.includes(job) ? 'error' : server.says,
          }),
        server.slow / 2,
      ),
    ),
  deleteSession: async (job: string) => {
    if (server.deaf) throw new TypeError('Load failed')
    await new Promise((told) => setTimeout(told, server.slow))
    server.calledOff.push(job)
    return { status: 'success' }
  },
  pollForCompletion: async (
    job: string,
    onProgress: (done: number, unknown: boolean, phase: 'queued') => void,
    onComplete: (files: OutputFile[]) => Promise<void>,
    onError: (message: string) => void,
    _every?: number,
    signal?: AbortSignal,
  ) => {
    if (server.atWork) onProgress(0, true, 'queued')
    server.whileAsked()
    while (server.busy || server.atWork) {
      if (signal?.aborted === true) throw signal.reason
      await new Promise((resolve) => setTimeout(resolve, 5))
    }
    if (server.calledOff.includes(job)) throw new Error('called off')
    if (server.away) {
      onError(NO_ANSWER_TEXT)
      throw new TypeError('Load failed')
    }
    return onComplete(
      (['vocal', 'instrumental'] as const).map((stem) => ({
        stem,
        filename: `song_${stem}.wav`,
        path: `/out/${stem}.wav`,
        duration: 200,
        size: 1024,
      })),
    )
  },
  getOutputFile: async (_id: string, path: string, signal?: AbortSignal) => {
    server.downloads += 1
    server.whileFetched()
    while (server.stuck) {
      signal?.throwIfAborted()
      await new Promise((resolve) => setTimeout(resolve, 5))
    }
    return Promise.resolve(new Response(new Blob([`audio of ${path}`])))
  },
}))

function song(): File {
  const file = new File(['made up'], 'song.mp3', { type: 'audio/mpeg' })
  // jsdom's File cannot be read, and the song is known by its bytes.
  file.arrayBuffer = async () =>
    Promise.resolve(new TextEncoder().encode('made up').buffer as ArrayBuffer)
  return file
}
const send = async (signal?: AbortSignal, bandSplit = false) =>
  prepareUvrSong(song(), { mode: 'server', focus: true, signal, bandSplit })
const only = () => store.getAllUvrSessions()[0]

function openStudio(view: 'upload' | 'processing'): void {
  render(() => (
    <Suspense>
      <UvrPanel
        initialView={view}
        onPracticeStart={vi.fn()}
        onExport={vi.fn()}
        onClose={vi.fn()}
      />
    </Suspense>
  ))
}

beforeEach(async () => {
  await adapter.destroy()
  localStorage.clear()
  const nothing = () => undefined
  Object.assign(server, {
    jobs: 0,
    downloads: 0,
    diskFull: false,
    away: false,
    busy: false,
    atWork: false,
    stuck: false,
    deaf: false,
    says: 'completed',
    slow: 0,
    calledOff: [],
  })
  Object.assign(server, { whileAsked: nothing, whileFetched: nothing })
  store.saveAllUvrSessions([])
  await store.initSessionStore()
})
afterEach(async () => {
  cleanup()
  // No try of this test is asked about in the next one.
  Object.assign(server, { busy: false, atWork: false, stuck: false })
  await vi.waitFor(() => expect(isServerPollActive('rp_gpu_job1')).toBe(false))
  vi.unstubAllGlobals()
})

describe('a song that found no room', () => {
  beforeEach(async () => {
    server.diskFull = true
    await send()
  })

  it('keeps its reason, and is not downloaded at every return to the tab', async () => {
    openStudio('upload')
    for (let back = 0; back < 3; back += 1) {
      document.dispatchEvent(new Event('visibilitychange'))
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
    expect(only()).toMatchObject({
      status: 'error',
      error: 'Storage is full. Free up space and try again.',
    })
    expect(server.downloads).toBe(2)
  })

  it('is collected by the same file once there is room, for one credit', async () => {
    openStudio('upload')
    server.diskFull = false
    await expect(send()).resolves.toMatchObject({ status: 'completed' })
    expect(server.jobs).toBe(1)
    expect(store.getAllUvrSessions()).toHaveLength(1)
  })

  it('is fetched by the one button its page has, for one credit', async () => {
    openStudio('processing')
    server.diskFull = false
    fireEvent.click(await screen.findByText('Fetch my stems (free)'))
    await vi.waitFor(() => expect(only()?.status).toBe('completed'))
    expect(server.jobs).toBe(1)
  })
})

it('counts as here for a page that would ask for credits first', async () => {
  await expect(songIsHere(song())).resolves.toBe(false)
  server.diskFull = true
  await send()
  await expect(songIsHere(song())).resolves.toBe(true)
})

it('starts no split of the music behind the button that says free', async () => {
  server.diskFull = true
  await send(undefined, true)
  server.diskFull = false
  openStudio('processing')
  fireEvent.click(await screen.findByText('Fetch my stems (free)'))
  await vi.waitFor(() => expect(only()?.status).toBe('completed'))
  await new Promise((resolve) => setTimeout(resolve, 50))
  expect(splitTheMusic).not.toHaveBeenCalled()
})

describe('a try to collect it that is cancelled', () => {
  const FULL = 'Storage is full. Free up space and try again.'

  it('leaves the song as it was, and the same file collects it', async () => {
    server.diskFull = true
    await send()
    server.diskFull = false
    const cancel = new AbortController()
    server.whileAsked = () => cancel.abort()

    await expect(send(cancel.signal)).resolves.toMatchObject({
      status: 'cancelled',
    })
    await vi.waitFor(() =>
      expect(only()).toMatchObject({ status: 'error', error: FULL }),
    )
    expect(server.downloads).toBe(2)

    server.whileAsked = () => undefined
    await expect(send()).resolves.toMatchObject({ status: 'completed' })
    expect(server.jobs).toBe(1)
  })

  it('does so from the Studio as well', async () => {
    server.diskFull = true
    await send()
    server.diskFull = false
    openStudio('processing')
    server.busy = true
    fireEvent.click(await screen.findByText('Fetch my stems (free)'))
    fireEvent.click(await screen.findByText('Cancel'))
    await vi.waitFor(() =>
      expect(only()).toMatchObject({ status: 'error', error: FULL }),
    )

    server.busy = false
    await expect(send()).resolves.toMatchObject({ status: 'completed' })
    expect(server.jobs).toBe(1)
  })
})

it('stays there when a cancel stops the page that went for it by itself', async () => {
  server.diskFull = true
  await send()
  store.setInterruptedUvrSession(only().sessionId)
  Object.assign(server, { diskFull: false, busy: true })
  openStudio('processing')
  fireEvent.click(await screen.findByText('Cancel'))
  await vi.waitFor(() => expect(only()?.status).toBe('error'))
  // Nothing goes for it again before somebody asks.
  expect(await store.resumableServerSessions()).toEqual([])

  server.busy = false
  await expect(send()).resolves.toMatchObject({ status: 'completed' })
  expect(server).toMatchObject({ jobs: 1, calledOff: [] })
})

it('can be tried again right after a cancel in the middle of its download', async () => {
  server.stuck = true
  const cancel = new AbortController()
  const first = send(cancel.signal)
  await vi.waitFor(() => expect(server.downloads).toBe(2))
  cancel.abort()
  await expect(first).resolves.toMatchObject({ status: 'cancelled' })

  server.stuck = false
  await expect(send()).resolves.toMatchObject({ status: 'completed' })
  expect(server.jobs).toBe(1)
})

describe('a song cancelled on an old answer', () => {
  const cancelled = async (): Promise<void> => {
    server.atWork = true
    const cancel = new AbortController()
    server.whileAsked = () => cancel.abort()
    await send(cancel.signal)
    expect(only()?.status).toBe('cancelled')
    Object.assign(server, { atWork: false, whileAsked: () => undefined })
  }

  it('is collected by the same file when the call-off never arrived', async () => {
    server.deaf = true
    await cancelled()
    await expect(send()).resolves.toMatchObject({ status: 'completed' })
    expect(server.jobs).toBe(1)
  })

  it('is separated anew when it was called off', async () => {
    await cancelled()
    await expect(send()).resolves.toMatchObject({ status: 'completed' })
    expect(server.jobs).toBe(2)
  })

  it('is separated anew when the call-off is still on its way', async () => {
    Object.assign(server, { says: 'processing', slow: 40 })
    await cancelled()
    await expect(send()).resolves.toMatchObject({ status: 'completed' })
    expect(server.jobs).toBe(2)
  })

  it('counts as here, so nobody is asked to buy credits for it', async () => {
    server.deaf = true
    await cancelled()
    await expect(songIsHere(song())).resolves.toBe(true)
  })

  it('is found behind another one that was really called off', async () => {
    await cancelled()
    const [first] = store.getAllUvrSessions()
    server.deaf = true
    server.atWork = true
    const cancel = new AbortController()
    server.whileAsked = () => cancel.abort()
    await send(cancel.signal)
    Object.assign(server, { atWork: false, whileAsked: () => undefined })
    // The one that was called off comes first in the list.
    store.saveAllUvrSessions([
      first!,
      ...store
        .getAllUvrSessions()
        .filter(({ sessionId }) => sessionId !== first!.sessionId),
    ])
    await expect(send()).resolves.toMatchObject({ status: 'completed' })
    expect(server.jobs).toBe(2)
  })

  it('costs one credit, however often "Separate again" is pressed', async () => {
    await cancelled()
    server.slow = 40
    openStudio('upload')
    const again = await screen.findByText(/Separate again/)
    fireEvent.click(again)
    fireEvent.click(again)
    await vi.waitFor(() => expect(only()?.status).toBe('completed'))
    expect(server.jobs).toBe(2)
  })
})

// Its credit comes back while the song still waits there.
describe('a song the server is still at, cancelled', () => {
  beforeEach(async () => {
    server.away = true
    await send()
    store.setInterruptedUvrSession(only().sessionId)
    Object.assign(server, { away: false, atWork: true })
  })
  const calledOff = async (): Promise<void> => {
    await vi.waitFor(() => expect(server.calledOff).toEqual(['rp_gpu_job1']))
    expect(only()?.status).not.toBe('interrupted')
    expect(await store.resumableServerSessions()).toEqual([])
  }

  it('is called off when the same file is cancelled', async () => {
    const cancel = new AbortController()
    server.whileAsked = () => cancel.abort()
    await expect(send(cancel.signal)).resolves.toMatchObject({
      status: 'cancelled',
    })
    await calledOff()
  })

  it('is called off before its first answer after a reload', async () => {
    Object.assign(server, { atWork: false, busy: true, says: 'processing' })
    openStudio('processing')
    fireEvent.click(await screen.findByText('Cancel'))
    await calledOff()
    expect(only()?.status).toBe('cancelled')
  })

  it('is called off from the Studio as well', async () => {
    openStudio('processing')
    fireEvent.click(await screen.findByText('Cancel'))
    await calledOff()
    expect(server.jobs).toBe(1)
  })
})

it('keeps a song that is cancelled when the server was done with it', async () => {
  const cancel = new AbortController()
  server.whileFetched = () => cancel.abort()

  await expect(send(cancel.signal)).resolves.toMatchObject({
    status: 'cancelled',
  })
  expect(only()).toMatchObject({
    status: 'error',
    error: expect.stringContaining('it uses no second credit') as string,
  })
  server.whileFetched = () => undefined
  await expect(send()).resolves.toMatchObject({ status: 'completed' })
  expect(server.jobs).toBe(1)
  expect(server.calledOff).toEqual([])
})

describe('a server out of reach', () => {
  const waiting = async (): Promise<string> => {
    server.diskFull = true
    await send()
    Object.assign(server, { diskFull: false, away: true })
    return only().sessionId
  }

  it('is named, and the song can be collected later', async () => {
    await waiting()
    await expect(send()).resolves.toMatchObject({
      status: 'error',
      message: NO_ANSWER_TEXT,
    })
    server.away = false
    await expect(send()).resolves.toMatchObject({ status: 'completed' })
    expect(server.jobs).toBe(1)
  })

  it('is not even asked without a connection', async () => {
    await waiting()
    vi.stubGlobal('navigator', { ...navigator, onLine: false })
    await expect(send()).resolves.toMatchObject({
      status: 'error',
      message: expect.stringContaining('You appear to be offline') as string,
    })
  })

  it('leaves an interrupted song to be collected by itself', async () => {
    store.setInterruptedUvrSession(await waiting())
    await send()
    expect(only()?.status).toBe('interrupted')
  })
})
