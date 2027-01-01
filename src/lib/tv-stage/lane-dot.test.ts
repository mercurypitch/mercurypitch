// ============================================================
// TV stage dot tests — at the end of the line, or at the next note
// ============================================================
//
// Whole songs are sung to the lane, a twentieth of a second at a time, and
// each picture is read back from the recording canvas: where the singer's
// line ends (its rightmost curve piece) and where the dot was stamped. The
// singers hold each note a little too long, slide, sing an octave below the
// record and breathe, because that is where the dot used to leave the line:
// past a note's end the voice was drawn in the octave nearest the lane's
// middle, up to an octave from where it had just been.

import { describe, expect, it } from 'vitest'
import { DOT_GLIDE_SEC, DOT_HOLD_SEC } from '@/lib/singer-dot'
import type { LaneGeometry } from '@/lib/tv-stage/lane'
import { drawLane, laneFrame, laneGeometry, pitchY } from '@/lib/tv-stage/lane'
import { tvStageLayout } from '@/lib/tv-stage/layout'
import type { TvStageState } from '@/lib/tv-stage/model'
import { LONG_AGO } from '@/lib/tv-stage/model'
import type { TvStageNote, TvStageReading } from '@/lib/tv-stage/protocol'
import { recordingContext, recordingSprites, } from '@/lib/tv-stage/recording-context.fixture'
import { createSpriteCache } from '@/lib/tv-stage/sprites'

const LAYOUT = tvStageLayout(1920, 1080)
const LANE: LaneGeometry = laneGeometry(LAYOUT)

/** Two verses: small steps, a leap of ten semitones each way, and rests. */
const MELODY = [57, 59, 60, 67, 64, 62, 60, 52, 55, 57, 65, 64]
const NOTES: TvStageNote[] = [0, 1].flatMap((verse) =>
  MELODY.map((midi, n) => {
    // A breath after every fourth note, and five seconds between the verses.
    const t0 = 2 + verse * 15 + n * 0.8 + Math.floor(n / 4) * 0.7
    return { t0, t1: t0 + 0.7, midi }
  }),
)
const SONG_END = NOTES[NOTES.length - 1].t1

const round = (value: number): number => Math.round(value * 1000) / 1000

/** What a singer does on a note, by the seconds since it began. */
type Voice = (note: TvStageNote, since: number) => number

/** A reading every 30 ms while `voice` sings, `late` seconds past each note's end. */
function sing(voice: Voice, late: number): TvStageReading[] {
  const readings: TvStageReading[] = []
  NOTES.forEach((note, n) => {
    const next = NOTES[n + 1]?.t0 ?? Infinity
    const end = Math.min(note.t1 + late, next)
    for (let time = note.t0; time < end; time += 0.03) {
      readings.push([round(time), voice(note, time - note.t0)])
    }
  })
  return readings
}

const SINGERS: Record<string, TvStageReading[]> = {
  'in tune': sing((note) => note.midi + 0.1, 0.09),
  'an octave below the record': sing((note) => note.midi - 11.9, 0.09),
  'sliding up to each note and off its end': sing(
    (note, since) =>
      note.midi - Math.max(0, 2 - since * 12) - Math.max(0, since - 0.7) * 30,
    0.09,
  ),
  'a little flat, and holding on until the next': sing(
    (note) => note.midi - 0.8,
    0.5,
  ),
}

function stateWith(
  trail: readonly TvStageReading[],
  notes: readonly TvStageNote[] = NOTES,
): TvStageState {
  return {
    song: {
      v: 1,
      kind: 'song',
      title: 'River Road',
      duration: 40,
      notes,
      lyrics: [],
    },
    clock: { at: 0, position: 0, playing: true, rate: 1 },
    trail,
    score: null,
    turn: LONG_AGO,
  }
}

/**
 * The lane at `position`, with what was sung until then: its dot, and its
 * line's end. What was sung reaches the stage `late` seconds after it.
 */
function pictureAt(
  sung: readonly TvStageReading[],
  position: number,
  { late = 0, notes = NOTES }: { late?: number; notes?: TvStageNote[] } = {},
) {
  const trail = sung.filter(([time]) => time <= position - late)
  const since = position - late - (trail.at(-1)?.[0] ?? -Infinity)
  const recording = recordingContext()
  const sprites = createSpriteCache(recordingSprites().factory)
  drawLane(
    recording.ctx,
    LAYOUT,
    stateWith(trail, notes),
    { position, silentFor: since },
    sprites,
  )
  const dots = recording.images.filter((image) => image.key.startsWith('dot:'))
  const line = recording.curveEnds.reduce<{ x: number; y: number } | null>(
    (last, end) => (last === null || end.x > last.x ? end : last),
    null,
  )
  return {
    dots: dots.map(({ key, box, alpha }) => ({
      verdict: key.split(':')[1],
      alpha,
      x: box.x + box.w / 2,
      y: box.y + box.h / 2,
    })),
    line,
    since,
  }
}

