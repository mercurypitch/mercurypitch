// ============================================================
// The circles a listening mic sends out, fed frame by frame
// ============================================================

import { describe, expect, it } from 'vitest'
import type { MicWaves, WaveReach } from './mic-waves'
import { createMicWaves, discScale, glowLook, LEVEL_FLOOR, REACH, REACH_SMALL, smoothLevel, STEP_AT, STEP_WAVES, stepLook, stillWaves, voiceLevel, WAVE_LIFE, waveBox, waveLook, } from './mic-waves'

const FRAME = 1 / 60

/** `seconds` of frames at a level: the times (s) at which a circle left. */
function leaves(air: MicWaves, level: number, seconds: number): number[] {
  const at: number[] = []
  for (let t = FRAME; t <= seconds + 1e-9; t += FRAME) {
    air.step(FRAME, level, true)
    if (air.waves.some((wave) => wave.age === 0)) at.push(t)
  }
  return at
}

const inTheAir = (air: MicWaves): number =>
  air.waves.filter((wave) => wave.age < WAVE_LIFE).length

/** How far from the mic's middle a circle is drawn, in the disc's radii. */
const radius = (scale: number, reach: WaveReach): number =>
  scale * waveBox(reach)

/** A level after `ms` of one target, a frame every 16 ms. */
function after(from: number, target: number, ms: number): number {
  let level = from
  for (let t = 0; t < ms; t += 16) level = smoothLevel(level, target, 16)
  return level
}

describe('a mic that listens sends circles out', () => {
  it('sends the first at once and one every 0.8 s in the quiet, voice or none', () => {
    const at = leaves(createMicWaves(), 0, 3.6)

    expect(at[0]).toBeCloseTo(FRAME, 5)
    const gaps = at.slice(1).map((t, i) => t - at[i])
    expect(gaps).toHaveLength(4)
    for (const gap of gaps) expect(Math.abs(gap - 0.8)).toBeLessThan(0.02)
  })

  it('sends them more than twice as often to a full voice', () => {
    const quiet = leaves(createMicWaves(), 0, 8).length
    const loud = leaves(createMicWaves(), 1, 8).length

    expect(loud).toBeGreaterThan(quiet * 2)
  })

  it('has a circle to send whatever the voice does: none is taken back early', () => {
    const air = createMicWaves()
    let taken = 0
    for (let i = 0; i < 60 * 30; i++) {
      const before = air.waves.map((wave) => wave.age)
      air.step(FRAME, 1, true)
      air.waves.forEach((wave, k) => {
        if (wave.age === 0 && before[k] + FRAME < WAVE_LIFE) taken += 1
      })
    }

    expect(taken).toBe(0)
    expect(inTheAir(air)).toBeGreaterThan(5)
  })

  it('sends no more once it closes, and those in the air go on and end', () => {
    const air = createMicWaves()
    leaves(air, 1, 2)
    const flying = inTheAir(air)

    for (let t = 0; t < 1; t += FRAME) air.step(FRAME, 0, false)
    const later = inTheAir(air)
    for (let t = 0; t < WAVE_LIFE; t += FRAME) air.step(FRAME, 0, false)

    expect(later).toBeGreaterThan(0)
    expect(later).toBeLessThan(flying)
    expect(inTheAir(air)).toBe(0)
  })

  it('starts afresh after a clear: none in the air, and one leaves at once', () => {
    const air = createMicWaves()
    leaves(air, 1, 2)

    air.clear()

    expect(inTheAir(air)).toBe(0)
    expect(leaves(air, 0, 0.1)).toHaveLength(1)
  })
})

