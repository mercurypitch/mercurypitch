// One song played through: the count, the notes, the pause, the end.
import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FakeAudio } from './fake-audio'
import { handsSong } from './made-up-song'
import type { RoomRun } from './room-run'
import { createRoomRun } from './room-run'
import type { RoomScore } from './room-score'
import { roomScore } from './room-score'

const both = { askedOf: ['right', 'left'], heard: ['right', 'left', 'kit'] }

let audio: FakeAudio
let ended: number
let close: () => void

function open(score: RoomScore, atBeat?: number): RoomRun {
  return createRoot((dispose) => {
    close = dispose
    const run = createRoomRun({
      lease: null,
      onEnd: () => (ended += 1),
      createContext: () => audio as unknown as AudioContext,
    })
    run.load(score, atBeat)
    return run
  })
}

const pass = (ms: number): Promise<unknown> => vi.advanceTimersByTimeAsync(ms)
const clicks = (): number[] =>
  audio.started
    .filter(({ pitch }) => pitch === 1320 || pitch === 880)
    .map(({ at }) => at)

beforeEach(() => {
  vi.useFakeTimers()
  audio = new FakeAudio()
  ended = 0
})

afterEach(() => {
  close()
  vi.useRealTimers()
})

describe('a run', () => {
  it('counts one bar of the song at its own beat, then plays', async () => {
    const run = open(roomScore(handsSong(), both))
    void run.play()
    await pass(10)
    expect(run.phase()).toBe('counting')
    expect(run.count()).toBe(4)

    // Four crotchets at 120: a click every half second.
    await pass(1200)
    expect(run.count()).toBe(2)
    const apart = clicks()
      .slice(1)
      .map((at, index) => at - clicks()[index]!)
    expect(apart).toHaveLength(3)
    for (const gap of apart) expect(gap).toBeCloseTo(0.5, 5)

    await pass(900)
    expect(run.phase()).toBe('playing')
    expect(run.count()).toBeNull()
    await pass(1000)
    expect(run.beat()).toBeGreaterThan(1.8)
    expect(run.beat()).toBeLessThan(2.4)
  })

  it('counts at the speed it will play, and in the bar the song is in', async () => {
    const waltz = handsSong({
      timeSignatures: [{ beat: 0, numerator: 3, denominator: 4 }],
    })
    const run = open(roomScore(waltz, both))
    run.setSpeed(0.5)
    void run.play()
    await pass(10)

    expect(run.count()).toBe(3)
    expect(clicks()).toHaveLength(3)
    expect(clicks()[1]! - clicks()[0]!).toBeCloseTo(1, 5)
  })

  it('pauses where it is and goes on from there', async () => {
    const run = open(roomScore(handsSong(), both))
    void run.play()
    await pass(3100)
    run.pause()
    const at = run.beat()
    await pass(5000)
    expect(run.phase()).toBe('paused')
    expect(run.beat()).toBe(at)

    void run.play()
    await pass(2100)
    expect(run.phase()).toBe('playing')
    expect(run.beat()).toBeGreaterThanOrEqual(at)
    expect(run.beat()).toBeLessThan(at + 0.5)
  })

  it('never starts when it is paused during the count', async () => {
    const run = open(roomScore(handsSong(), both))
    void run.play()
    await pass(600)
    run.pause()
    await pass(4000)

    expect(run.phase()).toBe('paused')
    expect(run.count()).toBeNull()
    expect(run.beat()).toBe(0)
  })

  it('keeps its place when the speed changes', async () => {
    const run = open(roomScore(handsSong(), both))
    void run.play()
    await pass(4100)
    const at = run.beat()
    run.setSpeed(0.5)
    expect(run.beat()).toBeCloseTo(at, 2)
    await pass(1000)
    // A second is two beats as written, and one at half speed.
    expect(run.beat() - at).toBeCloseTo(1, 1)
  })

  it('ends once, after the last note, and starts again from the top', async () => {
    const run = open(roomScore(handsSong(), both))
    void run.play(28)
    await pass(2000 + 2000 + 1000)
    expect(run.phase()).toBe('over')
    expect(ended).toBe(1)

    void run.play()
    await pass(2200)
    expect(run.phase()).toBe('playing')
    expect(run.beat()).toBeLessThan(1)
  })

  it('stops where it is told, which is no end of the song', async () => {
    const run = open(roomScore(handsSong(), both))
    void run.play(8)
    await pass(3100)
    run.stop()

    expect(run.phase()).toBe('over')
    expect(run.beat()).toBeGreaterThan(8)
    expect(ended).toBe(0)
  })

  it('opens a song that was left in the middle paused there', () => {
    const run = open(roomScore(handsSong(), both), 12)

    expect(run.phase()).toBe('paused')
    expect(run.beat()).toBe(12)
  })

  it('says so when the phone gives it no sound', async () => {
    audio.resume = () => Promise.reject(new Error('refused'))
    const run = open(roomScore(handsSong(), both))
    await run.play()

    expect(run.silent()).toBe(true)
    expect(run.phase()).toBe('ready')
  })

  it('sounds again after the app was left, before it plays', async () => {
    const run = open(roomScore(handsSong(), both))
    void run.play()
    await pass(3000)
    run.prepareToSuspend()
    const own = audio.gains[0]!.gain
    expect(own.value).toBe(0)
    await run.wake()
    expect(run.phase()).toBe('paused')
    expect(own.value).toBe(1)
  })
})
