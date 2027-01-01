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
import { prepareUvrSong } from '@/lib/uvr-song-preparation'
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
  /** It answers that it is still at work, until the page gives up. */
  busy: false,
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
vi.mock('@/lib/uvr-api', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  processAudio: async () => {
    server.jobs += 1
    return Promise.resolve({
      status: 'processing',
      session_id: `rp_gpu_job${server.jobs}`,
    })
  },
  deleteSession: async () => Promise.resolve({ status: 'success' }),
  pollForCompletion: async (
    _id: string,
    _onProgress: unknown,
    onComplete: (files: OutputFile[]) => Promise<void>,
    onError: (message: string) => void,
    _every?: number,
    signal?: AbortSignal,
  ) => {
    server.whileAsked()
    if (server.busy)
      await new Promise((_, stop) => signal?.addEventListener('abort', stop))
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
  getOutputFile: async (_id: string, path: string) => {
    server.downloads += 1
    server.whileFetched()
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
const send = async (signal?: AbortSignal) =>
  prepareUvrSong(song(), { mode: 'server', focus: true, signal })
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
  })
  Object.assign(server, { whileAsked: nothing, whileFetched: nothing })
  store.saveAllUvrSessions([])
  await store.initSessionStore()
})
afterEach(() => {
  cleanup()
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
    expect(only()).toMatchObject({ status: 'error', error: FULL })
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
    expect(only()).toMatchObject({ status: 'error', error: FULL })

    server.busy = false
    await expect(send()).resolves.toMatchObject({ status: 'completed' })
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
