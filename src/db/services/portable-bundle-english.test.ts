// ============================================================
// Why a song cannot be packed or kept, word for word
// ============================================================
//
// Every error a singer can read when a song leaves this device or lands on
// it, held to its whole English: the four reasons a song has nothing to
// send, a device with no room left with its numbers and without them, a
// part that would not save, and the few that end an import. The storage
// services are faked, so that each one can be reached; the sentences are
// the bundle service's own.
// Written before the English moved into messages, and left as it was by the
// move.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PortableBundleManifest, PortablePartInfo, } from '@/lib/portable/portable-bundle'

const MB = 1024 * 1024

const store = vi.hoisted(() => ({
  song: undefined as Record<string, unknown> | undefined,
  identity: 'hash-1' as string | null,
  /** What saving a stem answers. */
  saved: { ok: true, value: 'blob-1' } as Record<string, unknown>,
  urls: {} as Record<string, string> | null,
  recorded: true,
  room: null as { quota: number; usage: number } | null,
  rollback: vi.fn(() => Promise.resolve()),
}))

vi.mock('@/stores/uvr-store', () => ({
  getUvrSession: () => store.song,
  getUvrSessionByHash: () => undefined,
  importUvrSessionDurable: () => Promise.resolve(store.recorded),
  removeUvrSessionFromCache: () => undefined,
}))
vi.mock('@/db/services/song-identity-service', () => ({
  ensureSongIdentity: () => Promise.resolve(store.identity),
}))
vi.mock('@/db/services/uvr-service', () => ({
  deleteImportedUvrSessionDataStrict: store.rollback,
  getStemBlobStrict: () => Promise.resolve(null),
  getStemFingerprintDataStrict: () => Promise.resolve(null),
  hydrateStemUrls: () => Promise.resolve(store.urls),
  saveStemBlobDurable: () => Promise.resolve(store.saved),
  saveStemFingerprintDataStrict: () => Promise.resolve(),
  sessionStemPresence: () => Promise.resolve('absent'),
}))
vi.mock('@/db/services/lyrics-db-service', () => ({
  loadLyricsFromDbStrict: () => Promise.resolve(null),
  saveLyricsToDbStrict: () => Promise.resolve(),
}))
vi.mock('@/db/services/whisper-transcription-db-service', () => ({
  loadTranscriptionFromDbStrict: () => Promise.resolve(null),
  saveTranscriptionToDbStrict: () => Promise.resolve(),
}))
vi.mock('@/db/services/session-pitch-analysis-service', () => ({
  loadPitchAnalysisFromDbStrict: () => Promise.resolve(null),
  savePitchAnalysisToDbStrict: () => Promise.resolve(),
}))
vi.mock('@/db/durable-write', () => ({
  storageEstimate: () => Promise.resolve(store.room),
}))
// An encoder that runs to its end and hands back nothing.
vi.mock('mediabunny', () => ({
  canEncodeAudio: () => Promise.resolve(true),
  AudioBufferSource: class {
    add = (): Promise<void> => Promise.resolve()
  },
  BufferTarget: class {
    buffer = null
  },
  Mp4OutputFormat: class {
    fileExtension = '.mp4'
  },
  Output: class {
    target: unknown
    constructor(options: { target: unknown }) {
      this.target = options.target
    }
    addAudioTrack = (): void => undefined
    start = (): Promise<void> => Promise.resolve()
    finalize = (): Promise<void> => Promise.resolve()
  },
}))

import { buildPortableBundle, importPortableBundle, } from '@/db/services/portable-bundle-service'
import { sha256Hex } from '@/lib/portable/hash'
import { encodeStemToAac, StemEncodeAbortedError, StemEncodeUnsupportedError, } from '@/lib/portable/portable-audio'
import { PortablePartCorruptError } from '@/lib/portable/portable-bundle'

const BYTES = new Uint8Array([1, 2, 3])

/** What a promise was refused with: its class, and its sentence. */
async function refused(promise: Promise<unknown>): Promise<[string, string]> {
  try {
    await promise
  } catch (error) {
    if (error instanceof Error) return [error.name, error.message]
    throw error
  }
  throw new Error('nothing was refused')
}

/** Keep a song of one part, as the other device sends it. */
async function keep(id: PortablePartInfo['id']): Promise<unknown> {
  const manifest: PortableBundleManifest = {
    format: 'mercurypitch-song',
    version: 1,
    song: { fileHash: 'hash-1', title: 'Ghosts', quality: 'portable-192' },
    parts: [
      {
        id,
        bytes: BYTES.byteLength,
        sha256: await sha256Hex(BYTES.slice().buffer),
        mime: 'audio/mp4',
      },
    ],
  }
  return importPortableBundle(manifest, () => Promise.resolve(BYTES))
}

