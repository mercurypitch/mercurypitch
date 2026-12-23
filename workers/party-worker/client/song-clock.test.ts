import { describe, expect, it } from 'vitest'
import { createSongClock } from './song-clock'

describe('song clock', () => {
  it('runs smoothly on a player that renews its time four times a second', () => {
    const clock = createSongClock()
    let last = clock.read(10, 0, true)
    let worst = 0
    for (let now = 50; now <= 10_000; now += 50) {
      const raw = 10 + Math.floor(now / 250) * 0.25
      const position = clock.read(raw, now, true)
      worst = Math.max(worst, Math.abs(position - last - 0.05))
      last = position
      expect(Math.abs(position - (10 + now / 1000))).toBeLessThan(0.05)
    }
    expect(worst).toBeLessThan(0.02)
  })

  it('jumps with a seek, and stands still while paused', () => {
    const clock = createSongClock()
    clock.read(10, 0, true)
    expect(clock.read(60, 50, true)).toBe(60)
    expect(clock.read(60.05, 100, false)).toBe(60.05)
    expect(clock.read(60.05, 5000, false)).toBe(60.05)
  })

  it('stops when the song stops to load, and carries on after it', () => {
    const clock = createSongClock()
    clock.read(10, 0, true)
    expect(clock.read(10, 500, true)).toBeCloseTo(10.5)
    expect(clock.read(10, 1000, true)).toBe(10)
    expect(clock.read(10.1, 1050, true)).toBeCloseTo(10.06, 1)
  })
})
