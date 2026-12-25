// What was heard, against what was asked for: the right note in time lands,
// a wrong or a late one does not, and a chord lands or is missed whole.
import { beforeEach, describe, expect, it } from 'vitest'
import type { MidiSong, MidiSongNote } from '@/lib/midi-song'
import { handsSong } from '../run/made-up-song'
import type { RoomScore, ScoreNote } from '../run/room-score'
import { roomScore } from '../run/room-score'
import type { RunLedger } from '../run/run-ledger'
import { createRunLedger } from '../run/run-ledger'
import type { RunMarker } from '../run/run-marker'
import { createMadeUpEar } from './made-up-ear'
import { createMicMarks } from './mic-marks'

/** 120 to the minute: a beat is half a second. */
const BEAT_S = 0.5
const FRAME_S = 1 / 60
let ear: ReturnType<typeof createMadeUpEar>
let open: boolean
let delay: number
let within: ((notes: readonly ScoreNote[]) => readonly ScoreNote[]) | undefined
let flashed: string[]
let ledger: RunLedger
let marks: RunMarker
let score: RoomScore

const right = (song: MidiSong = handsSong()): RoomScore =>
  roomScore(song, { askedOf: ['right'], heard: [] })

/** The song goes from one beat to another at `speed`. */
function pass(from: number, to: number, speed = 1): void {
  const beats = (FRAME_S / BEAT_S) * speed
  for (let beat = from; beat < to; beat += beats) {
    marks.frame(beat, speed)
    ear.pass(FRAME_S)
  }
}

/** The player's strikes, by the beat they fall on. */
function strikes(keys: Record<number, number>, from = 0, speed = 1): void {
  for (const [beat, midi] of Object.entries(keys))
    ear.strike(ear.now() + ((Number(beat) - from) * BEAT_S) / speed, midi)
}

beforeEach(() => {
  ear = createMadeUpEar()
  open = true
  delay = 0
  within = undefined
  flashed = []
  ledger = createRunLedger()
  marks = createMicMarks({
    ear: () => (open ? ear : null),
    ledger,
    delay: () => delay,
    within: (notes) => within?.(notes) ?? notes,
    onHeard: (notes) => flashed.push(...notes.map(({ id }) => id)),
  })
  score = right()
  marks.begin(score, 0)
})

