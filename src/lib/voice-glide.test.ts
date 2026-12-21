// ============================================================
// Voice glide: a contour sung from held notes, measured
// ============================================================

import { describe, expect, it } from 'vitest'
import type { CutVoice, HeldVoice } from './voice-glide'
import { cutVoice, singContour } from './voice-glide'

const RATE = 48_000
const hzOf = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

/**
 * A held "ooh" the way Merc's are: six harmonics under a fixed vowel, so a
 * higher note is not the same sound sped up, and the set's vibrato.
 */
function held(midi: number, seconds = 1.4): HeldVoice {
  const data = new Float32Array(Math.round(seconds * RATE))
  let phase = 0
  for (let n = 0; n < data.length; n++) {
    const t = n / RATE
    const cents = 14 * Math.min(1, t / 0.35) * Math.sin(2 * Math.PI * 5.5 * t)
    const hz = hzOf(midi) * 2 ** (cents / 1200)
    phase += (2 * Math.PI * hz) / RATE
    for (let k = 1; k <= 6; k++) {
      const vowel = 1 / (1 + ((k * hz) / 500) ** 2)
      // Each note's harmonics out of step in their own way, as takes are.
      data[n] += 0.3 * vowel * Math.sin(k * phase + k * midi)
    }
  }
  return { data, rate: RATE, midi, level: 1, from: 0.1, to: 1.3 }
}

const voices: CutVoice[] = [49, 53, 57, 61].map((midi) => cutVoice(held(midi)))

/** The pitch of `x` around `t`, MIDI: the lag it repeats at. */
function pitchAt(x: Float32Array, t: number, near: number): number {
  const from = Math.round(t * RATE)
  const period = RATE / hzOf(near)
  const width = Math.round(3 * period)
  const like = (lag: number): number => {
    let top = 0
    let a = 0
    let b = 0
    for (let n = from; n < from + width; n++) {
      top += x[n] * x[n + lag]
      a += x[n] * x[n]
      b += x[n + lag] * x[n + lag]
    }
    return top / Math.sqrt(a * b)
  }
  let best = Math.round(period * 0.9)
  for (let lag = best; lag <= period * 1.1; lag++) {
    if (like(lag) > like(best)) best = lag
  }
  const [l, m, r] = [like(best - 1), like(best), like(best + 1)]
  const lag = best + (0.5 * (l - r)) / (l - 2 * m + r)
  return 69 + 12 * Math.log2(RATE / lag / 440)
}

/** Its loudness around `t`, dB, over whole periods near enough. */
function levelAt(x: Float32Array, t: number): number {
  const from = Math.round(t * RATE)
  const width = Math.round(0.04 * RATE)
  let sum = 0
  for (let n = from; n < from + width; n++) sum += x[n] * x[n]
  return 10 * Math.log10(sum / width)
}

describe('cutVoice', () => {
  it('cuts a held note at every peak of its fundamental, its vibrato and all', () => {
    const { marks } = voices[2]
    const period = RATE / hzOf(57)

    expect(marks.length).toBeGreaterThan(1.1 * hzOf(57))
    for (let i = 1; i < marks.length; i++) {
      const cents = 1200 * Math.log2(period / (marks[i] - marks[i - 1]))
      expect(Math.abs(cents)).toBeLessThan(18)
    }
  })
})

describe('singContour', () => {
  const slide = (t: number): number =>
    59 - 9 * Math.min(1, Math.max(0, (t - 0.2) / 1))
  const drawn = singContour(voices, slide, 1.5)

  it('is on the contour all the way down, through three recordings', () => {
    for (let t = 0.1; t < 1.3; t += 0.05) {
      // Read over three periods from t: the pitch is that of the middle.
      const middle = slide(t + 2 / hzOf(slide(t)))
      expect(Math.abs(pitchAt(drawn, t, middle) - middle)).toBeLessThan(0.2)
    }
  })

  it('has no steps in its loudness: no dip where one recording hands over to the next', () => {
    const levels: number[] = []
    for (let t = 0.05; t < 1.4; t += 0.01) levels.push(levelAt(drawn, t))

    for (let i = 5; i < levels.length; i++) {
      expect(Math.abs(levels[i] - levels[i - 5])).toBeLessThan(1.5)
    }
  })

  it('goes on past the end of a recording with no gap', () => {
    const long = singContour(voices, () => 57, 4)

    for (let t = 0.05; t < 3.9; t += 0.05) {
      expect(Math.abs(levelAt(long, t) - levelAt(long, 0.5))).toBeLessThan(1)
    }
  })

  it('sings a note past either end from the last recording there is', () => {
    for (const midi of [45, 65]) {
      const past = singContour(voices, () => midi, 0.6)

      expect(Math.abs(pitchAt(past, 0.2, midi) - midi)).toBeLessThan(0.1)
    }
  })

  it('is silence with no recordings', () => {
    expect(singContour([], () => 57, 0.1).every((x) => x === 0)).toBe(true)
  })
})
