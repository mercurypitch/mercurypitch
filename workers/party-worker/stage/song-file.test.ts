import { describe, expect, it } from 'vitest'
import type { PortablePartId, PortablePartInfo, } from '@/lib/portable/portable-bundle'
import { encodePrep } from '@/lib/portable/portable-bundle'
import { buildContainerBlob } from '@/lib/portable/portable-container'
import { readSongFile } from './song-file'

const bytes = (length: number, fill: number) =>
  new Uint8Array(length).fill(fill)

function songFile(
  parts: [PortablePartId, Uint8Array, string][],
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

const VOCAL: [PortablePartId, Uint8Array, string] = [
  'stem:vocal',
  bytes(300, 1),
  'audio/mp4',
]
const BACKING: [PortablePartId, Uint8Array, string] = [
  'stem:instrumental',
  bytes(500, 2),
  'audio/mp4',
]
const PREP: [PortablePartId, Uint8Array, string] = [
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
const noMeasure = () => Promise.reject(new Error('not needed'))

describe('a song file', () => {
  it('gives the backing track, the chosen lyrics and the corrected melody', async () => {
    const read = await readSongFile(songFile([VOCAL, BACKING, PREP]), noMeasure)
    if (typeof read === 'string') throw new Error(read)
    expect(read).toMatchObject({
      id: 'a-made-up-fingerprint',
      title: 'Made up song',
      mime: 'audio/mp4',
    })
    expect([...new Uint8Array(read.audio)]).toEqual([...bytes(500, 2)])
    const stage = JSON.stringify(read.stage)
    expect(stage).toContain('corrected')
    expect(stage).not.toContain('imported')
    expect(read.stage.notes).toHaveLength(1)
  })

  it('measures a song that doesn’t say how long it is, and sings it by ear', async () => {
    const file = songFile([BACKING], {})
    const read = await readSongFile(file, async (audio) => audio.size / 10)
    if (typeof read === 'string') throw new Error(read)
    expect(read.stage).toMatchObject({ duration: 50, notes: [] })
  })

  it('is refused when it is something else, cut short or without a backing', async () => {
    const good = songFile([VOCAL, BACKING])
    const read = (file: Blob) => readSongFile(file, noMeasure)
    expect(await read(new Blob(['a holiday photo']))).toBe('not_a_song')
    expect(await read(good.slice(0, good.size - 1))).toBe('not_a_song')
    expect(await read(songFile([VOCAL]))).toBe('no_backing')
  })
})
