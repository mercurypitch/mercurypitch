import { describe, expect, it } from 'vitest'
import { changedTune } from './changed-tune'

const LENGTHS = [3, 4, 5, 6, 7, 8, 9]

/** Every tune the generator makes over a lot of draws, at each length. */
const tunes = LENGTHS.flatMap((length) =>
  Array.from({ length: 300 }, () => changedTune(length)),
)

describe('changedTune', () => {
  it('plays the same tune twice with exactly one note moved', () => {
    for (const tune of tunes) {
      const moved = tune.first.flatMap((degree, i) =>
        degree === tune.second[i] ? [] : [i],
      )
      expect(moved).toEqual([tune.changed])
      expect(tune.second).toHaveLength(tune.first.length)
    }
  })

  it('moves it two or three steps, so the ear is asked to remember and not to split a step', () => {
    for (const tune of tunes) {
      const by = Math.abs(tune.second[tune.changed] - tune.first[tune.changed])
      expect([2, 3]).toContain(by)
    }
  })

  it('keeps every note on the ladder the instrument draws', () => {
    for (const tune of tunes) {
      for (const degree of [...tune.first, ...tune.second]) {
        expect(degree).toBeGreaterThanOrEqual(1)
        expect(degree).toBeLessThanOrEqual(8)
      }
    }
  })

  it('can move any note, the first and the last included', () => {
    for (const length of LENGTHS) {
      const changed = new Set(
        tunes
          .filter((tune) => tune.first.length === length)
          .map((tune) => tune.changed),
      )
      expect(changed.size, `${length} notes`).toBe(length)
    }
  })

  it('leaves the note it is told to, and can still move every other', () => {
    for (const length of LENGTHS) {
      for (let keep = 0; keep < length; keep++) {
        const changed = new Set(
          Array.from(
            { length: 300 },
            () => changedTune(length, Math.random, keep).changed,
          ),
        )
        expect(changed.has(keep), `note ${keep} of ${length}`).toBe(false)
        expect(changed.size, `note ${keep} of ${length}`).toBe(length - 1)
      }
    }
  })

  it('does not move a note onto the one beside it while another place is free', () => {
    for (const { first, second, changed } of tunes) {
      const beside = [first[changed - 1], first[changed + 1]]
      const free = [-3, -2, 2, 3]
        .map((move) => first[changed] + move)
        .filter((degree) => degree >= 1 && degree <= 8)
        .filter((degree) => !beside.includes(degree))
      if (free.length > 0) expect(beside).not.toContain(second[changed])
    }
  })
})
