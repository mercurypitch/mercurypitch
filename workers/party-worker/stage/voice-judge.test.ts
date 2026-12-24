import { describe, expect, it } from 'vitest'
import type { TvStageNote, TvStageReading } from '@/lib/tv-stage/protocol'
import type { FinePitch } from './fine-pitches'
import { createVoiceJudge } from './voice-judge'

/** Forty made-up notes, 0.6 s each with a short breath between them. */
const NOTES: TvStageNote[] = Array.from({ length: 40 }, (_, n) => ({
  t0: 2 + n * 0.7,
  t1: 2 + n * 0.7 + 0.6,
  midi: 55 + ((n * 5) % 12),
}))
const END = 31

const noteAt = (time: number): number =>
  NOTES.find((note) => time >= note.t0 && time < note.t1)?.midi ?? 0

/** Sings the song through, `lag` seconds after the TV played it. */
function sing(
  lag: number,
  voice: (time: number) => number,
  fine: FinePitch[] = [],
) {
  const judge = createVoiceJudge(NOTES, fine)
  const trail = []
  for (let position = 0; position < END; position += 0.033) {
    judge.hear(position, position < lag ? 0 : voice(position - lag))
    trail.push(...judge.takeTrail())
  }
  return { score: judge.score(), lag: judge.lag(), trail }
}

describe('the judge of a voice', () => {
  it('finds the delay of the room by itself, a slow soundbar’s too', () => {
    for (const lag of [0.05, 0.16, 0.3, 0.6]) {
      const sung = sing(lag, noteAt)
      expect(sung.score, `${lag} s`).toBeGreaterThanOrEqual(95)
      expect(Math.abs(sung.lag - lag), `${lag} s`).toBeLessThanOrEqual(0.045)
    }
  })

  it('takes any octave and a slightly flat voice, but not another tune', () => {
    const an = (off: number) => (time: number) =>
      noteAt(time) === 0 ? 0 : noteAt(time) + off
    expect(sing(0.2, an(-12)).score).toBeGreaterThanOrEqual(95)
    expect(sing(0.2, an(-0.7)).score).toBeGreaterThanOrEqual(95)
    expect(sing(0.2, an(4)).score).toBeLessThan(20)
  })

  it('counts a note nobody sang as a miss, and silence as no singer', () => {
    const half = sing(0.2, (time) => (time < 16 ? noteAt(time) : 0))
    expect(half.score).toBeGreaterThan(40)
    expect(half.score).toBeLessThan(60)
    expect(sing(0.2, () => 0).score).toBeNull()
    expect(createVoiceJudge([]).score()).toBeNull()
  })

  it('draws what scores as on the note, and the rest where it was', () => {
    const drawn = (off: number): number => {
      const { trail } = sing(0.16, (time) =>
        noteAt(time) === 0 ? 0 : noteAt(time) + off,
      )
      const [time, midi] = trail[200]
      return midi - noteAt(time)
    }
    // The stage lights a voice up to half a semitone off.
    expect(drawn(0.9)).toBeCloseTo(0.45, 2)
    expect(drawn(-1.1)).toBeCloseTo(-0.65, 2)
    expect(drawn(3)).toBeCloseTo(3, 2)
  })

  it('takes a pitch the artist passed through on a note, and draws it there', () => {
    // Drawn a note of 0.6 s; the artist slid through the one above it.
    const fine: FinePitch[] = NOTES.map(({ t0, midi }) => [
      t0,
      t0 + 0.45,
      midi + 3,
    ])
    const slide = (time: number): number => {
      const note = noteAt(time)
      if (note === 0) return 0
      const start = NOTES.find((each) => each.midi === note && time < each.t1)
      return start !== undefined && time < start.t0 + 0.45 ? note + 3 : note
    }
    const { score, trail } = sing(0.16, slide, fine)
    expect(score).toBeGreaterThanOrEqual(95)
    const beside = trail.filter(([time, midi]) => noteAt(time) === midi)
    expect(beside.length / trail.length).toBeGreaterThan(0.9)
    expect(sing(0.16, slide).score).toBeLessThan(70)
  })

  it('draws the voice where the notes are', () => {
    const { trail } = sing(0.16, noteAt)
    const beside = trail.filter(([time, midi]) => noteAt(time) === midi)
    expect(beside.length / trail.length).toBeGreaterThan(0.95)
  })

  it('goes on with the score when the song moves to another key', () => {
    const judge = createVoiceJudge(NOTES)
    const trail: TvStageReading[] = []
    const MIDDLE = 16
    // Whoever doesn't follow the new key is off from there on.
    const deaf = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      if (position >= MIDDLE && position < MIDDLE + 0.033) {
        judge.move(-3)
        judge.move(-1)
        deaf.move(-4)
      }
      const note = position < 0.16 ? 0 : noteAt(position - 0.16)
      const moved = position < MIDDLE || note === 0 ? note : note - 4
      judge.hear(position, moved)
      deaf.hear(position, note)
      trail.push(...judge.takeTrail())
    }
    expect(judge.score()).toBeGreaterThanOrEqual(93)
    expect(deaf.score()).toBeLessThan(65)
    // Drawn where the notes are now, and kept as it was sung.
    const offBy = (from: number, to: number) =>
      trail
        .filter(([time]) => time > from && time < to && noteAt(time) > 0)
        .map(([time, midi]) => midi - noteAt(time))
    const most = (values: number[], value: number) =>
      values.filter((each) => each === value).length / values.length
    expect(most(offBy(3, 15), 0)).toBeGreaterThan(0.95)
    expect(most(offBy(17, 30), -4)).toBeGreaterThan(0.95)
    expect(Math.min(...judge.sung())).toBe(51)
    // The voiceprint is of the song, whatever key it was in.
    const prints = judge.print().filter(([, , hit]) => hit === 1)
    expect(prints.length / judge.print().length).toBeGreaterThan(0.85)
  })

  it('keeps the voice for the end: where it was, and where on the note', () => {
    const printed = (voice: (time: number) => number, lag = 0.3) => {
      const judge = createVoiceJudge(NOTES)
      for (let position = 0; position < END; position += 0.033)
        judge.hear(position, position < lag ? 0 : voice(position - lag))
      return judge
    }
    const good = printed(noteAt)
    const points = good.print()
    // Four a second of the 28 s from the first note to the last.
    expect(points.length).toBeGreaterThan(100)
    expect(points.length).toBeLessThanOrEqual(113)
    const onNote = points.filter(([, , hit]) => hit === 1).length
    expect(onNote / points.length).toBeGreaterThan(0.9)
    // One note held through all of them is on few.
    const drone = printed((time) => (noteAt(time) === 0 ? 0 : 48.5)).print()
    const missed = drone.filter(([, , hit]) => hit === 0).length
    expect(missed / drone.length).toBeGreaterThan(0.7)

    // An octave down counts, and stays an octave down.
    const low = printed((time) => (noteAt(time) === 0 ? 0 : noteAt(time) - 12))
    expect(low.score()).toBeGreaterThanOrEqual(95)
    expect(Math.max(...low.sung())).toBeLessThan(55)
    expect(Math.max(...low.print().map(([, midi]) => midi))).toBeLessThan(55)

    expect(printed(() => 0).print()).toEqual([])
    expect(createVoiceJudge([]).print()).toEqual([])
  })
})
