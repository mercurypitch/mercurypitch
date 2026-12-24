import { describe, expect, it } from 'vitest'
import { createStemMixerFrameScheduler } from '@/features/stem-mixer/frame-scheduler'

describe('Stem Mixer frame scheduler', () => {
  it('presents every browser frame while bounding analysis cadence', () => {
    const scheduler = createStemMixerFrameScheduler(30)
    const frames = Array.from(
      { length: 7 },
      (_, index) => Math.floor(index * (1000 / 60) * 10) / 10_000,
    )
    const decisions = frames.map((timestamp) => scheduler.next(timestamp))

    expect(decisions.every((decision) => decision.present)).toBe(true)
    expect(decisions.filter((decision) => decision.analyze)).toHaveLength(4)
  })

  it('resets analysis without dropping the next presentation frame', () => {
    const scheduler = createStemMixerFrameScheduler(30)

    expect(scheduler.next(1)).toEqual({ present: true, analyze: true })
    expect(scheduler.next(1.01)).toEqual({ present: true, analyze: false })
    scheduler.reset()
    expect(scheduler.next(1.01)).toEqual({ present: true, analyze: true })
  })

  it('rejects invalid clocks without presenting stale state', () => {
    const scheduler = createStemMixerFrameScheduler(30)

    expect(scheduler.next(Number.NaN)).toEqual({
      present: false,
      analyze: false,
    })
  })

  it('caps presentation when the device asks for one (television tier)', () => {
    const scheduler = createStemMixerFrameScheduler(15, 30)
    // Seven display frames at 60 Hz should present four times at a 30 Hz cap.
    const frames = Array.from(
      { length: 7 },
      (_, index) => Math.floor(index * (1000 / 60) * 10) / 10_000,
    )
    const decisions = frames.map((timestamp) => scheduler.next(timestamp))

    expect(decisions.filter((decision) => decision.present)).toHaveLength(4)
    expect(decisions.filter((decision) => decision.analyze)).toHaveLength(2)
  })

  it('never analyses a frame it is not presenting', () => {
    const scheduler = createStemMixerFrameScheduler(30, 30)
    const decisions = Array.from({ length: 20 }, (_, index) =>
      scheduler.next(index / 60),
    )

    expect(
      decisions.every((decision) => !decision.analyze || decision.present),
    ).toBe(true)
  })

  describe('while a singer is scored', () => {
    /** What the device tiers cap analysis and drawing at. */
    const DEVICES = [
      ['a fast one', 30, Number.POSITIVE_INFINITY],
      ['a phone with four cores', 24, 45],
      ['a television', 15, 30],
    ] as const
    const SECONDS = 10

    /** The frames of a display, its clock rounded to 0.1 ms as browsers do. */
    const display = (hz: number): number[] =>
      Array.from(
        { length: hz * SECONDS },
        (_, index) => Math.floor(index * (1000 / hz) * 10) / 10_000,
      )

    // The judge of a run counts moments, and tells the song on the speakers
    // from a singer by how exact it is (whose-voice.ts). At 15 a second it
    // gave the song a score of its own, and a singer half a verse too little.
    it.each(DEVICES)(
      'reads the microphone thirty times a second, evenly, on %s',
      (_, analysis, presentation) => {
        for (const hz of [60, 90, 120]) {
          const scheduler = createStemMixerFrameScheduler(
            analysis,
            presentation,
            () => true,
          )
          const read = display(hz).filter((at) => scheduler.next(at).analyze)
          expect(read, `${hz} Hz`).toHaveLength(30 * SECONDS)
          const gaps = read.slice(1).map((at, index) => at - read[index])
          expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(0.001)
        }
      },
    )

    it('draws no more often for it', () => {
      const drawn = (scoring: boolean): number => {
        const scheduler = createStemMixerFrameScheduler(24, 45, () => scoring)
        return display(120).filter((at) => scheduler.next(at).present).length
      }
      expect(drawn(true)).toBe(drawn(false))
    })

    it('keeps to the pace of the device again once the microphone is off', () => {
      let scoring = true
      const scheduler = createStemMixerFrameScheduler(24, 45, () => scoring)
      const frames = display(60)
      const half = frames.length / 2
      const read = frames.filter((at, index) => {
        scoring = index < half
        return scheduler.next(at).analyze
      })
      expect(read.filter((at) => at < SECONDS / 2)).toHaveLength(150)
      expect(read.filter((at) => at >= SECONDS / 2)).toHaveLength(75)
    })
  })
})
