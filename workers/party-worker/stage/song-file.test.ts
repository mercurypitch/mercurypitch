import { describe, expect, it } from 'vitest'
import type { PortablePrep } from '@/lib/portable/portable-bundle'
import { encodePrep } from '@/lib/portable/portable-bundle'
import { prepared, readSongFile, sourceOf } from './song-file'
import type { SongPart } from './testing/made-up-song'
import { BACKING, bytes, PREP, songFile, VOCAL } from './testing/made-up-song'

const noMeasure = () => Promise.reject(new Error('not needed'))

describe('a song file', () => {
  it('gives the backing track, the chosen lyrics and the corrected melody', async () => {
    const read = await readSongFile(
      sourceOf(songFile([VOCAL, BACKING, PREP])),
      noMeasure,
    )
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
    const voice = await read.voice?.()
    expect(voice?.mime).toBe('audio/mp4')
    expect([...new Uint8Array(voice!.audio)]).toEqual([...bytes(300, 1)])
  })

  it('keeps the word ends on their lines in a song saved before rests were rows', () => {
    const text =
      '[00:10.00]Copper [00:10.50]kites\n[00:12.00]\n[00:14.00]Velvet [00:14.50]moth\n[00:20.00]Tin [00:20.50]parade'
    const { lines } = prepared(
      {
        text,
        format: 'lrc',
        activeVersionKind: 'lrc-gen',
        versions: [
          {
            kind: 'lrc-gen',
            text,
            createdAt: 1,
            wordEndTimings: { 0: [10.5, 11], 1: [14.5, 15], 2: [20.5, 21] },
          },
        ],
      },
      null,
    )
    expect(lines.map((line) => [line.text, line.wordEndsSec])).toEqual([
      ['Copper kites', [10.5, 11]],
      ['Velvet moth', [14.5, 15]],
      ['Tin parade', [20.5, 21]],
    ])
  })

  it('brings the raw pitches along, unless the notes were corrected by hand', () => {
    const note = (midi: number, startSec: number) => ({
      midi,
      noteName: '',
      startSec,
      endSec: startSec + 1,
    })
    const pitch = {
      segmentedNotes: [note(60, 2), note(62, 4)],
      mergedNotes: [note(60, 2), note(63, 4)],
    }
    expect(prepared(null, pitch).fine).toEqual(pitch.mergedNotes)
    const corrected = prepared(null, {
      ...pitch,
      editLayer: {
        manual: [],
        deleted: [{ startBeat: 3.9, endBeat: 5.1 }],
        seq: 1,
      },
    })
    expect(corrected.notes).toHaveLength(1)
    expect(corrected.fine).toEqual([])
  })

  it('measures a song that doesn’t say how long it is, and sings it by ear', async () => {
    const file = songFile([BACKING], {})
    const read = await readSongFile(
      sourceOf(file),
      async (audio) => audio.size / 10,
    )
    if (typeof read === 'string') throw new Error(read)
    expect(read.stage).toMatchObject({ duration: 50, notes: [] })
  })

  it('has no vocals when its file holds none, or says that no note was heard', async () => {
    const withNotes = (mergedNotes: object[], segmentedNotes: object[]) => {
      const prep = encodePrep({
        version: 1,
        lyrics: null,
        transcription: null,
        pitchAnalysis: { mergedNotes, segmentedNotes, pitchHistory: [] },
        fingerprint: null,
      } as unknown as PortablePrep)
      return ['prep', prep, 'application/json'] satisfies SongPart
    }
    const noVocals = async (...parts: SongPart[]) => {
      const read = await readSongFile(sourceOf(songFile(parts)), noMeasure)
      if (typeof read === 'string') throw new Error(read)
      return read.stage.noVocals ?? false
    }
    const note = { midi: 60, startSec: 2, endSec: 3 }
    expect(await noVocals(BACKING)).toBe(true)
    expect(await noVocals(VOCAL, BACKING, withNotes([], []))).toBe(true)
    // Nobody has read the vocal yet.
    expect(await noVocals(VOCAL, BACKING)).toBe(false)
    // What was read can't be read.
    const broken: SongPart = ['prep', bytes(9, 123), 'application/json']
    expect(await noVocals(BACKING, broken)).toBe(false)
    expect(await noVocals(VOCAL, BACKING, broken)).toBe(false)
    // One note.
    expect(await noVocals(VOCAL, BACKING, withNotes([], [note]))).toBe(false)
    expect(await noVocals(BACKING, withNotes([note], []))).toBe(false)
  })

  it('is refused when it is something else, cut short or without a backing', async () => {
    const good = songFile([VOCAL, BACKING])
    const read = (file: Blob) => readSongFile(sourceOf(file), noMeasure)
    expect(await read(new Blob(['a holiday photo']))).toBe('not_a_song')
    expect(await read(good.slice(0, good.size - 1))).toBe('not_a_song')
    expect(await read(songFile([VOCAL]))).toBe('no_backing')
  })
})