/** The height of a pitch in the lane as it stands at `position`. */
const heightAt = (position: number, midi: number): number =>
  pitchY(LANE, laneFrame(stateWith([]), position).band, midi)

describe('the dot of somebody who sings', () => {
  it('stays in the panel on the lowest line of big lyrics', () => {
    const layout = tvStageLayout(1920, 1080, { mode: 'big-lyrics' })
    const { cut } = laneGeometry(layout)
    const lowest = NOTES.find(({ midi }) => midi === Math.min(...MELODY))!
    const { ctx, images } = recordingContext()
    const sprites = createSpriteCache(recordingSprites().factory)
    const trail = sing((note) => note.midi - 5, 0).filter(
      ([time]) => time <= lowest.t0 + 0.4,
    )
    const moment = { position: lowest.t0 + 0.4, silentFor: 0 }
    drawLane(ctx, layout, stateWith(trail), moment, sprites)

    const dot = images.find(({ key }) => key.startsWith('dot:'))!.box
    expect(dot.y + dot.h).toBe(cut.y + cut.h)
    expect(dot.h).toBeLessThan(dot.w)
  })

  it.each(Object.entries(SINGERS))(
    'sits at the end of their line all through the song: %s',
    (_, sung) => {
      let sungPictures = 0
      for (let position = 2; position < SONG_END + 1; position += 0.05) {
        const { dots, line, since } = pictureAt(sung, position)
        expect(dots, `one dot at ${position.toFixed(2)}`).toHaveLength(1)
        // A first reading has no line yet, and a silent singer no end to sit at.
        if (since > 0.03 || line === null || line.x < LANE.nowX - 20) continue
        sungPictures += 1
        expect(
          Math.abs(dots[0].y - line.y),
          `height at ${position.toFixed(2)}`,
        ).toBeLessThanOrEqual(1)
        expect(Math.abs(dots[0].x - line.x)).toBeLessThanOrEqual(1)
      }
      expect(sungPictures).toBeGreaterThan(250)
    },
  )

  it.each(Object.entries(SINGERS))(
    'never leaps an octave off a note as it ends: %s',
    (_, sung) => {
      for (const note of NOTES) {
        const on = pictureAt(sung, note.t1 - 0.02).dots[0]
        const past = pictureAt(sung, note.t1 + 0.07).dots[0]
        const octave = heightAt(note.t1, 60) - heightAt(note.t1, 72)
        expect(
          Math.abs(past.y - on.y),
          `past the note at ${note.t0.toFixed(2)}`,
        ).toBeLessThan(octave * 0.45)
      }
    },
  )

  it('stays at the line’s end however late the voice reaches the TV', () => {
    const note = NOTES[4]
    const { dots, line } = pictureAt(SINGERS['in tune'], note.t1 + 0.6, {
      late: 0.7,
    })

    expect(line).not.toBeNull()
    expect(Math.abs(dots[0].x - line!.x)).toBeLessThanOrEqual(1)
    expect(Math.abs(dots[0].y - line!.y)).toBeLessThanOrEqual(1)
  })

  it('goes where the voice goes in a song without notes, and never lies on the lane’s edge', () => {
    // An octave up and down again in one breath.
    const scale = [55, 57, 59, 60, 62, 64, 66, 67, 64, 60, 55]
    const sung: TvStageReading[] = []
    for (let time = 5; time < 5 + scale.length * 0.5; time += 0.03)
      sung.push([round(time), scale[Math.floor((time - 5) / 0.5)]])

    for (let position = 5.2; position < 10.4; position += 0.05) {
      const { dots, line } = pictureAt(sung, position, { notes: [] })
      const { band } = laneFrame(stateWith(sung, []), position)
      const midi = sung.filter(([time]) => time <= position).at(-1)![1]
      const [top, foot] = [band.high, band.low].map((m) =>
        pitchY(LANE, band, m),
      )
      const semitone = (foot - top) / (band.high - band.low)
      const at = `at ${position.toFixed(2)}`
      expect(line, `a line ${at}`).not.toBeNull()
      expect(Math.abs(dots[0].y - line!.y), at).toBeLessThanOrEqual(1)
      // The line is smoothed, so it takes a moment from one step to the next.
      expect(Math.abs(dots[0].y - pitchY(LANE, band, midi)), at).toBeLessThan(
        4 * semitone,
      )
      expect(dots[0].y, at).toBeGreaterThan(top + semitone)
      expect(dots[0].y, at).toBeLessThan(foot - semitone)
    }
  })
})

