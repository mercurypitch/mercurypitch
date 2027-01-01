// ============================================================
// Word times for a song — what goes out with a separation, and what is kept of the answer
// ============================================================
//
// The real pipeline over the real lyrics store. The studio's API and LRCLIB
// are stubbed at their edges.

import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/uvr-api', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  processAudio: vi.fn(),
  pollForCompletion: vi.fn(),
  getOutputFile: vi.fn(),
  deleteSession: vi.fn(),
}))
vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  saveStemBlobDurable: vi.fn(async () =>
    Promise.resolve({ ok: true, value: 'saved' }),
  ),
}))
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: async () => Promise.resolve(200),
}))
vi.mock('@/db/persistent-storage', () => ({
  ensurePersistentStorage: async () => Promise.resolve(true),
}))
vi.mock('@/lib/song-name/ask-lrclib', () => ({ askLrclib: vi.fn() }))
vi.mock('@/lib/song-name/audio-tags', async (importOriginal) => {
  const real = await importOriginal<typeof AudioTags>()
  return { ...real, readAudioTags: vi.fn(real.readAudioTags) }
})
const features = vi.hoisted(() => ({ on: true }))
vi.mock('@/stores/experimental-features-store', () => ({
  experimentalFeatureOn: () => features.on,
  loadExperimentalFeatures: async () => Promise.resolve(),
}))

import { getDb } from '@/db'
import type { LyricsData } from '@/db/services/lyrics-db-service'
import * as store from '@/db/services/lyrics-db-service'
import { withRowsWrittenOut } from '@/lib/lrc-saved-rows'
import type { LyricsSearchMatch } from '@/lib/lrclib-record'
import { askLrclib } from '@/lib/song-name/ask-lrclib'
import type * as AudioTags from '@/lib/song-name/audio-tags'
import { readAudioTags } from '@/lib/song-name/audio-tags'
import { getOutputFile, pollForCompletion, processAudio } from '@/lib/uvr-api'
import { runUvrPipeline } from '@/lib/uvr-processing-pipeline'
import type { WordTimesLine } from '@/lib/word-times-contract'
import type { UvrSession } from '@/stores/app-store'
import { saveAllUvrSessions } from '@/stores/app-store'
import { cancelUvrSession } from '@/stores/uvr-store'

const { loadLyricsFromDb, saveLyricsToDb } = store

const TEXT = 'Fusgul bo de kamitra\nMi tra bo'
const WORDS = [
  ['Fusgul', 'bo', 'de', 'kamitra'],
  ['Mi', 'tra', 'bo'],
]
const TIMES: WordTimesLine[] = [
  { s: [1, 2, 3, 4], e: [1.5, 2.5, 3.5, 4.5], score: 0.9, sure: true },
  { s: [6, 7, 8], e: [6.5, 7.5, 8.5], score: 0.9, sure: true },
]
const RECORD: LyricsSearchMatch = {
  id: 1,
  artist: 'Ada Lane',
  title: 'Fusgul Night',
  plainLyrics: TEXT,
}

let count = 0

/** A new song in the library, not yet separated. */
function newSong(): string {
  const sessionId = `words-${++count}`
  saveAllUvrSessions([
    {
      sessionId,
      status: 'processing',
      progress: 0,
      processingMode: 'server',
      createdAt: Date.now(),
    } as unknown as UvrSession,
  ])
  return sessionId
}

const stored = (text = TEXT, more: Partial<LyricsData> = {}): LyricsData => ({
  text,
  format: 'txt',
  filename: 'song.txt',
  versions: [{ kind: 'imported', text, createdAt: 1 }],
  activeVersionKind: 'imported',
  ...more,
})