describe('a circle in the air', () => {
  for (const [name, reach] of [
    ['the big mic', REACH],
    ['the small one', REACH_SMALL],
  ] as const) {
    it(`goes from the disc's edge outward and is gone at its end (${name})`, () => {
      const looks = Array.from({ length: 101 }, (_, i) =>
        waveLook({ age: (WAVE_LIFE * i) / 100, loud: 0.5 }, 0, reach),
      )
      const far = looks.map((look) => radius(look.scale, reach))

      expect(far[0]).toBeCloseTo(reach.from, 5)
      expect(far[0]).toBeGreaterThanOrEqual(1)
      for (let i = 1; i < far.length; i++)
        expect(far[i]).toBeGreaterThanOrEqual(far[i - 1])
      expect(far[100]).toBeLessThanOrEqual(reach.loud)
      expect(looks[0].opacity).toBe(0)
      expect(looks[100].opacity).toBe(0)
      expect(looks[10].opacity).toBeGreaterThan(0.6)
    })
  }

  it('goes further and stays brighter the louder the voice sent it', () => {
    const at = WAVE_LIFE * 0.5
    const quiet = waveLook({ age: at, loud: 0 }, 0, REACH)
    const loud = waveLook({ age: at, loud: 1 }, 0, REACH)

    expect(loud.scale).toBeGreaterThan(quiet.scale)
    expect(loud.opacity).toBeGreaterThan(quiet.opacity)
  })

  it('answers a voice that comes after it left, near the mic most of all', () => {
    const lift = (age: number): number =>
      waveLook({ age, loud: 0 }, 1, REACH).opacity -
      waveLook({ age, loud: 0 }, 0, REACH).opacity

    expect(lift(WAVE_LIFE * 0.2)).toBeGreaterThan(0.08)
    expect(lift(WAVE_LIFE * 0.8)).toBeLessThan(0.03)
  })

  it('never falls back toward the mic as the voice stops', () => {
    for (const start of [0.1, 0.4, 0.8, 1.2, 1.7]) {
      let level = 1
      let last = 0
      for (let age = start; age < WAVE_LIFE; age += 0.016) {
        level = smoothLevel(level, 0, 16)
        const now = waveLook({ age, loud: 0 }, level, REACH).scale
        expect(now).toBeGreaterThanOrEqual(last)
        last = now
      }
    }
  })
})

describe('the glow and the disc under a voice', () => {
  it('leaves a little glow in the quiet and lights it with the voice', () => {
    const quiet = glowLook(0)
    const loud = glowLook(1)

    expect(quiet.opacity).toBeGreaterThan(0)
    expect(loud.opacity).toBeGreaterThan(quiet.opacity * 2)
    expect(loud.scale).toBeGreaterThan(quiet.scale)
  })

  it('pops the disc once as the mic opens, then swells it a little with the voice', () => {
    expect(discScale(0, 0)).toBe(1)
    expect(discScale(0, 0.13)).toBeGreaterThan(1.05)
    expect(discScale(0, 1)).toBe(1)
    expect(discScale(1, 1)).toBeGreaterThan(1.02)
    expect(discScale(1, 1)).toBeLessThan(1.05)
  })
})

describe('a still picture of it', () => {
  it('has the circles as far apart as ones sent steadily would be', () => {
    const quiet = stillWaves(0).filter((wave) => wave.age < WAVE_LIFE)
    const loud = stillWaves(1).filter((wave) => wave.age < WAVE_LIFE)

    expect(quiet.length).toBeGreaterThan(1)
    expect(loud.length).toBeGreaterThan(quiet.length)
    expect(quiet[1].age - quiet[0].age).toBeCloseTo(0.8, 5)
  })
})

describe('reduced motion', () => {
  const at = (level: number, i: number) => stepLook(i, level, REACH)

  it('stands the circles still, and shows them with no voice too', () => {
    for (let i = 0; i < STEP_WAVES; i++) {
      expect(at(0, i).scale).toBe(at(1, i).scale)
      expect(at(0, i).opacity).toBeGreaterThan(0.1)
    }
    expect(at(0, STEP_WAVES).opacity).toBe(0)
  })

  it('lights one more circle at each step of the voice, from the mic outward', () => {
    const lit = (level: number): number =>
      Array.from({ length: STEP_WAVES }, (_, i) => i).filter(
        (i) => at(level, i).opacity > at(0, i).opacity,
      ).length

    expect(STEP_AT.map((level) => lit(level))).toEqual([1, 2, 3])
    expect(lit(STEP_AT[0] / 2)).toBe(0)
  })
})

describe('how loud the voice is to the mic', () => {
  it('rises to a voice faster than it falls back to silence', () => {
    const risen = after(0, 1, 96)
    const fallen = after(1, 0, 96)

    expect(risen).toBeGreaterThan(0.85)
    expect(fallen).toBeGreaterThan(0.6)
  })

  it('settles back to rest within a second of silence', () => {
    expect(after(1, 0, 1000)).toBeLessThan(0.05)
  })

  it('holds still when the level holds still', () => {
    expect(smoothLevel(0.4, 0.4, 16)).toBe(0.4)
    expect(smoothLevel(0.4, 1, 0)).toBe(0.4)
  })

  it('reads the room under -45 dBFS as silence and a full voice as full', () => {
    expect(voiceLevel(0)).toBe(0)
    // The hum of a room at -50 to -45 dBFS: silence, not a little below it.
    expect(voiceLevel(LEVEL_FLOOR / 2)).toBe(0)
    expect(voiceLevel(LEVEL_FLOOR)).toBe(0)
    expect(voiceLevel(Number.NaN)).toBe(0)
    expect(voiceLevel(1)).toBe(1)
    expect(voiceLevel(0.5)).toBeGreaterThan(voiceLevel(0.3))
  })
})