beforeEach(() => {
  store.song = { status: 'completed' }
  store.identity = 'hash-1'
  store.saved = { ok: true, value: 'blob-1' }
  store.urls = {}
  store.recorded = true
  store.room = null
  store.rollback.mockReset().mockResolvedValue(undefined)
})

describe('a song with nothing to send, word for word', () => {
  it.each([
    [
      'is not here',
      () => {
        store.song = undefined
      },
      'That song is not on this device.',
    ],
    [
      'is not ready',
      () => {
        store.song = { status: 'processing' }
      },
      'That song has not finished separating.',
    ],
    [
      'has no hash',
      () => {
        store.identity = null
      },
      'That song has no content hash, so other devices cannot recognize it.',
    ],
    ['has no stems', () => undefined, 'That song has no stored stems to send.'],
  ])('%s', async (_name, arrange, line) => {
    arrange()
    expect(await refused(buildPortableBundle('s1'))).toEqual([
      'BundleSourceError',
      line,
    ])
  })
})

describe('a part this device cannot store, word for word', () => {
  it.each([
    [
      'stem:vocal',
      { quota: 16 * MB, usage: 9.5 * MB },
      'There is no room on this device for the vocal part. This device allows 16.0 MB for the app and 9.5 MB is already used. Free some space, or remove a song you no longer need, and try again.',
    ],
    [
      'stem:instrumental',
      { quota: 16 * MB, usage: 9.5 * MB },
      'There is no room on this device for the instrumental part. This device allows 16.0 MB for the app and 9.5 MB is already used. Free some space, or remove a song you no longer need, and try again.',
    ],
    [
      'stem:vocal',
      null,
      'There is no room on this device for the vocal part. Free some space, or remove a song you no longer need, and try again.',
    ],
    [
      'stem:instrumental',
      null,
      'There is no room on this device for the instrumental part. Free some space, or remove a song you no longer need, and try again.',
    ],
  ] as const)('%s, with no room left', async (id, room, line) => {
    store.saved = { ok: false, quotaExceeded: true }
    store.room = room
    expect(await refused(keep(id))).toEqual(['StemStoreError', line])
  })

  it.each([
    [
      'stem:vocal',
      new Error('The database is closed'),
      'The vocal part could not be saved on this device (The database is closed).',
    ],
    [
      'stem:instrumental',
      new Error('The database is closed'),
      'The instrumental part could not be saved on this device (The database is closed).',
    ],
    [
      'stem:vocal',
      new Error(''),
      'The vocal part could not be saved on this device.',
    ],
    [
      'stem:instrumental',
      undefined,
      'The instrumental part could not be saved on this device.',
    ],
  ] as const)('%s, for another reason', async (id, error, line) => {
    store.saved = { ok: false, quotaExceeded: false, error }
    expect(await refused(keep(id))).toEqual(['StemStoreError', line])
  })
})

describe('a song this device could not keep, word for word', () => {
  it.each([
    [
      'no audio in it',
      'prep',
      (): void => undefined,
      'The bundle carried no audio this device could keep.',
    ],
    [
      'saved, and not there to read',
      'stem:vocal',
      (): void => {
        store.urls = null
      },
      'The song was saved but could not be read back on this device.',
    ],
    [
      'no record of it',
      'stem:vocal',
      (): void => {
        store.recorded = false
      },
      'The received session record could not be saved.',
    ],
  ] as const)('%s', async (_name, id, arrange, line) => {
    arrange()
    expect(await refused(keep(id))).toEqual(['Error', line])
  })

  it('and could not clean up after it', async () => {
    store.recorded = false
    store.rollback.mockRejectedValue(new Error('The database is closed'))
    expect(await refused(keep('stem:vocal'))).toEqual([
      'AggregateError',
      'The failed import could not be completely rolled back.',
    ])
  })
})

describe('a stem that cannot be packed or trusted, word for word', () => {
  it('says what stopped the packing', async () => {
    expect(new StemEncodeUnsupportedError().message).toBe(
      'This browser cannot encode audio, so the song cannot be shared.',
    )
    expect(new StemEncodeAbortedError().message).toBe('Packing was stopped.')

    vi.stubGlobal(
      'OfflineAudioContext',
      class {
        decodeAudioData = (): Promise<object> =>
          Promise.resolve({ length: 0, sampleRate: 48000, numberOfChannels: 1 })
      },
    )
    expect(await refused(encodeStemToAac(new ArrayBuffer(64)))).toEqual([
      'Error',
      'Encoding produced no output.',
    ])
    vi.unstubAllGlobals()
  })

  it('names the part that came broken, as the bundle names it', () => {
    expect(
      (['stem:vocal', 'stem:instrumental', 'prep'] as const).map(
        (part) => new PortablePartCorruptError(part).message,
      ),
    ).toEqual([
      'The stem:vocal part did not arrive intact.',
      'The stem:instrumental part did not arrive intact.',
      'The prep part did not arrive intact.',
    ])
  })
})