const onComplete = vi.fn()
const separate = async (
  sessionId: string,
  times?: readonly WordTimesLine[],
  signal?: AbortSignal,
): Promise<void> => {
  vi.mocked(pollForCompletion).mockImplementation(
    async (_id, _progress, done) => {
      const files = ['vocal', 'instrumental'].map((stem) => ({
        stem,
        path: `/${stem}`,
        filename: `${stem}.wav`,
      }))
      await done(files, times)
    },
  )
  await runUvrPipeline(
    new File([new Uint8Array([1])], 'Ada Lane - Fusgul Night.mp3'),
    sessionId,
    'server',
    { onProgress: vi.fn(), onComplete, onError: vi.fn() },
    { signal },
  )
}

const wentOut = () => vi.mocked(processAudio).mock.calls.at(-1)?.[1]

beforeEach(() => {
  vi.restoreAllMocks()
  onComplete.mockReset()
  features.on = true
  URL.createObjectURL = vi.fn(() => 'blob:x')
  vi.mocked(processAudio).mockReset()
  vi.mocked(processAudio).mockResolvedValue({
    session_id: 'rp_gpu_job-9',
    status: 'processing',
    message: 'Processing started',
    model: 'roformer',
    output_format: 'WAV',
  })
  vi.mocked(getOutputFile).mockResolvedValue({
    blob: () => Promise.resolve(new Blob(['x'])),
  } as unknown as Response)
  vi.mocked(askLrclib).mockReset()
  vi.mocked(askLrclib).mockResolvedValue([])
})

