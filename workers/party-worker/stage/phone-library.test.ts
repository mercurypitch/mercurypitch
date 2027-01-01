/* eslint-disable no-restricted-globals -- fake-indexeddb stands in for the browser's */
import { afterEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import { DexieAdapter, MERCURY_PITCH_DB_NAME, } from '@/db/adapters/dexie-adapter'
import type { DbEntity } from '@/db/types'
import { listLibrary, readLibrarySong } from './phone-library'

const bytes = (length: number, fill: number) =>
  new Uint8Array(length).fill(fill)
const measure = () => Promise.reject(new Error('not needed'))
const onProgress = () => undefined

/** Rows as the app itself writes them, through its own database code. */
async function appKeeps(
  rows: Record<string, Record<string, unknown>[]>,
): Promise<void> {
  const app = new DexieAdapter()
  for (const [table, entries] of Object.entries(rows)) {
    const repository = app.getRepository<DbEntity>(table)
    for (const entry of entries) await repository.create(entry as never)
  }
  app.close()
}

const session = (id: string, more: Record<string, unknown> = {}) => ({
  appSessionId: id,
  userId: 'someone',
  status: 'completed',
  progress: 100,
  fileHash: `fingerprint-of-${id}`,
  originalFileName: `${id}.mp3`,
  originalFileSize: 1,
  originalFileType: 'audio/mpeg',
  processingMode: 'server',
  stemMetaJson: JSON.stringify({ instrumental: { duration: 201.5 } }),
  ...more,
})
const stem = (
  sessionId: string,
  stemType = 'instrumental',
  mimeType = 'audio/mp4',
) => ({
  sessionId,
  stemType,
  mimeType,
  data: bytes(400, 7).buffer,
  size: 400,
  fileName: 'stem',
})

// The app's database code asks the window for its ids.
vi.stubGlobal('window', globalThis)

afterEach(async () => {
  await new Promise((resolve) => {
    const request = indexedDB.deleteDatabase(MERCURY_PITCH_DB_NAME)
    request.onsuccess = resolve
  })
})

describe('the songs on this phone', () => {
  it('lists what can be sung, newest first and each once', async () => {
    await appKeeps({
      uvrSessions: [
        session('older song', { appCreatedAt: 1000 }),
        session('newer song', { appCreatedAt: 2000 }),
        session('same again', {
          appCreatedAt: 3000,
          fileHash: 'fingerprint-of-older song',
          originalFileName: 'Older song.wav',
        }),
        session('still separating', { status: 'processing' }),
        session('voice only'),
        session('an example', { provider: 'examples' }),
      ],
      uvrStemBlobs: [
        stem('older song'),
        stem('newer song'),
        stem('same again'),
        stem('still separating'),
        stem('voice only', 'vocal'),
        stem('an example'),
      ],
      uvrSessionLyrics: [
        {
          sessionId: 'newer song',
          text: '[00:01.00]One',
          format: 'lrc',
          filename: 'l',
        },
        { sessionId: 'same again', text: 'One', format: 'txt', filename: 'l' },
      ],
    })
    expect(await listLibrary()).toEqual([
      {
        id: 'fingerprint-of-older song',
        title: 'Older song',
        duration: 201.5,
        hasLyrics: false,
        inDrive: false,
      },
      {
        id: 'fingerprint-of-newer song',
        title: 'newer song',
        duration: 201.5,
        hasLyrics: true,
        inDrive: false,
      },
    ])
  })

  it('is empty where the app never ran, and leaves no database behind', async () => {
    expect(await listLibrary()).toEqual([])
    expect(await readLibrarySong('any song', { measure, onProgress })).toBe(
      'not_here',
    )
    const names = (await indexedDB.databases()).map(({ name }) => name)
    expect(names).not.toContain(MERCURY_PITCH_DB_NAME)
  })

  it('gives the TV the sound, the chosen words and the corrected melody', async () => {
    await appKeeps({
      uvrSessions: [session('my song')],
      uvrStemBlobs: [stem('my song')],
      uvrSessionLyrics: [
        {
          sessionId: 'my song',
          text: '[00:01.00]As imported',
          format: 'lrc',
          filename: 'l',
          activeVersionKind: 'edited',
          versionsJson: JSON.stringify([
            { kind: 'imported', text: '[00:01.00]As imported', createdAt: 1 },
            { kind: 'edited', text: '[00:02.00]As corrected', createdAt: 2 },
          ]),
        },
      ],
      offlinePitchAnalysis: [
        {
          fileHash: 'session:my song',
          analysisResultsJson: '[]',
          lrcLinesJson: '[]',
          segmentedNotesJson: JSON.stringify([
            { midi: 60, startSec: 2, endSec: 3 },
          ]),
          editLayerJson: 'not json',
        },
      ],
    })
    const encode = vi.fn()
    const read = await readLibrarySong('fingerprint-of-my song', {
      measure,
      onProgress,
      encode,
    })
    if (typeof read === 'string') throw new Error(read)
    expect(read).toMatchObject({
      id: 'fingerprint-of-my song',
      title: 'my song',
      mime: 'audio/mp4',
      stage: { duration: 201.5 },
    })
    expect(new Uint8Array(read.audio)).toEqual(bytes(400, 7))
    expect(encode).not.toHaveBeenCalled()
    expect(JSON.stringify(read.stage)).toContain('corrected')
    expect(JSON.stringify(read.stage)).not.toContain('imported')
    expect(read.stage.notes).toHaveLength(1)
  })

  it('knows a song that nobody sings in from one it knows too little of', async () => {
    const meta = JSON.stringify({
      instrumental: { duration: 201.5 },
      vocal: { size: 400, duration: 201.5 },
    })
    const kept = (notes: string, more = {}) => ({
      analysisResultsJson: '[]',
      lrcLinesJson: '[]',
      segmentedNotesJson: notes,
      ...more,
    })
    const note = JSON.stringify([{ midi: 60, startSec: 2, endSec: 3 }])
    const analyses: Record<string, Record<string, unknown>> = {
      'read and empty': kept('[]'),
      'one note': kept(note),
      'one raw note': kept('[]', { analysisResultsJson: note }),
      unreadable: kept('[{"midi":'),
    }
    const titles = [
      'no vocal',
      'read before, nothing kept',
      'read another vocal',
      'never read',
      'read, and it broke',
      ...Object.keys(analyses),
    ]
    await appKeeps({
      uvrSessions: titles.map((id) => session(id, { stemMetaJson: meta })),
      uvrStemBlobs: titles.flatMap((id) => [
        stem(id),
        ...(id === 'no vocal' ? [] : [stem(id, 'vocal')]),
      ]),
      offlinePitchAnalysis: Object.entries(analyses).map(([id, row]) => ({
        fileHash: `session:${id}`,
        ...row,
      })),
    })
    vi.stubGlobal('localStorage', {
      getItem: () =>
        JSON.stringify({
          'read before, nothing kept': {
            vocal: '400/201.5',
            outcome: 'no-notes',
          },
          'read another vocal': { vocal: '399/201.5', outcome: 'no-notes' },
          'read, and it broke': { vocal: '400/201.5', outcome: 'too-long' },
        }),
    })
    const silent: string[] = []
    for (const title of titles) {
      const read = await readLibrarySong(`fingerprint-of-${title}`, {
        measure,
        onProgress,
        encode: vi.fn(),
      })
      if (typeof read === 'string') throw new Error(`${title}: ${read}`)
      if (read.stage.noVocals === true) silent.push(title)
    }
    expect(silent).toEqual([
      'no vocal',
      'read before, nothing kept',
      'read and empty',
    ])
  })

  it('packs a separated song’s WAV, says how far it is, or that it can’t', async () => {
    await appKeeps({
      uvrSessions: [session('my song', { stemMetaJson: undefined })],
      uvrStemBlobs: [stem('my song', 'instrumental', 'audio/wav')],
    })
    const progress: number[] = []
    const read = await readLibrarySong('fingerprint-of-my song', {
      measure: async (audio) => audio.size,
      onProgress: (ratio) => progress.push(ratio),
      encode: async (_wav, options) => {
        options?.onProgress?.({ ratio: 0.5 })
        return bytes(40, 1)
      },
    })
    expect(read).toMatchObject({ mime: 'audio/mp4', stage: { duration: 40 } })
    expect(progress).toEqual([0.5])
    expect(
      await readLibrarySong('fingerprint-of-my song', {
        measure,
        onProgress,
        encode: () => Promise.reject(new Error('too old')),
      }),
    ).toBe('not_packed')
  })

  it('gets the original singer when asked, packed small if it isn’t packed', async () => {
    await appKeeps({
      uvrSessions: [session('a song'), session('its WAV'), session('no voice')],
      uvrStemBlobs: [
        stem('a song'),
        stem('a song', 'vocal'),
        stem('its WAV'),
        stem('its WAV', 'vocal', 'audio/wav'),
        stem('no voice'),
      ],
    })
    const encode = vi.fn(async () => bytes(40, 1))
    const voiceOf = async (id: string) => {
      const read = await readLibrarySong(`fingerprint-of-${id}`, {
        measure,
        onProgress,
        encode,
      })
      if (typeof read === 'string') throw new Error(read)
      return read.voice
    }
    expect(await voiceOf('no voice')).toBeNull()
    expect((await (await voiceOf('a song'))?.())?.audio.byteLength).toBe(400)
    const packed = await voiceOf('its WAV')
    expect(encode).not.toHaveBeenCalled()
    const signal = { aborted: false }
    expect((await packed?.(signal))?.audio.byteLength).toBe(40)
    expect(encode).toHaveBeenCalledWith(expect.anything(), {
      mono: true,
      bitrate: 64_000,
      signal,
    })
  })

  it('packs one sound at a time, and none that nobody waits for any more', async () => {
    await appKeeps({
      uvrSessions: [session('first'), session('second')],
      uvrStemBlobs: [
        stem('first', 'instrumental'),
        stem('first', 'vocal', 'audio/wav'),
        stem('second', 'instrumental', 'audio/wav'),
      ],
    })
    const ends: (() => void)[] = []
    const encode = vi.fn(
      () =>
        new Promise<Uint8Array>((resolve) => {
          ends.push(() => resolve(bytes(40, 1)))
        }),
    )
    const read = (id: string) =>
      readLibrarySong(`fingerprint-of-${id}`, { measure, onProgress, encode })
    const first = await read('first')
    if (typeof first === 'string') throw new Error(first)

    const packed = first.voice?.()
    await vi.waitFor(() => expect(encode).toHaveBeenCalledTimes(1))
    const signal = { aborted: false }
    const skipped = expect(first.voice?.(signal)).rejects.toThrow()
    const second = read('second')
    signal.aborted = true
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(encode).toHaveBeenCalledTimes(1)

    ends[0]()
    await packed
    await skipped
    await vi.waitFor(() => expect(encode).toHaveBeenCalledTimes(2))
    ends[1]()
    expect(await second).toMatchObject({ id: 'fingerprint-of-second' })
  })

  it('lets the app upgrade its database afterwards', async () => {
    await appKeeps({ uvrSessions: [session('my song')] })
    await listLibrary()
    const upgraded = await new Promise((resolve) => {
      const request = indexedDB.open(MERCURY_PITCH_DB_NAME, 9999)
      request.onsuccess = () => {
        request.result.close()
        resolve('yes')
      }
      request.onblocked = () => resolve('blocked')
    })
    expect(upgraded).toBe('yes')
  })
})
