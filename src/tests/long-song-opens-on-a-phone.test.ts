// A long song's saved parts open on a phone, in both rooms that play them together.
// ============================================================
//
// Six uncompressed parts take about 60 MB a minute, so a phone's 256 MB ceiling
// refused every song over about four minutes, although both rooms play stored
// files from the disk. The sizes here are the real ones; the files are empty.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getDb } from '@/db'
import type { UvrSessionRecord, UvrStemBlob, UvrStemType } from '@/db/entities'
import { resetStemRowMigrationsForTests, stemRowMigrationsSettled, } from '@/db/services/uvr-stem-migration'
import { createUvrGuitarNightSongPort } from '@/features/guitar-night/uvr-song-port'
import { DRUM_PLAY_ALONG_POLICY } from '@/features/play-along/song-port'
import { createUvrPlayAlongSongPort } from '@/features/play-along/uvr-song-port'
import { encodedAudioBudgetBytes } from '@/lib/audio-memory-budget'

const SONG = 'twelve-minutes'
const PARTS: readonly UvrStemType[] = [
  'vocal',
  'instrumental',
  'drums',
  'bass',
  'guitar',
  'piano',
  'other',
]
/** Twelve minutes of 16-bit stereo, the longest song we separate. */
const PART_BYTES = 12 * 60 * 44_100 * 4

async function saveParts(data: () => ArrayBuffer | Blob): Promise<void> {
  const db = await getDb()
  await db.getRepository<UvrSessionRecord>('uvrSessions').create({
    appSessionId: SONG,
    userId: 'local-user',
    status: 'completed',
    progress: 100,
    originalFileName: 'long.mp3',
    originalFileSize: 100,
    originalFileType: 'audio/mpeg',
    processingMode: 'server',
    appCreatedAt: 1,
  } as Omit<UvrSessionRecord, 'id' | 'createdAt' | 'updatedAt'>)
  for (const stemType of PARTS) {
    await db.getRepository<UvrStemBlob>('uvrStemBlobs').create({
      sessionId: SONG,
      stemType,
      mimeType: 'audio/wav',
      data: data(),
      size: PART_BYTES,
      fileName: `${stemType}.wav`,
    })
  }
}

async function openInGuitarNight() {
  const port = createUvrGuitarNightSongPort()
  await port.initialize()
  return port.openSession(SONG, new AbortController().signal)
}

async function openInDrumNight() {
  const port = createUvrPlayAlongSongPort(DRUM_PLAY_ALONG_POLICY)
  await port.initialize()
  const signal = new AbortController().signal
  const opened = await port.openSession(SONG, signal)
  return opened.ok ? opened.lease.load({ signal }) : opened
}

beforeEach(async () => {
  resetStemRowMigrationsForTests()
  const db = await getDb()
  for (const name of ['uvrSessions', 'uvrStemBlobs'] as const) {
    const rows = db.getRepository<UvrSessionRecord | UvrStemBlob>(name)
    for (const row of await rows.findAll({})) await rows.delete(row.id)
  }
  // A phone, whichever way it is held: audio-memory-budget.test.ts has both.
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.startsWith('(max-width: 768px)'),
  }))
  vi.stubGlobal(
    'URL',
    Object.assign(URL, {
      createObjectURL: () => 'blob:part',
      revokeObjectURL: () => undefined,
    }),
  )
  return async () => {
    await stemRowMigrationsSettled()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

describe('a twelve-minute song on a phone', () => {
  it.each([
    ['Guitar Night', openInGuitarNight, 6],
    ['Drum Night', openInDrumNight, 3],
  ] as const)('opens its stored parts in %s', async (_room, open, parts) => {
    await saveParts(() => new Blob(['RIFF'], { type: 'audio/wav' }))
    expect(PART_BYTES * parts).toBeGreaterThan(encodedAudioBudgetBytes())

    const result = await open()

    expect(result).toMatchObject({ ok: true })
    if (!result.ok) return
    expect(result.lease.stems).toHaveLength(parts)
    // What lets a room play it from the disk instead of loading it whole.
    expect(result.lease.stems.every((stem) => stem.blob instanceof Blob)).toBe(
      true,
    )
    result.lease.release()
  })

  it.each([
    ['Guitar Night', openInGuitarNight, 6],
    ['Drum Night', openInDrumNight, 3],
  ] as const)(
    'opens parts saved as plain bytes by an older version at the first try in %s',
    async (_room, open, parts) => {
      await saveParts(() => new ArrayBuffer(8))

      const result = await open()

      expect(result).toMatchObject({ ok: true })
      if (!result.ok) return
      expect(result.lease.stems).toHaveLength(parts)
      result.lease.release()
    },
  )

  it('still stops where the browser keeps only plain bytes, which load whole', async () => {
    await saveParts(() => new ArrayBuffer(8))
    // Safari's private window: the store refuses the file.
    const put = IDBObjectStore.prototype.put
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
      this: IDBObjectStore,
      value: unknown,
      key?: IDBValidKey,
    ) {
      if ((value as Partial<UvrStemBlob>).data instanceof Blob)
        throw new DOMException('Error preparing Blob', 'UnknownError')
      return put.call(this, value, key)
    })

    await expect(openInGuitarNight()).resolves.toMatchObject({
      ok: false,
      code: 'encoded-budget',
      budgetBytes: 256 * 1024 * 1024,
    })
  })
})