describe('the lyrics that go out', () => {
  it('sends the ones the song has, and asks nobody', async () => {
    const song = newSong()
    await saveLyricsToDb(song, stored())
    await separate(song)
    expect(wentOut()?.lyrics_lines).toEqual(WORDS)
    expect(askLrclib).not.toHaveBeenCalled()
  })

  it('looks a new song up, sends a certain find and keeps it as the Original', async () => {
    const song = newSong()
    vi.mocked(askLrclib).mockResolvedValue([RECORD])
    await separate(song)
    expect(wentOut()?.lyrics_lines).toEqual(WORDS)
    expect(await loadLyricsFromDb(song)).toMatchObject({
      text: TEXT,
      format: 'txt',
      activeVersionKind: 'imported',
    })
  })

  // As the stage saves a find: a row for every stamp, and the word times count
  // those rows (lib/lrc-saved-rows.ts).
  it('keeps a find with its repeated lines and rests written out', async () => {
    const song = newSong()
    vi.mocked(askLrclib).mockResolvedValue([
      {
        ...RECORD,
        syncedLyrics: '[00:01.00][00:20.00]Mi tra bo\n[00:09.00]',
      },
    ])
    await separate(song, [TIMES[1], { ...TIMES[1], s: [20, 21, 22] }])
    expect(wentOut()?.lyrics_lines).toEqual([WORDS[1], WORDS[1]])
    const kept = await loadLyricsFromDb(song)
    expect(kept?.versions?.[0]).toMatchObject({
      kind: 'imported',
      text: '[00:01.00] Mi tra bo\n[00:20.00] Mi tra bo\n[00:09.00] ~Rest~',
    })
    expect(Object.keys(kept?.wordTimings ?? {})).toEqual(['0', '2'])
    expect(kept && withRowsWrittenOut(kept)).toBe(kept)
  })

  it('sends and keeps nothing it is not certain of', async () => {
    const song = newSong()
    vi.mocked(askLrclib).mockResolvedValue([
      { ...RECORD, artist: 'Somebody Else', title: 'Other Words' },
    ])
    await separate(song)
    expect(wentOut()).not.toHaveProperty('lyrics_lines')
    expect(await loadLyricsFromDb(song)).toBeNull()
  })

  it('sends none that have word times already', async () => {
    const song = newSong()
    const text = '[00:01.00] Fusgul [00:02.00] bo'
    await saveLyricsToDb(song, stored(text, { format: 'lrc' }))
    await separate(song)
    expect(wentOut()).not.toHaveProperty('lyrics_lines')
  })

  it('leaves a song alone whose words have times beside the text', async () => {
    const song = newSong()
    await saveLyricsToDb(
      song,
      stored('[00:01.00] Fusgul bo', {
        format: 'lrc',
        wordTimings: { 0: [1, 2] },
      }),
    )
    await separate(song)
    expect(processAudio).toHaveBeenCalledTimes(1)
    expect(wentOut()).not.toHaveProperty('lyrics_lines')
  })

  it('separates the song without lyrics when looking them up breaks', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.mocked(askLrclib).mockRejectedValue(new Error('no answer'))
    await separate(newSong())
    expect(processAudio).toHaveBeenCalledTimes(1)
    expect(wentOut()).not.toHaveProperty('lyrics_lines')
  })

  it('sends none with the switch off, and looks nothing up', async () => {
    features.on = false
    const song = newSong()
    vi.mocked(askLrclib).mockResolvedValue([RECORD])
    await separate(song)
    expect(processAudio).toHaveBeenCalledTimes(1)
    expect(wentOut()).not.toHaveProperty('lyrics_lines')
    expect(askLrclib).not.toHaveBeenCalled()
  })

  // The fetch of a saved song again (the HQ split) goes this way as well, with
  // whatever its singer made of the lyrics.
  it('looks nothing up, and saves nothing, when the saved lyrics cannot be read', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const song = newSong()
    await saveLyricsToDb(song, stored())
    vi.mocked(askLrclib).mockResolvedValue([RECORD])
    const repo = (await getDb()).getRepository('uvrSessionLyrics')
    vi.spyOn(repo, 'findAll').mockRejectedValueOnce(new Error('busy'))
    await separate(song)
    expect(processAudio).toHaveBeenCalledTimes(1)
    expect(wentOut()).not.toHaveProperty('lyrics_lines')
    expect(askLrclib).not.toHaveBeenCalled()
    expect(await loadLyricsFromDb(song)).toMatchObject(stored())
  })

  it('leaves lyrics alone that were saved while it was looked up, and sends those', async () => {
    const song = newSong()
    const own = stored('Mi tra bo', { activeVersionKind: 'edited' })
    vi.mocked(askLrclib).mockImplementation(async () => {
      await saveLyricsToDb(song, own)
      return [RECORD]
    })
    await separate(song)
    expect(wentOut()?.lyrics_lines).toEqual([WORDS[1]])
    expect(await loadLyricsFromDb(song)).toMatchObject(own)
  })

  it('sends and keeps nothing of a song that was deleted while it was looked up', async () => {
    const song = newSong()
    vi.mocked(askLrclib).mockImplementation(async () => {
      saveAllUvrSessions([])
      return Promise.resolve([RECORD])
    })
    await separate(song)
    expect(processAudio).not.toHaveBeenCalled()
    expect(await loadLyricsFromDb(song)).toBeNull()
  })

  it('sends nothing of a song that was cancelled while it was looked up', async () => {
    const song = newSong()
    vi.mocked(askLrclib).mockImplementation(async () => {
      cancelUvrSession(song, false)
      return Promise.resolve([RECORD])
    })
    await separate(song)
    expect(processAudio).not.toHaveBeenCalled()
  })

  it('stops looking when its caller stops the song', async () => {
    const stop = new AbortController()
    vi.mocked(askLrclib).mockReturnValue(new Promise(() => {}))
    const run = separate(newSong(), undefined, stop.signal)
    await vi.waitFor(() => expect(askLrclib).toHaveBeenCalled())
    stop.abort()
    // Long before the eight seconds are over, which this test has not got.
    await expect(run).rejects.toThrow('Processing cancelled')
    expect(processAudio).not.toHaveBeenCalled()
  })

  it('waits no longer when the tags of the file cannot be read to the end', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      vi.mocked(readAudioTags).mockReturnValueOnce(new Promise(() => {}))
      const run = separate(newSong())
      await vi.waitFor(() => expect(readAudioTags).toHaveBeenCalled())
      await vi.advanceTimersByTimeAsync(8_000)
      await run
      expect(processAudio).toHaveBeenCalledTimes(1)
      expect(wentOut()).not.toHaveProperty('lyrics_lines')
    } finally {
      vi.useRealTimers()
    }
  })

  it('separates the song without lyrics when LRCLIB takes too long', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const song = newSong()
      vi.mocked(askLrclib).mockImplementation(
        (_question, signal) =>
          new Promise((resolve) => {
            signal?.addEventListener('abort', () => resolve([RECORD]))
          }),
      )
      const run = separate(song)
      await vi.waitFor(() => expect(askLrclib).toHaveBeenCalled())
      expect(processAudio).not.toHaveBeenCalled()
      await vi.advanceTimersByTimeAsync(8_000)
      await run
      expect(processAudio).toHaveBeenCalledTimes(1)
      expect(wentOut()).not.toHaveProperty('lyrics_lines')
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('the times that come back', () => {
  it('are on top of the lyrics when the song is done, the old ones beside them', async () => {
    const song = newSong()
    await saveLyricsToDb(song, stored(TEXT, { fontSize: 2 }))
    let atTheEnd: LyricsData | null = null
    onComplete.mockImplementation(async () => {
      atTheEnd = await loadLyricsFromDb(song)
    })
    await separate(song, TIMES)
    expect(atTheEnd).toMatchObject({
      text: [
        '[00:01.00] Fusgul [00:02.00] bo [00:03.00] de [00:04.00] kamitra',
        '[00:06.00] Mi [00:07.00] tra [00:08.00] bo',
      ].join('\n'),
      format: 'lrc',
      filename: 'song.lrc',
      fontSize: 2,
      originalText: TEXT,
      activeVersionKind: 'word-times',
      wordTimings: { 0: [1, 2, 3, 4], 1: [6, 7, 8] },
      versions: [
        { kind: 'imported', text: TEXT },
        {
          kind: 'word-times',
          wordEndTimings: { 0: [1.5, 2.5, 3.5, 4.5], 1: [6.5, 7.5, 8.5] },
        },
      ],
    })
  })

  it('go beside what the singer made of the lyrics meanwhile, not over it', async () => {
    const song = newSong()
    const edited = '[00:01.20] Fusgul bo de kamitra\n[00:06.10] Mi tra bo'
    await saveLyricsToDb(
      song,
      stored(edited, {
        format: 'lrc',
        versions: [
          { kind: 'imported', text: TEXT, createdAt: 1 },
          { kind: 'edited', text: edited, createdAt: 2 },
        ],
        activeVersionKind: 'edited',
      }),
    )
    await separate(song, TIMES)
    const now = await loadLyricsFromDb(song)
    expect(now?.text).toBe(edited)
    expect(now?.activeVersionKind).toBe('edited')
    expect(now?.versions?.map((v) => v.kind)).toEqual([
      'imported',
      'word-times',
      'edited',
    ])
  })

  it('leave repeats marked on the lines where they are', async () => {
    const song = newSong()
    const blocks = [{ id: 'a', lineIndices: [0] }]
    await saveLyricsToDb(song, stored(TEXT, { blocks }))
    await separate(song, TIMES)
    const now = await loadLyricsFromDb(song)
    expect(now?.blocks).toEqual(blocks)
    expect(now?.activeVersionKind).toBe('imported')
  })

  it('change nothing when the lyrics are other ones by now', async () => {
    const song = newSong()
    await saveLyricsToDb(song, stored('Other words\nthan those'))
    const before = await loadLyricsFromDb(song)
    await separate(song, TIMES)
    expect(await loadLyricsFromDb(song)).toEqual(before)
  })

  it('never cost the song: it is done even when they cannot be stored', async () => {
    const song = newSong()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(store, 'changeLyricsInDb').mockRejectedValue(new Error('full'))
    await separate(song, TIMES)
    expect(onComplete).toHaveBeenCalledTimes(1)
  })
})
