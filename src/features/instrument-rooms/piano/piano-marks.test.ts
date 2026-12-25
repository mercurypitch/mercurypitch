// A key pressed in time lands its note; a wrong one, a late one and a hand
// that was not asked for do not.
import { beforeEach, describe, expect, it } from 'vitest'
import type { PianoInputState } from '@/features/piano/input/piano-input-state'
import { createPianoInputState } from '@/features/piano/input/piano-input-state'
import { createTouchPianoInputPort } from '@/features/piano/input/touch-piano-input-port'
import { handsSong } from '../run/made-up-song'
import type { RoomScore } from '../run/room-score'
import { roomScore } from '../run/room-score'
import type { RunLedger } from '../run/run-ledger'
import { createRunLedger } from '../run/run-ledger'
import type { RunMarker } from '../run/run-marker'
import { createPianoMarks } from './piano-marks'

const FRAME_MS = 16
let clock: number
let input: PianoInputState
let ledger: RunLedger
let marks: RunMarker
let score: RoomScore

/** Plays `keys` (beat to key) while the song goes from one beat to another. */
function play(keys: Record<number, number>, from: number, to: number): void {
  const touch = createTouchPianoInputPort({
    input,
    sourceId: 'test',
    now: () => clock,
  })
  const waiting = Object.entries(keys)
    .map(([beat, midi]) => ({ beat: Number(beat), midi }))
    .sort((left, right) => left.beat - right.beat)
  // 120 to the minute: a beat is half a second.
  for (let beat = from; beat <= to; beat += FRAME_MS / 500) {
    while (waiting.length > 0 && waiting[0]!.beat <= beat) {
      touch.release(1, clock)
      touch.press(1, waiting.shift()!.midi, 0.8, clock)
    }
    marks.frame(beat, 1)
    clock += FRAME_MS
  }
  touch.releaseAll(clock)
}

beforeEach(() => {
  clock = 1000
  input = createPianoInputState({ now: () => clock })
  ledger = createRunLedger()
  marks = createPianoMarks(input, ledger, () => clock)
  score = roomScore(handsSong(), { askedOf: ['right'], heard: ['right'] })
})

describe('the keys', () => {
  it('land the notes they hit in time', () => {
    marks.begin(score, 0)
    play({ 0.05: 72, 1.05: 74, 2: 76, 3.05: 77 }, 0, 5)
    expect(ledger.landed()).toBe(4)
  })

  it('land the first note pressed just before the song, and no warming up', () => {
    const touch = createTouchPianoInputPort({
      input,
      sourceId: 'test',
      now: () => clock,
    })
    const start = (earlyMs: number): void => {
      touch.releaseAll(clock)
      ledger.clear()
      touch.press(1, 72, 0.8, clock)
      clock += earlyMs
      marks.begin(score, 0)
      for (let beat = 0.03; beat < 1.5; beat += FRAME_MS / 500) {
        marks.frame(beat, 1)
        clock += FRAME_MS
      }
    }
    start(80)
    expect(ledger.markOf('right/0')).toBe('landed')
    expect(ledger.played()).toBe(true)
    start(600)
    expect(ledger.markOf('right/0')).toBe('missed')
  })

  it('miss with the wrong key', () => {
    marks.begin(score, 0)
    play({ 0.05: 73, 1.05: 74 }, 0, 3.5)
    expect(ledger.landed()).toBe(1)
    expect(ledger.markOf('right/0')).toBe('missed')
    expect(ledger.markOf('right/1')).toBe('landed')
  })

  it('decide nothing about the notes after a pause', () => {
    marks.begin(score, 0)
    play({ 0.05: 72 }, 0, 1.2)
    marks.rest(1.2)
    const decided = ledger.notes().length
    expect(decided).toBeLessThanOrEqual(2)
    marks.begin(score, 4)
    play({ 4.05: 72 }, 4, 5.8)
    expect(ledger.markOf('right/4')).toBe('landed')
    expect(ledger.markOf('right/3')).toBeUndefined()
  })

  it('close the notes still open when the song is over', () => {
    marks.begin(score, 28)
    play({}, 28, 31.9)
    marks.finish(32.5, 1)
    expect(ledger.notes()).toHaveLength(4)
    expect(ledger.landed()).toBe(0)
  })
})