describe('what the microphone hears', () => {
  it('lands the notes played in time, a little late as a player is', () => {
    strikes({ 0.1: 72, 1.1: 74, 2: 76, 3.15: 77 })
    pass(0, 5)
    expect(ledger.landed()).toBe(4)
    expect(ledger.played()).toBe(true)
  })

  it('lands the first note struck just before the song, and no warming up', () => {
    // The count goes by, and the first frame comes a moment into the song.
    ear.strike(ear.now() + 0.4, 72)
    ear.pass(0.51)
    pass(0.02, 2)
    expect(ledger.markOf('right/0')).toBe('landed')
    ledger.clear()
    ear.strike(ear.now() + 0.1, 72)
    ear.pass(0.6)
    marks.begin(score, 0)
    pass(0.02, 2)
    expect(ledger.markOf('right/0')).toBe('missed')
  })

  it('takes a strike for one note alone, though the speed changes under it', () => {
    // The same key twice, half a beat apart, and struck once.
    const song = handsSong()
    const [hand, ...others] = song.tracks
    const notes: MidiSongNote[] = [0, 0.5].map((startBeat) => ({
      midi: 72,
      startBeat,
      duration: 0.4,
      velocity: 90,
    }))
    score = right({
      ...song,
      tracks: [{ ...hand!, notes } as typeof hand & object, ...others],
    })
    marks.begin(score, 0)
    strikes({ 0.1: 72 })
    pass(0, 0.3)
    pass(0.3, 3, 0.75)
    expect(ledger.landed()).toBeLessThanOrEqual(1)
  })

  it('flashes a note as it is heard, before it is counted', () => {
    strikes({ 0.1: 72 })
    pass(0, 0.5)
    expect(flashed).toEqual(['right/0'])
    expect(ledger.landed()).toBe(0)
  })

  it('misses a wrong note, and one played long after', () => {
    strikes({ 0.1: 73, 1.9: 74 })
    pass(0, 2.8)
    expect(ledger.landed()).toBe(0)
    expect(ledger.markOf('right/0')).toBe('missed')
    expect(ledger.markOf('right/1')).toBe('missed')
  })

  it('takes the octave above for the note, as a low string sounds', () => {
    strikes({ 0.1: 84 })
    pass(0, 1)
    expect(ledger.markOf('right/0')).toBe('landed')
  })

  it('knows the same note struck again from one that rings on', () => {
    const notes: MidiSongNote[] = [0, 1, 2].map((startBeat) => ({
      midi: 60,
      startBeat,
      duration: 1,
      velocity: 90,
    }))
    const song = handsSong()
    const [hand, ...others] = song.tracks
    score = right({
      ...song,
      tracks: [{ ...hand!, notes } as typeof hand & object, ...others],
    })
    marks.begin(score, 0)
    strikes({ 0.1: 60, 2.1: 60 })
    pass(0, 4)
    expect(ledger.notes().map(({ landed }) => landed)).toEqual([
      true,
      false,
      true,
    ])
  })

  describe('a chord', () => {
    const [C, F] = [
      [60, 64, 67],
      [60, 65, 69],
    ]
    const ask = (...chords: number[][]): void => {
      const notes: MidiSongNote[] = chords.flatMap((chord, startBeat) =>
        chord.map((midi) => ({ midi, startBeat, duration: 1, velocity: 90 })),
      )
      const song = handsSong()
      const [hand, ...others] = song.tracks
      score = right({
        ...song,
        tracks: [{ ...hand!, notes } as typeof hand & object, ...others],
      })
      marks.begin(score, 0)
    }
    const strum = (beat: number, chord: readonly number[]): void =>
      ear.strike(ear.now() + beat * BEAT_S, ...chord)

    it('lands with all its notes when it rings after a strum', () => {
      ask(C!, F!)
      strum(0.1, C!)
      strum(1.1, F!)
      pass(0, 2.6)
      expect(ledger.landed()).toBe(6)
      expect(flashed).toHaveLength(6)
    })

    it('is missed whole when another one rings', () => {
      ask(C!)
      strum(0.1, [61, 66, 70])
      pass(0, 2)
      expect(ledger.notes().map(({ landed }) => landed)).toEqual([
        false,
        false,
        false,
      ])
    })

    it('is not landed twice by one strum that rings on', () => {
      ask(C!, C!)
      strum(0.1, C!)
      pass(0, 3)
      expect(ledger.landed()).toBe(3)
      expect(ledger.notes()).toHaveLength(6)
    })
  })

  it('is asked only about the notes it can answer for', () => {
    within = (notes) => notes.filter(({ midi }) => midi === 74)
    marks.begin(score, 0)
    pass(0, 5)
    expect(ledger.notes()).toEqual([{ beat: 1, landed: false }])
  })

  it('takes the measured delay off what it heard', () => {
    delay = 0.3
    marks.begin(score, 0)
    // Half a second after its beat, of which the phone is to blame for 0.3.
    strikes({ 1: 72 })
    pass(0, 1.9)
    expect(ledger.markOf('right/0')).toBe('landed')
  })

  it('keeps time at half the speed', () => {
    strikes({ 0.1: 72, 1.1: 74, 2.1: 76 }, 0, 0.5)
    pass(0, 3.5, 0.5)
    expect(ledger.landed()).toBe(3)
  })
})

describe('a run that is not played through', () => {
  it('leaves out what was open when it paused', () => {
    pass(0, 1.1)
    marks.rest(1.1)
    expect(ledger.notes()).toEqual([{ beat: 0, landed: false }])
  })

  it('marks from the bar it is taken up at', () => {
    marks.rest(1)
    marks.begin(score, 4)
    strikes({ 4.1: 72 }, 4)
    pass(4, 5)
    expect(ledger.notes()).toEqual([{ beat: 4, landed: true }])
  })

  it('marks nothing without a microphone, and from then on with one', () => {
    open = false
    pass(0, 2.5)
    expect(ledger.notes()).toEqual([])
    open = true
    strikes({ 3.1: 77 }, 2.5)
    pass(2.5, 4)
    expect(ledger.notes()).toEqual([{ beat: 3, landed: true }])
  })

  it('counts the last note when the song runs out', () => {
    const last = score.asked.at(-1)!
    marks.begin(score, last.startBeat)
    strikes({ [last.startBeat + 0.1]: last.midi }, last.startBeat)
    pass(last.startBeat, score.totalBeats)
    marks.finish(score.totalBeats, 1)
    expect(ledger.markOf(last.id)).toBe('landed')
  })
})
