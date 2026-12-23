// ============================================================
// Party voiceprint — a singer's pitch through one song
// ============================================================
//
// What is left of a voice when the song is over: a few hundred numbers, enough
// to draw it (voice-corona.ts). The TV makes one from what it judged
// (stage/voice-judge.ts), a phone from what it heard itself (guest-mic.ts).
// It is kept while the page is open and goes nowhere.

/** The share of the way from the first sound of the voice to the last, the
 * pitch as a MIDI number, and 1 where that was on the note. A phone hears its
 * singer and not the song: null. */
export type PrintPoint = readonly [at: number, midi: number, hit: 0 | 1 | null]

export interface VoicePrint {
  points: readonly PrintPoint[]
  /** Portraits to light up with it, the first ones first: the singer's own from
   * the app, then legends of the voice band it was sung in
   * (stage/legend-faces.ts). */
  faces: readonly string[]
}

/** The most points a print has: one for every degree and a half of a circle. */
export const PRINT_POINTS = 240
/** The least a point stands for, in seconds. A few lines of a song make a
 * print of fewer stars, and not of many in one spot. */
const LEAST_STRETCH = 0.25

/** Below this share of a stretch with a voice in it, nobody sang there. */
const SUNG = 1 / 3

export interface PrintReading {
  /** Where in the song, in seconds. */
  time: number
  /** 0 for silence. */
  midi: number
  /** Null where nobody knows. */
  hit: boolean | null
}

/** Sums up everything heard, from the first sound of the voice to the last. */
export function printPoints(readings: readonly PrintReading[]): PrintPoint[] {
  const voiced = readings.filter((reading) => reading.midi > 0)
  if (voiced.length === 0) return []
  const from = voiced[0].time
  const lasts = voiced[voiced.length - 1].time - from
  const count = Math.min(PRINT_POINTS, Math.floor(lasts / LEAST_STRETCH))
  if (count === 0) return []
  const stretch = lasts / count
  const heard: PrintReading[][] = []
  for (const reading of readings) {
    const at = Math.floor((reading.time - from) / stretch)
    if (at < 0 || at >= count) continue
    if (heard[at] === undefined) heard[at] = []
    heard[at].push(reading)
  }
  const points: PrintPoint[] = []
  for (let at = 0; at < count; at += 1) {
    const here = heard[at] ?? []
    const sung = here.filter((reading) => reading.midi > 0)
    if (sung.length === 0 || sung.length < here.length * SUNG) continue
    // The middle one: a detector that jumps an octave for a moment is not it.
    const midi = sung.map((reading) => reading.midi).sort((a, b) => a - b)[
      sung.length >> 1
    ]
    const hits = sung.filter((reading) => reading.hit === true).length
    const isJudged = sung.some((reading) => reading.hit !== null)
    points.push([
      (at + 0.5) / count,
      midi,
      isJudged ? (hits * 2 >= sung.length ? 1 : 0) : null,
    ])
  }
  return points
}
