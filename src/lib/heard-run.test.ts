// ============================================================
// Heard run: judged at the delay its microphone runs
// ============================================================

import { describe, expect, it } from 'vitest'
import type { HeardFrame } from './heard-run'
import { createHeardRun, USUAL_MIC_DELAY_SEC } from './heard-run'
import { computeScore } from './mic-scoring'

const FPS = 30
const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

/** A verse of eight short lines: five notes of 0.3 s, and a breath. */
const MELODY: { from: number; to: number; midi: number }[] = []
for (let line = 0; line < 8; line++) {
  for (let note = 0; note < 5; note++) {
    const from = 2 + line * 2.4 + note * 0.3
    MELODY.push({
      from,
      to: from + 0.3,
      midi: 60 + [0, 4, 7, 5, 2, 9, 11, 3][(line * 3 + note * 2) % 8],
    })
  }
}
const END = 22

const songAt = (time: number): number => {
  const note = MELODY.find((n) => time >= n.from && time < n.to)
  return note === undefined ? 0 : hz(note.midi)
}

/** The verse as the mixer hears it: a singer `late` seconds behind the song. */
function sung(
  late: number,
  sing: (time: number) => number = songAt,
  shift = 0,
): HeardFrame[] {
  return Array.from({ length: END * FPS }, (_, i) => {
    const time = i / FPS
    return {
      time,
      ref: songAt(time),
      mic: sing(time - late) * 2 ** (shift / 12),
    }
  })
}

const pushAll = (frames: HeardFrame[], delay = 0) => {
  const run = createHeardRun({ toleranceCents: 50 })
  const points = frames.flatMap((frame) => run.push(frame, delay) ?? [])
  return { run, points }
}

describe('a run heard late', () => {
  it('costs a singer who is never off a note, until it is judged at its delay', () => {
    const { run, points } = pushAll(sung(0.2))
    expect(computeScore(points).accuracyPct).toBeLessThan(70)

    const delay = run.fitDelay(0, END)
    expect(delay).toBeCloseTo(0.2, 1)
    expect(computeScore(run.rejudge(delay)).accuracyPct).toBeGreaterThan(97)
    const { notesTotal, notesHit } = run.noteStats()
    expect(notesHit).toBe(notesTotal)
    expect(notesTotal).toBeGreaterThan(30)
  })

  it.each([0, 0.05, 0.1, 0.3, 0.42])('finds a delay of %s s', (late) => {
    const { run } = pushAll(sung(late))
    expect(Math.abs(run.fitDelay(0, END) - late)).toBeLessThan(0.04)
  })

  it('finds it from a singer an octave down', () => {
    const { run } = pushAll(sung(0.2, songAt, -12))
    expect(run.fitDelay(0, END)).toBeCloseTo(0.2, 1)
  })

  it('goes on at that delay, frame by frame', () => {
    const frames = sung(0.2)
    const half = Math.floor(frames.length / 2)
    const { run } = pushAll(frames.slice(0, half))
    const before = run.rejudge(0.2)
    const after = frames.slice(half).flatMap((f) => run.push(f, 0.2) ?? [])

    const whole = pushAll(frames, 0.2)
    expect([...before, ...after]).toEqual(whole.points)
    expect(run.noteStats()).toEqual(whole.run.noteStats())
  })
})

describe('the delay it settles on', () => {
  it('is the usual one with too little singing to tell', () => {
    const { run } = pushAll(sung(0.3, (t) => (t < 3 ? songAt(t) : 0)))
    expect(run.fitDelay(0, END)).toBe(USUAL_MIC_DELAY_SEC)
  })

  it('is the usual one for a note held through the song', () => {
    const { run } = pushAll(sung(0, () => hz(66)))
    expect(run.fitDelay(0, END)).toBe(USUAL_MIC_DELAY_SEC)
  })

  it('reads only the stretch it is asked about', () => {
    // The first half sung 0.1 s late, the second 0.4 s.
    const frames = [
      ...sung(0.1).slice(0, 11 * FPS),
      ...sung(0.4).slice(11 * FPS),
    ]
    const { run } = pushAll(frames)
    expect(Math.abs(run.fitDelay(0, 10.5) - 0.1)).toBeLessThan(0.04)
    expect(Math.abs(run.fitDelay(11.5, END) - 0.4)).toBeLessThan(0.04)
  })
})

describe('a song taken back or forward', () => {
  /** What the mixer sends for a seek: the new place, with nothing heard. */
  const seek = (time: number): HeardFrame => ({ time, ref: 0, mic: 0 })

  it('never judges a voice against the part it left', () => {
    const frames = sung(0.2)
    const at = (sec: number): number => Math.round(sec * FPS)
    const jumped = [
      ...frames.slice(0, at(9)),
      seek(4),
      ...frames.slice(at(4), at(6)),
      seek(15),
      ...frames.slice(at(15), at(18)),
    ]
    const { points } = pushAll(jumped, 0.2)
    // A frame of the new place needs the song from before it: the first 0.2 s
    // after each jump have none.
    const back = points.filter((p, i) => i > 0 && p.time < points[i - 1].time)
    expect(back.every((p) => p.time >= 4)).toBe(true)
    expect(points.some((p) => p.time > 6.1 && p.time < 7 && p.time < 4)).toBe(
      false,
    )
    expect(points.filter((p) => p.time > 14.7 && p.time < 15)).toEqual([])
    expect(computeScore(points).accuracyPct).toBeGreaterThan(97)
  })
})

describe('starting over', () => {
  it('forgets the run', () => {
    const { run } = pushAll(sung(0.2))
    run.reset()
    expect(run.rejudge(0.2)).toEqual([])
    expect(run.noteStats()).toEqual({ notesTotal: 0, notesHit: 0 })
    expect(run.fitDelay(0, END)).toBe(USUAL_MIC_DELAY_SEC)
  })
})
