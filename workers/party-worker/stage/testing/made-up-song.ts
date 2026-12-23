// ============================================================
// A made-up song file for the tests, in the app's own container
// ============================================================

import type { PortablePartId, PortablePartInfo, } from '@/lib/portable/portable-bundle'
import { encodePrep } from '@/lib/portable/portable-bundle'
import { buildContainerBlob } from '@/lib/portable/portable-container'

export type SongPart = [PortablePartId, Uint8Array, string]

export const bytes = (length: number, fill: number) =>
  new Uint8Array(length).fill(fill)

/** A song file as the app writes it, out of made-up parts. */
export function songFile(
  parts: SongPart[],
  length: { durationSec?: number } = { durationSec: 200 },
): Blob {
  return buildContainerBlob({
    manifest: {
      format: 'mercurypitch-song',
      version: 1,
      song: {
        fileHash: 'a-made-up-fingerprint',
        title: 'Made up song.mp3',
        ...length,
        quality: 'portable-192',
      },
      parts: parts.map(
        ([id, data, mime]): PortablePartInfo => ({
          id,
          bytes: data.byteLength,
          sha256: 'unchecked',
          mime,
        }),
      ),
    },
    parts: new Map(parts.map(([id, data]) => [id, data])),
  })
}

export const VOCAL: SongPart = ['stem:vocal', bytes(300, 1), 'audio/mp4']
export const BACKING: SongPart = [
  'stem:instrumental',
  bytes(500, 2),
  'audio/mp4',
]
export const PREP: SongPart = [
  'prep',
  encodePrep({
    version: 1,
    lyrics: {
      text: '[00:01.00]As imported',
      format: 'lrc',
      filename: 'song.lrc',
      activeVersionKind: 'edited',
      versions: [
        { kind: 'imported', text: '[00:01.00]As imported', createdAt: 1 },
        { kind: 'edited', text: '[00:02.00]As corrected', createdAt: 2 },
      ],
    },
    transcription: null,
    pitchAnalysis: {
      mergedNotes: [{ midi: 40, startSec: 0, endSec: 1 }],
      segmentedNotes: [{ midi: 60, startSec: 2, endSec: 3 }],
      pitchHistory: [],
    },
    fingerprint: null,
  }),
  'application/json',
]
