// What a room opens, what it leaves shut and why.
import { describe, expect, it, vi } from 'vitest'
import type { MidiSong } from '@/lib/midi-song'
import { bandSong } from '../run/made-up-song'
import { READ_TIMEOUT_MS, readInWorker } from './read-in-worker'
import type { SongFileProblem } from './song-file'
import { MAX_SONG_FILE_BYTES, readSongFile, refusal, SongFileError, } from './song-file'

let tab: MidiSong | Error = bandSong()
vi.mock('@/lib/tab/gp-import', () => {
  class NoPlayableTracksError extends Error {}
  return {
    NoPlayableTracksError,
    parseGuitarProFile: () =>
      tab instanceof Error
        ? Promise.reject(tab)
        : Promise.resolve({ song: tab, name: 'Made up' }),
  }
})

const file = (name: string, bytes: BlobPart = 'x'): File =>
  new File([bytes], name)

const problemOf = async (reading: Promise<unknown>): Promise<unknown> => {
  const error: unknown = await reading.then(
    () => null,
    (reason: unknown) => reason,
  )
  return error instanceof SongFileError ? error.problem : error
}

/** One bar of four notes, as a MIDI file writes it. */
function midiFile(notes = [60, 62, 64, 65]): File {
  const bytes = [...[0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96]]
  const track: number[] = []
  for (const midi of notes) track.push(0, 0x90, midi, 90, 96, 0x80, midi, 0)
  track.push(0, 0xff, 0x2f, 0)
  bytes.push(0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, track.length, ...track)
  return file('Kitchen Light.mid', new Uint8Array(bytes))
}

describe('what a room opens', () => {
  it.each([
    ['guitar', 'riff.gp5', null],
    ['guitar', 'RIFF.GPX', null],
    ['piano', 'riff.gp', null],
    ['piano', 'tune.MID', null],
    ['guitar', 'tune.mid', { why: 'other-kind', kind: 'midi' }],
    ['piano', 'sheet.musicxml', { why: 'other-kind', kind: 'musicxml' }],
    ['piano', 'holiday.mp4', { why: 'other-kind', kind: 'other' }],
    ['guitar', 'no extension', { why: 'other-kind', kind: 'other' }],
  ] as ['guitar' | 'piano', string, SongFileProblem | null][])(
    '%s: %s',
    (room, name, problem) => {
      expect(refusal(room, file(name))).toEqual(problem)
    },
  )

  it('is no file of a size no song has', () => {
    const huge = file('riff.gp')
    Object.defineProperty(huge, 'size', { value: MAX_SONG_FILE_BYTES + 1 })
    expect(refusal('guitar', huge)).toEqual({ why: 'too-big' })
  })
})

describe('a file that was read', () => {
  it('is a song, its bars and its parts', async () => {
    const read = await readSongFile('piano', midiFile())
    expect(read).toMatchObject({ name: 'Kitchen Light', parts: 1, bars: 1 })
    expect(read.song.tracks[0]!.notes).toHaveLength(4)
    expect(read.sourceKey).toMatch(/^file:[0-9a-f]{64}$/u)
  })

  it('is the same song when it is opened again', async () => {
    const first = await readSongFile('piano', midiFile())
    const again = await readSongFile('piano', midiFile())
    const other = await readSongFile('piano', midiFile([60, 62, 64, 67]))
    expect(again.sourceKey).toBe(first.sourceKey)
    expect(other.sourceKey).not.toBe(first.sourceKey)
  })

  it('stays shut when it broke off, or holds nothing', async () => {
    expect(
      await problemOf(readSongFile('piano', file('a.mid', 'junk'))),
    ).toEqual({ why: 'damaged' })
    expect(await problemOf(readSongFile('piano', midiFile([])))).toEqual({
      why: 'no-notes',
    })
  })

  it('needs a part on strings in the Guitar room alone', async () => {
    const flute = bandSong().tracks.filter(({ id }) => id === 'flute')
    tab = { ...bandSong(), tracks: flute }
    expect(await problemOf(readSongFile('guitar', file('a.gp')))).toEqual({
      why: 'no-strings',
    })
    expect((await readSongFile('piano', file('a.gp'))).name).toBe('Made up')
    tab = new Error('unexpected end')
    expect(await problemOf(readSongFile('guitar', file('a.gp')))).toEqual({
      why: 'damaged',
    })
    tab = bandSong()
  })
})

describe('reading beside the thread that draws', () => {
  const fake = () => {
    const worker = {
      onmessage: null as ((event: MessageEvent) => void) | null,
      onerror: null as (() => void) | null,
      postMessage: vi.fn(),
      terminate: vi.fn(),
    }
    return { worker, createWorker: () => worker as unknown as Worker }
  }

  it('gives the answer and lets the Worker go', async () => {
    const { worker, createWorker } = fake()
    const reading = readInWorker('piano', midiFile(), { createWorker })
    worker.onmessage?.({ data: { read: { name: 'x' } } } as MessageEvent)
    expect(await reading).toEqual({ name: 'x' })
    expect(worker.terminate).toHaveBeenCalledTimes(1)
  })

  it('never starts one for a file the room does not open', async () => {
    const createWorker = vi.fn()
    const reading = readInWorker('guitar', midiFile(), { createWorker })
    expect(await problemOf(reading)).toEqual({
      why: 'other-kind',
      kind: 'midi',
    })
    expect(createWorker).not.toHaveBeenCalled()
  })

  it('gives up after its time, on a crash, and when it is stopped', async () => {
    vi.useFakeTimers()
    const slow = fake()
    const waiting = problemOf(readInWorker('piano', midiFile(), slow))
    vi.advanceTimersByTime(READ_TIMEOUT_MS)
    expect(await waiting).toEqual({ why: 'too-slow' })
    expect(slow.worker.terminate).toHaveBeenCalledTimes(1)
    vi.useRealTimers()

    const crashed = fake()
    const crash = problemOf(readInWorker('piano', midiFile(), crashed))
    crashed.worker.onerror?.()
    expect(await crash).toEqual({ why: 'damaged' })

    const stopped = fake()
    const stop = new AbortController()
    const reading = readInWorker('piano', midiFile(), {
      ...stopped,
      signal: stop.signal,
    })
    stop.abort()
    expect(await problemOf(reading)).toMatchObject({ name: 'AbortError' })
    expect(stopped.worker.terminate).toHaveBeenCalledTimes(1)
  })
})
