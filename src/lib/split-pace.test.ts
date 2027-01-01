import { describe, expect, it } from 'vitest'
import { splitMinutesExpected, splitMinutesLeft } from './split-pace'

const MINUTE = 60_000

describe('the time a song still takes on this device', () => {
  it('is unknown until the first part is done', () => {
    expect(
      splitMinutesLeft({ startedAt: 0, percent: 0, at: 0 }, MINUTE),
    ).toBeNull()
  })

  it('comes from the pace of the parts that are done', () => {
    // A tenth in one minute: nine more.
    const progress = { startedAt: 0, percent: 10, at: MINUTE }
    expect(splitMinutesLeft(progress, MINUTE)).toBe(9)
  })

  it('leaves out the load before the first part', () => {
    const progress = { startedAt: 5 * MINUTE, percent: 10, at: 6 * MINUTE }
    expect(splitMinutesLeft(progress, 6 * MINUTE)).toBe(9)
  })

  it('goes down while a part is being worked on', () => {
    const progress = { startedAt: 0, percent: 10, at: MINUTE }
    expect(splitMinutesLeft(progress, 2 * MINUTE)).toBe(8)
  })

  it('rounds up to whole minutes', () => {
    const progress = { startedAt: 0, percent: 50, at: 1.2 * MINUTE }
    expect(splitMinutesLeft(progress, 1.2 * MINUTE)).toBe(2)
  })

  it('never falls under one minute while the song is not done', () => {
    const progress = { startedAt: 0, percent: 90, at: MINUTE }
    expect(splitMinutesLeft(progress, 30 * MINUTE)).toBe(1)
  })

  it('has nothing to say about a song that is done, or a clock set back', () => {
    expect(
      splitMinutesLeft({ startedAt: 0, percent: 100, at: MINUTE }, MINUTE),
    ).toBeNull()
    expect(
      splitMinutesLeft({ startedAt: MINUTE, percent: 10, at: 0 }, MINUTE),
    ).toBeNull()
  })
})

describe('the time a song will take, before it has begun', () => {
  it('follows the length of the song, from a fast device to a slow one', () => {
    expect(splitMinutesExpected(190)).toEqual({ from: 6, to: 23 })
    expect(splitMinutesExpected(60)).toEqual({ from: 2, to: 8 })
  })

  it('has nothing to say about a song of unknown length', () => {
    expect(splitMinutesExpected(null)).toBeNull()
    expect(splitMinutesExpected(0)).toBeNull()
  })
})