describe('the dot of somebody who is silent', () => {
  const settled = DOT_HOLD_SEC + DOT_GLIDE_SEC + 0.01

  it('waits on the marker at the height of the next note, before the song and in a pause', () => {
    const sung = SINGERS['in tune']
    const firstVerseEnd = NOTES[MELODY.length - 1].t1 + 0.09
    const next = NOTES[MELODY.length]
    // Once the next verse is in view.
    const inPause = Math.max(firstVerseEnd + settled, next.t0 - 2)

    for (const [position, midi] of [
      [0.5, NOTES[0].midi],
      [inPause, next.midi],
    ]) {
      const { dots } = pictureAt(sung, position)
      expect(dots).toHaveLength(1)
      expect(dots[0].verdict).toBe('free')
      // Dimmer than one that is sung.
      expect(dots[0].alpha).toBeLessThan(0.7)
      expect(pictureAt(sung, NOTES[2].t0 + 0.4).dots[0].alpha).toBe(1)
      expect(Math.abs(dots[0].x - LANE.nowX)).toBeLessThanOrEqual(1)
      expect(
        Math.abs(dots[0].y - heightAt(position, midi)),
      ).toBeLessThanOrEqual(1)
    }
  })

  it('goes from note to note with a song nobody sings', () => {
    for (const note of NOTES) {
      const middle = (note.t0 + note.t1) / 2
      const { dots } = pictureAt([], middle)
      expect(
        Math.abs(dots[0].y - heightAt(middle, note.midi)),
      ).toBeLessThanOrEqual(1)
    }
  })

  it('moves there without a leap', () => {
    const sung = SINGERS['an octave below the record']
    const from = NOTES[3].t1
    const octave = heightAt(from, 60) - heightAt(from, 72)
    let before = pictureAt(sung, from).dots[0]
    for (let position = from; position < NOTES[4].t0; position += 1 / 60) {
      const now = pictureAt(sung, position).dots[0]
      expect(Math.abs(now.y - before.y)).toBeLessThan(octave * 0.2)
      before = now
    }
  })

  it('goes through notes shorter than its way without a leap', () => {
    const notes = [60, 67, 60, 67, 60].map((midi, n) => ({
      t0: 10 + n * 0.12,
      t1: 10.1 + n * 0.12,
      midi,
    }))
    const wayUp =
      pitchY(LANE, laneFrame(stateWith([], notes), 10).band, 60) -
      pitchY(LANE, laneFrame(stateWith([], notes), 10).band, 67)
    let before = pictureAt([], 10, { notes }).dots[0]
    for (let position = 10; position < 10.9; position += 1 / 60) {
      const now = pictureAt([], position, { notes }).dots[0]
      expect(
        Math.abs(now.y - before.y),
        `at ${position.toFixed(3)}`,
      ).toBeLessThan(wayUp * 0.35)
      before = now
    }
  })

  it('takes no notice of a breath the detector hears as a pitch', () => {
    const rest = NOTES[MELODY.length].t0 - 3
    const breath: TvStageReading[] = [
      [round(rest), 71],
      [round(rest + 0.03), 49],
      [round(rest + 0.05), 49.4],
    ]
    const quiet = pictureAt([], rest + 0.06)
    const { dots, line } = pictureAt(breath, rest + 0.06)

    expect(line).toBeNull()
    expect(dots).toEqual(quiet.dots)
  })

  it('doesn’t go back to an old line for such a breath', () => {
    const sung = SINGERS['in tune'].filter(([time]) => time < NOTES[11].t1)
    const at = NOTES[11].t1 + 1
    const { dots, line } = pictureAt([...sung, [round(at - 0.01), 50]], at)

    expect(line).not.toBeNull()
    expect(Math.abs(dots[0].x - LANE.nowX)).toBeLessThanOrEqual(1)
  })

  it('isn’t there where the song has no notes', () => {
    const recording = recordingContext()
    const state = stateWith([])
    drawLane(
      recording.ctx,
      LAYOUT,
      { ...state, song: { ...state.song!, notes: [] } },
      { position: 5, silentFor: 0 },
      createSpriteCache(recordingSprites().factory),
    )

    expect(
      recording.images.filter((image) => image.key.startsWith('dot:')),
    ).toEqual([])
  })
})
