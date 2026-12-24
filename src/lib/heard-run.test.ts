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
  /**
   * The song as it is played, one stretch of it after the other, to a singer
   * who is never off and always `late`: what the microphone hears just after a
   * jump is the note they sang before it.
   */
  function played(
    stretches: [from: number, to: number][],
    late: number,
  ): HeardFrame[] {
    const places = stretches.map(([from, to]) =>
      Array.from({ length: Math.round((to - from) * FPS) }, (_, i) => ({
        time: from + i / FPS,
        jump: i === 0,
      })),
    )
    const all = places.flat()
    const behind = Math.round(late * FPS)
    return all.flatMap(({ time, jump }, i) => {
      const then = all[i - behind]
      const mic = then === undefined ? 0 : songAt(then.time)
      const heard = { time, ref: songAt(time), mic }
      // What the mixer sends for a seek: the new place, with nothing heard.
      return jump && i > 0 ? [{ time, ref: 0, mic: 0 }, heard] : [heard]
    })
  }

  // Each leaves in the middle of a note, and lands in the middle of a line.
  it.each<[string, [number, number][]]>([
    [
      'back',
      [
        [2, 7.6],
        [5.2, 11],
      ],
    ],
    [
      'forward',
      [
        [2, 5.2],
        [14.8, 21],
      ],
    ],
  ])(
    'never judges a voice against the part it left, going %s',
    (_, stretches) => {
      const { points } = pushAll(played(stretches, 0.5), 0.5)
      expect(points.length).toBeGreaterThan(80)
      expect(points.filter(({ inTolerance }) => !inTolerance)).toEqual([])
      // Nor against a part that was not played.
      const heard = points.filter(({ time }) =>
        stretches.some(([from, to]) => time >= from - 0.01 && time <= to),
      )
      expect(heard).toHaveLength(points.length)
    },
  )
})

describe('a run in parts', () => {
  const frames = sung(0.2)
  const half = Math.floor(frames.length / 2)

  it('is one until a part of it has begun', () => {
    expect(pushAll(frames).run.judgePart(0.2)).toBeNull()
  })

  it('judges the part under way by what was sung since, and the run by it all', () => {
    const { run } = pushAll(frames.slice(0, half))
    run.startPart()
    for (const frame of frames.slice(half)) run.push(frame, 0)

    const part = run.judgePart(0.2) ?? []
    const whole = run.rejudge(0.2)
    expect(part.length).toBeGreaterThan(100)
    expect(part[0].time).toBeGreaterThanOrEqual(frames[half].time - 0.2)
    expect(whole.length).toBeGreaterThan(part.length + 100)
    expect(whole.slice(-10)).toEqual(part.slice(-10))
    // Asked again, it says the same, and the run's own notes are untouched.
    const notes = run.noteStats()
    expect(run.judgePart(0.2)).toEqual(part)
    expect(run.noteStats()).toEqual(notes)
  })

  // The place is in the run and not in the song: a singer who goes back to the
  // start has sung all of it since.
  it('counts what is sung again of the song before it', () => {
    const { run } = pushAll(frames)
    run.startPart()
    run.push({ time: 0, ref: 0, mic: 0 }, 0)
    for (const frame of frames) run.push(frame, 0)

    expect(run.judgePart(0.2)).toHaveLength(pushAll(frames, 0.2).points.length)
  })

  it('is one again once it starts over', () => {
    const { run } = pushAll(frames)
    run.startPart()
    run.reset()
    expect(run.judgePart(0.2)).toBeNull()
  })

  it('keeps its place in a song so long that its beginning is dropped', () => {
    const run = createHeardRun({ toleranceCents: 50 })
    const long = Array.from({ length: 46 }, () => frames).flat()
    // More than 30,000 moments, and a part of the last 660 of them.
    long.forEach((frame, i) => {
      if (i === long.length - frames.length) run.startPart()
      run.push(frame, 0)
    })
    expect(long.length).toBeGreaterThan(30_000)
    expect(run.judgePart(0.2)).toHaveLength(pushAll(frames, 0.2).points.length)
  })
})

