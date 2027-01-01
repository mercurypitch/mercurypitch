// ============================================================
// Strict IndexedDB readers — storage failures must propagate, never return null
// ============================================================
//
// Drive backup, P2P sync, and ZIP export read lyrics, Whisper transcriptions,
// and pitch edits via *Strict services over DexieAdapter. Without
// `throwOnError: true`, DexieRepository.findAll swallows IndexedDB errors as
// `[]`, causing buildPortableBundle to emit a "successful" backup silently
// stripped of the user's prepared song data.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import { DexieAdapter } from '@/db/adapters/dexie-adapter'
import { loadLyricsFromDbStrict, saveLyricsToDbStrict, } from '@/db/services/lyrics-db-service'
import { buildPortableBundle } from '@/db/services/portable-bundle-service'
import { hasPitchAnalysisInDbStrict, loadPitchAnalysisFromDbStrict, savePitchAnalysisToDbStrict, } from '@/db/services/session-pitch-analysis-service'
import { saveStemBlobDurable } from '@/db/services/uvr-service'
import { loadTranscriptionFromDbStrict, saveTranscriptionToDbStrict, } from '@/db/services/whisper-transcription-db-service'
import { importUvrSessionDurable, saveAllUvrSessions } from '@/stores/uvr-store'

let adapter: DexieAdapter
vi.mock('@/db', () => ({ getDb: async () => adapter }))

if (typeof Blob.prototype.arrayBuffer !== 'function') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(Blob.prototype as any).arrayBuffer = function (
    this: Blob,
  ): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const fr = new FileReader()
      fr.onload = () => resolve(fr.result as ArrayBuffer)
      fr.onerror = () => reject(fr.error)
      fr.readAsArrayBuffer(this)
    })
  }
}

function dexieTable(name: string): {
  where: (...args: unknown[]) => unknown
  toArray: () => Promise<unknown[]>
} {
  return (
    adapter as unknown as {
      db: {
        table: (n: string) => {
          where: (...args: unknown[]) => unknown
          toArray: () => Promise<unknown[]>
        }
      }
    }
  ).db.table(name)
}

beforeEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  saveAllUvrSessions([])
  adapter = new DexieAdapter()
})

afterEach(async () => {
  await adapter.destroy()
})

describe('strict IndexedDB readers propagate storage errors', () => {
  it('reads the lyrics a song had before, as an export and a sync do', async () => {
    const earlier = {
      text: 'Paper boats are leaving',
      format: 'txt' as const,
      filename: 'mine.txt',
      versions: [
        {
          kind: 'edited' as const,
          text: 'Paper boats are leaving',
          createdAt: 1,
        },
      ],
    }
    await saveLyricsToDbStrict('with-earlier', {
      text: 'Lanterns on the water',
      format: 'txt',
      filename: 'other.txt',
      earlier,
    })
    expect((await loadLyricsFromDbStrict('with-earlier'))?.earlier).toEqual(
      earlier,
    )
  })

  it('aborts buildPortableBundle instead of stripping lyrics when uvrSessionLyrics fails transiently', async () => {
    const sessionId = 'strict-bundle-song'
    await importUvrSessionDurable({
      sessionId,
      status: 'completed',
      progress: 100,
      fileHash: 'deadbeef12345678',
      audioQuality: 'portable-192',
      originalFile: { name: 'Song.m4a', size: 64, mimeType: 'audio/mp4' },
      processingMode: 'server',
      createdAt: Date.now(),
    })
    const aac = new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'audio/mp4' })
    await saveStemBlobDurable(sessionId, 'vocal', aac, 'vocal.m4a')
    await saveStemBlobDurable(sessionId, 'instrumental', aac, 'instr.m4a')
    await saveLyricsToDbStrict(sessionId, {
      text: '[00:01.00] Hello world',
      format: 'lrc',
      filename: 'Song.lrc',
    })

    vi.spyOn(dexieTable('uvrSessionLyrics'), 'where').mockImplementationOnce(
      () => {
        throw new DOMException('Transaction aborted', 'AbortError')
      },
    )

    await expect(buildPortableBundle(sessionId)).rejects.toThrow(
      /Transaction aborted/,
    )
  })

  it('propagates IndexedDB read failures across all four *Strict readers', async () => {
    const sessionId = 'strict-readers-song'
    await saveLyricsToDbStrict(sessionId, {
      text: 'Line one',
      format: 'txt',
      filename: 'lyrics.txt',
    })
    await savePitchAnalysisToDbStrict(sessionId, {
      mergedNotes: [],
      segmentedNotes: [],
      pitchHistory: [],
    })
    await saveTranscriptionToDbStrict(sessionId, [
      { timestamp: [0, 1], text: 'hello' },
    ])

    vi.spyOn(dexieTable('uvrSessionLyrics'), 'where').mockImplementationOnce(
      () => {
        throw new DOMException('IDB read failed', 'UnknownError')
      },
    )
    await expect(loadLyricsFromDbStrict(sessionId)).rejects.toThrow(
      /IDB read failed/,
    )

    vi.spyOn(
      dexieTable('offlinePitchAnalysis'),
      'where',
    ).mockImplementationOnce(() => {
      throw new DOMException('IDB pitch failed', 'UnknownError')
    })
    await expect(loadPitchAnalysisFromDbStrict(sessionId)).rejects.toThrow(
      /IDB pitch failed/,
    )

    vi.spyOn(
      dexieTable('offlinePitchAnalysis'),
      'where',
    ).mockImplementationOnce(() => {
      throw new DOMException('IDB hasPitch failed', 'UnknownError')
    })
    await expect(hasPitchAnalysisInDbStrict(sessionId)).rejects.toThrow(
      /IDB hasPitch failed/,
    )

    vi.spyOn(
      dexieTable('whisperTranscriptions'),
      'where',
    ).mockImplementationOnce(() => {
      throw new DOMException('IDB whisper failed', 'UnknownError')
    })
    await expect(loadTranscriptionFromDbStrict(sessionId)).rejects.toThrow(
      /IDB whisper failed/,
    )
  })
})
