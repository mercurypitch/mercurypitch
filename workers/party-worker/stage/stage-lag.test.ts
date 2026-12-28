// ============================================================
// Party stage lag tests — smooth alignment without reversing notes
// ============================================================

import { describe, expect, it } from 'vitest'
import { createStageLag, MAX_STAGE_LAG_SEC, MIC_RETURN_SEC } from './stage-lag'

describe('stageLag', () => {
  it('stays at zero while no microphone has been active in this song', () => {
    const lag = createStageLag()
    expect(lag.step(1000, true, false, 0.4)).toEqual({ lane: 0, lyrics: 0 })
    expect(lag.step(2000, true, false, 0.7)).toEqual({ lane: 0, lyrics: 0 })
  })

  it('eases smoothly toward high lag without ever reversing lane position', () => {
    const lag = createStageLag()
    let prevLanePos = 0
    for (let ms = 0; ms <= 3000; ms += 50) {
      const songPos = ms / 1000
      const { lane } = lag.step(ms, true, true, 0.72)
      const lanePos = Math.max(0, songPos - lane)
      expect(lanePos).toBeGreaterThanOrEqual(prevLanePos)
      prevLanePos = lanePos
    }
    const final = lag.read()
    expect(final.lane).toBeCloseTo(0.72, 3)
    expect(final.lyrics).toBeCloseTo(0.72 - MIC_RETURN_SEC, 3)
  })

  it('holds steady while paused, keeps room lag when muted, and resets on a new song', () => {
    const lag = createStageLag()
    for (let ms = 0; ms <= 1500; ms += 50) lag.step(ms, true, true, 0.5)
    expect(lag.read().lane).toBeCloseTo(0.5, 2)

    // Paused: does not creep toward a new target.
    expect(lag.step(2000, false, true, 0.9).lane).toBeCloseTo(0.5, 2)
    // Muted mid-song: keeps converged lag so notes do not jump forward.
    expect(lag.step(2050, true, false, 0.5).lane).toBeCloseTo(0.5, 2)

    // New song resets cleanly.
    lag.reset()
    expect(lag.read()).toEqual({ lane: 0, lyrics: 0 })
    expect(lag.step(3000, true, false, 0.5)).toEqual({ lane: 0, lyrics: 0 })
  })

  it('clamps extreme or invalid targets and eases downward cleanly', () => {
    const lag = createStageLag()
    for (let ms = 0; ms <= 2500; ms += 50) lag.step(ms, true, true, 2.5)
    expect(lag.read().lane).toBe(MAX_STAGE_LAG_SEC)

    for (let ms = 2550; ms <= 4000; ms += 50) lag.step(ms, true, true, 0.2)
    expect(lag.read().lane).toBeCloseTo(0.2, 2)
    expect(lag.step(4050, true, true, Number.NaN).lane).toBeLessThan(0.2)
  })
})
