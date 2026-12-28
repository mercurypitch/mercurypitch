import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { TvStageNote } from '@/lib/tv-stage/protocol'
import type { FinePitch } from './fine-pitches'
import { createVoiceJudge, unscoredReason, voiceEndLine } from './voice-judge'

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

  it('doesn’t take the original singer on the TV for the guest, and keeps their voiceprint', () => {
    /** The phone hears the notes all along, and the TV sang them up to `end`. */
    const hearing = (end: number) => {
      const judge = createVoiceJudge(NOTES)
      let drawn = 0
      for (let position = 0; position < END; position += 0.033) {
        const midi = position < end ? noteAt(position - 0.16) : 0
        judge.hear(position, midi, position >= end)
        drawn += judge.takeTrail().length
      }
      return {
        score: judge.score(),
        print: judge.print(),
        sung: judge.sung(),
        drawn,
      }
    }
    const all = hearing(END)
    expect(all.score).toBeNull()
    expect(all.drawn).toBeGreaterThan(100)
    // The voiceprint holds everything sung, lit where the stage lit it.
    expect(all.print.length).toBeGreaterThan(100)
    const litShare =
      all.print.filter(([, , hit]) => hit === 1).length / all.print.length
    expect(litShare).toBeGreaterThan(0.9)
    // Portraits come only from the singer's own counted notes, never the artist's.
    expect(all.sung).toEqual([])

    // Sung alone from the middle on (at least a third of notes): that half counts,
    // and sung() holds only those counted pitches, never the original-on half.
    const mixed = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      const isAlone = position > 16
      const base = noteAt(position - 0.16)
      const midi = base === 0 ? 0 : isAlone ? base - 12 : base + 12
      mixed.hear(position, midi, isAlone)
    }
    expect(mixed.score()).toBeGreaterThanOrEqual(90)
    expect(mixed.sung().length).toBeGreaterThan(100)
    expect(Math.max(...mixed.sung())).toBeLessThan(60)
  })

  it('never turns a short quiet stretch without the original singer into a false 0%', () => {
    // Original on all song except the last 8 s where the guest rests,
    // with one trailing voice reading after the switch.
    const restAtEnd = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      const counts = position >= END - 8
      const midi = position < END - 7.85 ? noteAt(position - 0.16) : 0
      restAtEnd.hear(position, midi, counts)
    }
    expect(restAtEnd.score()).toBeNull()
    expect(restAtEnd.print().length).toBeGreaterThan(70)

    // Original on all song except the first 8 s where the guest rests most of it.
    const restAtStart = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      const counts = position < 8
      const midi =
        position < 3.5
          ? noteAt(position - 0.16)
          : position < 8
            ? 0
            : noteAt(position - 0.16)
      restAtStart.hear(position, midi, counts)
    }
    expect(restAtStart.score()).toBeNull()

    // Even when original is off for half the song, a single trailing syllable
    // followed by silence must not turn resting into 0%.
    const trailingOnly = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      const counts = position >= 16
      const midi = position < 16.15 ? noteAt(position - 0.16) : 0
      trailingOnly.hear(position, midi, counts)
    }
    expect(trailingOnly.score()).toBeNull()

    // A guest who was counted across the song and truly missed every note still gets 0.
    const missedAll = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      const target = noteAt(position - 0.16)
      missedAll.hear(position, target === 0 ? 0 : target + 4, true)
    }
    expect(missedAll.score()).toBe(0)
  })

  it('drops the live score once counted notes fall below a third of notes gone by', () => {
    const judge = createVoiceJudge(NOTES)
    let midScore: number | null = null
    for (let position = 0; position < END; position += 0.033) {
      const counts = position < 7.5
      judge.hear(position, noteAt(position - 0.16), counts)
      if (Math.abs(position - 7.4) < 0.02) midScore = judge.score()
    }
    expect(midScore).toBeGreaterThanOrEqual(90)
    expect(judge.score()).toBeNull()
  })

  it('reports notes passed, counted, hit, original seconds and delay without a song name', () => {
    const judge = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      const counts = position >= 15
      judge.hear(position, noteAt(position - 0.3), counts)
    }
    const summary = judge.summary()
    expect(summary.passed).toBe(40)
    expect(summary.counted).toBeGreaterThanOrEqual(18)
    expect(summary.hit).toBeGreaterThanOrEqual(17)
    expect(summary.originalSec).toBeCloseTo(15, 0)
    expect(Math.abs(summary.lag - 0.3)).toBeLessThanOrEqual(0.045)
    expect(summary.heard).toBe(true)
    const line = voiceEndLine(summary)
    expect(line).toMatch(
      /^voice end: \d+ passed, \d+ counted, \d+ hit, \d+\.\d s original, \d+\.\d\d s delay$/,
    )
  })

  it('handles a pause in the middle, including slight backward resume jitter', () => {
    const judge = createVoiceJudge(NOTES)
    for (let position = 0; position < 15.2; position += 0.033) {
      judge.pass(position)
      judge.hear(position, noteAt(position - 0.2))
    }
    // Pause for 15 s wall time (nothing sent), then resume 0.08 s earlier.
    for (let position = 15.12; position < END; position += 0.033) {
      judge.pass(position)
      judge.hear(position, noteAt(position - 0.2))
    }
    expect(judge.score()).toBeGreaterThanOrEqual(95)
  })

  it('handles a skip forward without merging notes across the jump or counting skipped notes', () => {
    // Same-pitch notes before and after the skip would falsely merge without gap breaks.
    const samePitch: TvStageNote[] = Array.from({ length: 40 }, (_, n) => ({
      t0: 2 + n * 0.7,
      t1: 2 + n * 0.7 + 0.6,
      midi: 60,
    }))
    const at = (time: number): number =>
      samePitch.find((note) => time >= note.t0 && time < note.t1)?.midi ?? 0
    const judge = createVoiceJudge(samePitch)
    for (let position = 0; position < 6.4; position += 0.033) {
      judge.pass(position)
      judge.hear(position, at(position - 0.16))
    }
    // Jump straight from 6.4 s to 22 s.
    for (let position = 22; position < END; position += 0.033) {
      judge.pass(position)
      judge.hear(position, at(position - 0.16))
    }
    const { passed, counted, hit } = judge.summary()
    expect(passed).toBeLessThan(22)
    expect(passed - counted).toBeLessThanOrEqual(1)
    expect(hit).toBe(counted)
    expect(judge.score()).toBe(100)
  })

  it('handles a reloaded TV (fresh judge from start or mid-song)', () => {
    const judge = createVoiceJudge(NOTES)
    for (let position = 14; position < END; position += 0.033) {
      judge.pass(position)
      judge.hear(position, noteAt(position - 0.3))
    }
    expect(judge.score()).toBeGreaterThanOrEqual(95)
  })

  it('handles a mic connecting late or coming back after a loss', () => {
    // Connects halfway through: still >= 1/3 of notes that went by.
    const late = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      late.pass(position)
      if (position >= 14) late.hear(position, noteAt(position - 0.3))
    }
    expect(late.score()).toBeGreaterThanOrEqual(95)

    // Connects only for the last 6 seconds (< 1/3 of notes): no misleading score,
    // voice still heard without original.
    const veryLate = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      veryLate.pass(position)
      if (position >= 25) veryLate.hear(position, noteAt(position - 0.16))
    }
    expect(veryLate.score()).toBeNull()
    expect(veryLate.summary().heard).toBe(true)
    expect(veryLate.summary().originalSec).toBe(0)

    // Drops for 10 s in the middle and comes back.
    const dropped = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      dropped.pass(position)
      if (position < 10 || position >= 20)
        dropped.hear(position, noteAt(position - 0.3))
    }
    expect(dropped.score()).toBeGreaterThanOrEqual(95)

    // Slow device (5 readings/s) with a 0.6 s delay still finds the delay.
    const slow = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.2) {
      slow.hear(position, noteAt(position - 0.6))
    }
    expect(slow.score()).toBeGreaterThanOrEqual(90)
    expect(Math.abs(slow.lag() - 0.6)).toBeLessThanOrEqual(0.05)
  })

  it('handles very late sound up to 1.0 s without inflating off-key scores on real songs', () => {
    for (const lag of [0.75, 0.85, 0.96, 1.0]) {
      const sung = sing(lag, noteAt)
      expect(sung.score, `${lag} s`).toBeGreaterThanOrEqual(95)
      expect(Math.abs(sung.lag - lag), `${lag} s`).toBeLessThanOrEqual(0.045)
    }
    // Check an actual example song for off-key false highs with the wider lag window.
    const raw = JSON.parse(
      readFileSync(
        new URL(
          '../../../apps/mercurypitch/native-only/karaoke/examples/josephine/notes.json',
          import.meta.url,
        ),
        'utf8',
      ),
    ) as {
      segmentedNotes: { midi: number; startSec: number; endSec: number }[]
    }
    const realNotes: TvStageNote[] = raw.segmentedNotes
      .filter((n) => n.endSec < 90)
      .map((n) => ({ t0: n.startSec, t1: n.endSec, midi: n.midi }))
    const realAt = (t: number): number =>
      realNotes.find((n) => t >= n.t0 && t < n.t1)?.midi ?? 0
    for (const shift of [4, 6]) {
      const offKey = createVoiceJudge(realNotes)
      for (let pos = 10; pos < 90; pos += 0.033) {
        const m = realAt(pos - 0.2)
        offKey.hear(pos, m === 0 ? 0 : m + shift)
      }
      expect(offKey.score(), `+${shift}`).toBeLessThan(30)
    }
  })

  it('handles very short notes without false 0% or inflating passed notes', () => {
    // Only 180 ms notes (below 250 ms minimum): no score, voice still heard.
    const allShort: TvStageNote[] = Array.from({ length: 30 }, (_, n) => ({
      t0: 2 + n * 0.25,
      t1: 2 + n * 0.25 + 0.18,
      midi: 58 + (n % 7),
    }))
    const shortAt = (t: number): number =>
      allShort.find((n) => t >= n.t0 && t < n.t1)?.midi ?? 0
    const shortJudge = createVoiceJudge(allShort)
    for (let pos = 0; pos < 12; pos += 0.033)
      shortJudge.hear(pos, shortAt(pos - 0.16))
    expect(shortJudge.score()).toBeNull()
    expect(shortJudge.summary().heard).toBe(true)
    expect(shortJudge.summary().originalSec).toBe(0)

    // Mix of 30 short (180 ms) notes and 8 normal (500 ms) notes:
    // short notes must not inflate passedCount and hide a valid score.
    const mixed: TvStageNote[] = [
      ...allShort,
      ...Array.from({ length: 8 }, (_, n) => ({
        t0: 12 + n * 0.7,
        t1: 12 + n * 0.7 + 0.5,
        midi: 60 + (n % 5),
      })),
    ]
    const mixedAt = (t: number): number =>
      mixed.find((n) => t >= n.t0 && t < n.t1)?.midi ?? 0
    const mixedJudge = createVoiceJudge(mixed)
    for (let pos = 0; pos < 20; pos += 0.033)
      mixedJudge.hear(pos, mixedAt(pos - 0.16))
    expect(mixedJudge.score()).toBeGreaterThanOrEqual(95)

    // Notes just over the 250 ms threshold (280 ms) still score high.
    const brisk: TvStageNote[] = Array.from({ length: 20 }, (_, n) => ({
      t0: 2 + n * 0.4,
      t1: 2 + n * 0.4 + 0.28,
      midi: 57 + ((n * 5) % 12),
    }))
    const briskAt = (t: number): number =>
      brisk.find((n) => t >= n.t0 && t < n.t1)?.midi ?? 0
    const briskJudge = createVoiceJudge(brisk)
    for (let pos = 0; pos < 12; pos += 0.033)
      briskJudge.hear(pos, briskAt(pos - 0.2))
    expect(briskJudge.score()).toBeGreaterThanOrEqual(90)
  })

  it('handles the original singer turned on and off five times', () => {
    // 5 toggles: 3 s on / 3 s off (~50% counted).
    const half = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      const counts = Math.floor(position / 3) % 2 === 1
      half.hear(position, noteAt(position - 0.4), counts)
    }
    expect(half.score()).toBeGreaterThanOrEqual(90)
    expect(half.summary().originalSec).toBeGreaterThan(13)
    expect(half.print().length).toBeGreaterThan(100)

    // 5 toggles: 5 s on / 1 s off (< 1/3 counted) -> no score, full voiceprint.
    const mostlyOn = createVoiceJudge(NOTES)
    for (let position = 0; position < END; position += 0.033) {
      const counts = position % 6 >= 5
      mostlyOn.hear(position, noteAt(position - 0.16), counts)
    }
    expect(mostlyOn.score()).toBeNull()
    expect(mostlyOn.summary().originalSec).toBeGreaterThan(22)
    expect(mostlyOn.summary().heard).toBe(true)
    expect(mostlyOn.print().length).toBeGreaterThan(100)
  })

  it('scores a perfect singer after 50% or 60% original at 5, 10 and 30 readings/s on all example songs', () => {
    const loadExample = (id: string) => {
      const raw = JSON.parse(
        readFileSync(
          new URL(
            `../../../apps/mercurypitch/native-only/karaoke/examples/${id}/notes.json`,
            import.meta.url,
          ),
          'utf8',
        ),
      ) as {
        segmentedNotes: { midi: number; startSec: number; endSec: number }[]
        mergedNotes?: { midi: number; startSec: number; endSec: number }[]
      }
      const notes: TvStageNote[] = raw.segmentedNotes.map((n) => ({
        t0: n.startSec,
        t1: n.endSec,
        midi: n.midi,
      }))
      const fine: FinePitch[] = (raw.mergedNotes ?? []).map((n) => [
        n.startSec,
        n.endSec,
        n.midi,
      ])
      return { notes, fine }
    }
    for (const id of [
      'josephine',
      'goodbye-to-spring',
      'nothing-in-the-dark',
    ]) {
      const song = loadExample(id)
      const last = song.notes[song.notes.length - 1].t1
      const at = (t: number): number =>
        song.notes.find((n) => t >= n.t0 && t < n.t1)?.midi ?? 0
      for (const share of [0.5, 0.6]) {
        const cutoff = last * share
        for (const hz of [5, 10, 30]) {
          const judge = createVoiceJudge(song.notes, song.fine)
          let nextMic = 0
          for (let pos = 0; pos <= last + 0.5; pos += 0.05) {
            const withOrig = pos < cutoff
            judge.pass(pos, withOrig)
            while (nextMic <= pos + 1e-9) {
              judge.hear(nextMic, at(nextMic - 0.2), nextMic >= cutoff)
              nextMic += 1 / hz
            }
          }
          const label = `${id} ${share * 100}% @ ${hz} Hz ${JSON.stringify(judge.summary())}`
          expect(judge.score(), label).not.toBeNull()
          expect(judge.score(), label).toBeGreaterThanOrEqual(90)
        }
      }
      // Hardly anything counted stays Not scored across reading rates.
      const tailCutoff = last - 6
      for (const hz of [5, 10, 30]) {
        const judge = createVoiceJudge(song.notes, song.fine)
        let nextMic = 0
        for (let pos = 0; pos <= last + 0.5; pos += 0.05) {
          const withOrig = pos < tailCutoff
          judge.pass(pos, withOrig)
          while (nextMic <= pos + 1e-9) {
            judge.hear(nextMic, at(nextMic - 0.2), nextMic >= tailCutoff)
            nextMic += 1 / hz
          }
        }
        expect(judge.score(), `${id} tail @ ${hz} Hz`).toBeNull()
      }
    }
  })

  it('matches main on half-the-notes singing', () => {
    const raw = JSON.parse(
      readFileSync(
        new URL(
          '../../../apps/mercurypitch/native-only/karaoke/examples/josephine/notes.json',
          import.meta.url,
        ),
        'utf8',
      ),
    ) as {
      segmentedNotes: { midi: number; startSec: number; endSec: number }[]
      mergedNotes?: { midi: number; startSec: number; endSec: number }[]
    }
    const notes: TvStageNote[] = raw.segmentedNotes.map((n) => ({
      t0: n.startSec,
      t1: n.endSec,
      midi: n.midi,
    }))
    const fine: FinePitch[] = (raw.mergedNotes ?? []).map((n) => [
      n.startSec,
      n.endSec,
      n.midi,
    ])
    const last = notes[notes.length - 1].t1
    const halfAt = (t: number): number => {
      const idx = notes.findIndex((n) => t >= n.t0 && t < n.t1)
      return idx < 0 || idx % 2 === 1 ? 0 : notes[idx].midi
    }
    const judge = createVoiceJudge(notes, fine)
    for (let pos = 0; pos <= last + 0.5; pos += 1 / 30)
      judge.hear(pos, halfAt(pos - 0.2))
    expect(judge.score()).toBeGreaterThanOrEqual(54)
  })

  it('records a voiceprint when somebody sings on a song without notes', () => {
    const noNotes = createVoiceJudge([])
    for (let pos = 1; pos < 6; pos += 0.033) noNotes.hear(pos, 60, true)
    expect(noNotes.score()).toBeNull()
    expect(noNotes.summary().heard).toBe(true)
    expect(noNotes.print().length).toBeGreaterThan(5)
    expect(noNotes.print().every(([, , hit]) => hit === null)).toBe(true)
  })

  it('gives Too few notes when original only played briefly and the guest hardly sang', () => {
    const firstT = NOTES[0].t0
    // 2 s original bleed at start, then original off and guest silent.
    const briefOrig = createVoiceJudge(NOTES)
    for (let pos = 0; pos < END; pos += 0.05) {
      const withOrig = pos >= firstT && pos < firstT + 2
      briefOrig.pass(pos, withOrig)
      briefOrig.hear(pos, withOrig ? noteAt(pos - 0.16) : 0, !withOrig)
    }
    expect(briefOrig.score()).toBeNull()
    expect(unscoredReason(briefOrig.summary())).toBe('few')

    // Original on for first half, guest silent for second half -> still 'few'.
    const halfSilent = createVoiceJudge(NOTES)
    for (let pos = 0; pos < END; pos += 0.05) {
      const withOrig = pos < END / 2
      halfSilent.pass(pos, withOrig)
      halfSilent.hear(pos, withOrig ? noteAt(pos - 0.16) : 0, !withOrig)
    }
    expect(halfSilent.score()).toBeNull()
    expect(unscoredReason(halfSilent.summary())).toBe('few')

    // 12 brisk 0.30 s notes with 2 s original (4 notes) and perfect singer on other 8 at 5 Hz:
    // unscored because engine saw < 5 notes, not because original blocked >= 2/3.
    const brisk12: TvStageNote[] = Array.from({ length: 12 }, (_, n) => ({
      t0: 1 + n * 0.5,
      t1: 1 + n * 0.5 + 0.3,
      midi: 55 + ((n * 5) % 12),
    }))
    const briskAt = (t: number): number =>
      brisk12.find((n) => t >= n.t0 && t < n.t1)?.midi ?? 0
    const briskJudge = createVoiceJudge(brisk12)
    let nextMic = 0
    for (let pos = 0; pos <= 8; pos += 0.05) {
      const withOrig = pos >= 1 && pos < 3
      briskJudge.pass(pos, withOrig)
      while (nextMic <= pos + 1e-9) {
        const mOrig = nextMic >= 1 && nextMic < 3
        briskJudge.hear(nextMic, briskAt(nextMic - 0.2), !mOrig)
        nextMic += 0.2
      }
    }
    expect(briskJudge.score()).toBeNull()
    expect(unscoredReason(briskJudge.summary())).toBe('few')
  })

  it('gives Not scored for a 0.35 s cough or noise, while keeping honest 0% for singing off-key', () => {
    const mid = NOTES[20]
    for (const hz of [5, 10, 30]) {
      const cough = createVoiceJudge(NOTES)
      let nextMic = 0
      for (let pos = 0; pos < END; pos += 0.05) {
        cough.pass(pos, false)
        while (nextMic <= pos + 1e-9) {
          const t = nextMic - 0.2
          const midi = t >= mid.t0 && t < mid.t0 + 0.35 ? mid.midi + 5 : 0
          cough.hear(nextMic, midi, true)
          nextMic += 1 / hz
        }
      }
      expect(cough.score(), `cough @ ${hz} Hz`).toBeNull()
    }

    // 2 of 6 long 2.5 s notes (5 s voiced, < 3 notes) still scores honestly.
    const ballad6: TvStageNote[] = Array.from({ length: 6 }, (_, i) => ({
      t0: 2 + i * 3,
      t1: 4.5 + i * 3,
      midi: 60 + i * 2,
    }))
    const ballad = createVoiceJudge(ballad6)
    for (let pos = 0; pos <= 22; pos += 1 / 30) {
      ballad.pass(pos, false)
      const idx = ballad6.findIndex(
        (n) => pos - 0.2 >= n.t0 && pos - 0.2 < n.t1,
      )
      ballad.hear(pos, idx >= 0 && idx < 2 ? ballad6[idx].midi : 0, true)
    }
    expect(ballad.score()).toBeGreaterThanOrEqual(30)

    // 3 of 6 short 0.30 s notes (0.90 s voiced < 1 s, >= 3 notes) still scores honestly.
    const brisk6: TvStageNote[] = Array.from({ length: 6 }, (_, i) => ({
      t0: 1 + i * 0.5,
      t1: 1.3 + i * 0.5,
      midi: 60 + i * 2,
    }))
    const brisk = createVoiceJudge(brisk6)
    for (let pos = 0; pos <= 5; pos += 1 / 30) {
      brisk.pass(pos, false)
      const idx = brisk6.findIndex((n) => pos - 0.2 >= n.t0 && pos - 0.2 < n.t1)
      brisk.hear(pos, idx >= 0 && idx < 3 ? brisk6[idx].midi : 0, true)
    }
    expect(brisk.score()).toBeGreaterThanOrEqual(45)
  })
})