describe('a long song', () => {
  it('is judged from its first line, nine minutes on', () => {
    const verse = sung(0.2)
    const frames = Array.from({ length: 25 }, (_, n) =>
      verse.map((f) => ({ ...f, time: f.time + n * END })),
    ).flat()
    const { run } = pushAll(frames)
    expect(run.rejudge(0.2)[0].time).toBeLessThan(3)
  })
})

describe('the rests of the song', () => {
  /** The band under it all, as speakers send it into a microphone. */
  const band = (time: number): number => hz(45 + (Math.floor(time * 2) % 5))

  it('are silent to a microphone whose singer has headphones on', () => {
    expect(pushAll(sung(0.2)).run.restsHeard()).toBe(0)
  })

  it('are not, with the song on speakers', () => {
    const frames = sung(0.2, (t) => songAt(t) || band(t))
    expect(pushAll(frames).run.restsHeard()).toBe(1)
    // A microphone that catches every other moment of it.
    const half = frames.map((f, i) => (i % 2 === 0 ? f : { ...f, mic: 0 }))
    expect(pushAll(half).run.restsHeard()).toBeCloseTo(0.5, 2)
  })

  it('leave a singer room to come in early and to hold a note', () => {
    const wide = (time: number): number =>
      songAt(time) || songAt(time + 0.4) || songAt(time - 0.7)
    expect(pushAll(sung(0.2, wide)).run.restsHeard()).toBe(0)
  })

  it('are none where the song never rests, or hardly', () => {
    const drone = Array.from({ length: 300 }, (_, i) => ({
      time: i / FPS,
      ref: hz(60),
      mic: hz(60),
    }))
    expect(pushAll(drone).run.restsHeard()).toBe(0)
    // Half a second before its first note.
    const brief = drone.map((f, i) => (i < 30 ? { ...f, ref: 0 } : f))
    expect(pushAll(brief).run.restsHeard()).toBe(0)
  })

  it('are not made by a jump in the song', () => {
    // One breath between two lines, again and again: never a second of it.
    const breath = sung(0.2, (t) => songAt(t) || band(t)).filter(
      (f) => f.time >= 3.5 && f.time < 4.4,
    )
    const hopping = Array.from({ length: 8 }, () => breath).flat()
    expect(pushAll(hopping).run.restsHeard()).toBe(0)
  })
})

describe("the artist's volume", () => {
  const at = (artist: number, frames: HeardFrame[]): HeardFrame[] =>
    frames.map((frame) => ({ ...frame, artist }))

  it('is where it stood while the artist had something to sing', () => {
    expect(pushAll(at(0.8, sung(0.2))).run.artistLevel()).toBeCloseTo(0.8, 9)
    // Off for the rests alone: nobody would hear a difference.
    const rests = sung(0.2).map((f) => ({ ...f, artist: f.ref > 0 ? 0.8 : 0 }))
    expect(pushAll(rests).run.artistLevel()).toBeCloseTo(0.8, 9)
  })

  it('is between the two when it was turned off on the way', () => {
    const verse = sung(0.2)
    const run = [...at(0.8, verse), ...at(0, verse)]
    expect(pushAll(run).run.artistLevel()).toBeCloseTo(0.4, 9)
  })

  it('is taken for full where nobody said, or nothing was sung yet', () => {
    expect(pushAll(sung(0.2)).run.artistLevel()).toBe(1)
    expect(pushAll([]).run.artistLevel()).toBe(1)
  })

  it('has a value of its own for the part under way', () => {
    const { run } = pushAll(at(0, sung(0.2)))
    expect(run.partArtistLevel()).toBe(0)
    run.startPart()
    for (const frame of at(0.8, sung(0.2))) run.push(frame, 0)

    expect(run.partArtistLevel()).toBeCloseTo(0.8, 9)
    expect(run.artistLevel()).toBeCloseTo(0.4, 9)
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
