// ============================================================
// The range's slides: when one starts and ends, and what two of them measure
// ============================================================

import { describe, expect, it } from 'vitest'
import { HINT_SEC, QUIET_SEC } from './first-note'
import { glide, heldWindow, hold, noiseWindow, room, slideWindow, } from './range-frames.test-fixtures'
import { DEEP_MIDI, goesDeep, readRange, readSlide, SLIDE_MAX_SEC, SLIDE_MIN_SEC, slideTaken, } from './range-take'

/** The frames of a slide that is over. */
function slideOf(frames: ReturnType<typeof room>) {
  const reading = readSlide(frames)
  if (reading.kind !== 'done') throw new Error(`not done: ${reading.kind}`)
  return reading.frames
}

describe('readSlide', () => {
  it('waits for a voice, nudges after HINT_SEC, and gives the mic back after QUIET_SEC', () => {
    expect(readSlide([])).toEqual({ kind: 'waiting', nudge: false })
    expect(readSlide(room(0, 3))).toEqual({ kind: 'waiting', nudge: false })
    expect(readSlide(room(0, HINT_SEC + 0.1))).toEqual({
      kind: 'waiting',
      nudge: true,
    })
    expect(readSlide(room(0, QUIET_SEC + 0.1))).toEqual({ kind: 'quiet' })
  })

  it('slides from the start of the voice while the voice goes on', () => {
    const frames = [...room(0, 1), ...glide(1, 52, 46, 1)]

    expect(readSlide(frames)).toEqual({ kind: 'sliding', onset: 1 })
  })

  it('hears a soft slide that was going as the window opened', () => {
    // The voice the screen draws: under the old bar it was never read.
    const soft = glide(0, 52, 46, 1).map((frame) => ({ ...frame, rms: 0.008 }))

    expect(readSlide(soft)).toEqual({ kind: 'sliding', onset: 0 })
  })

  it('takes a breath mid-slide as part of it', () => {
    const frames = [
      ...room(0, 1),
      ...glide(1, 52, 49, 0.8),
      ...room(1.8, 0.7),
      ...glide(2.5, 49, 45, 0.5),
    ]

    expect(readSlide(frames)).toEqual({ kind: 'sliding', onset: 1 })
  })

  it('waits for a voice that comes back just inside the breath', () => {
    // Quiet for 0.8 s, and a tenth of a second of voice as the 0.9 runs out:
    // too new to be a voice yet, and what comes after it is the low end.
    const breath = [...room(0, 1), ...glide(1, 52, 46, 1.6), ...room(2.6, 0.8)]

    expect(readSlide([...breath, ...glide(3.4, 45.8, 45.4, 0.12)])).toEqual({
      kind: 'sliding',
      onset: 1,
    })
    expect(readSlide([...breath, ...glide(3.4, 45.8, 42, 1)])).toEqual({
      kind: 'sliding',
      onset: 1,
    })
    // The same for a slide that has only begun: it is not asked for again.
    const begun = [...room(0, 1), ...glide(1, 52, 49, 1), ...room(2, 0.8)]
    expect(readSlide([...begun, ...glide(2.8, 48.8, 48.4, 0.12)])).toEqual({
      kind: 'sliding',
      onset: 1,
    })
  })

  it('is not kept open by a click as the quiet runs out', () => {
    const rest = [...room(0, 1), ...glide(1, 52, 40, 1.6), ...room(2.6, 0.8)]
    const click = [...rest, ...hold(3.4, 70, 0.05)]

    expect(readSlide([...click, ...room(3.45, 0.1)]).kind).toBe('sliding')
    expect(readSlide([...click, ...room(3.45, 0.3)]).kind).toBe('done')
  })

  it('starts afresh after a sound let go of before it got anywhere', () => {
    // Under a second of voice, then a good second of quiet: a cough, or a
    // start thought better of. It asks again, and the next voice is the slide.
    const stub = [...room(0, 1), ...glide(1, 52, 49, 0.8), ...room(1.8, 1.2)]

    expect(readSlide(stub)).toEqual({ kind: 'waiting', nudge: true })
    expect(readSlide([...stub, ...glide(3, 52, 46, 1)])).toEqual({
      kind: 'sliding',
      onset: 3,
    })
  })

  it('takes a slide that comes long after a false start from its own start', () => {
    // An "ok", some seconds to think, and the slide, more than SLIDE_MAX_SEC
    // after the "ok" began: as it comes in, that was no slide going on.
    const start = [...room(0, 1), ...hold(1, 50, 0.6), ...room(1.6, 8.4)]
    const slide = [...glide(10, 57, 45, 3), ...hold(13, 45, 0.4)]

    expect(readSlide([...start, ...slide.slice(0, 5)])).toEqual({
      kind: 'waiting',
      nudge: true,
    })
    expect(readSlide([...start, ...slide.slice(0, 50)])).toEqual({
      kind: 'sliding',
      onset: 10,
    })
    expect(slideOf([...start, ...slide, ...room(13.4, 1)])[0].t).toBe(10)
  })

  it('ends a slide at the quiet after it, keeping its frames from its start on', () => {
    const frames = slideWindow(52, 40)

    const slide = slideOf(frames)

    expect(slide[0].t).toBe(1)
    expect(slide.at(-1)?.t).toBe(frames.at(-1)?.t)
    expect(slide.some((frame) => frame.f0 > 0)).toBe(true)
  })

  it('ends a slide that never stops SLIDE_MAX_SEC after its start', () => {
    const frames = [...room(0, 1), ...hold(1, 52, SLIDE_MAX_SEC + 0.5)]

    const slide = slideOf(frames)

    expect(slide[0].t).toBe(1)
    expect(slide.at(-1)?.t).toBeLessThanOrEqual(1 + SLIDE_MAX_SEC)
    expect(slide.at(-1)?.t).toBeGreaterThan(1 + SLIDE_MAX_SEC - 0.02)
  })
})

describe('slideTaken', () => {
  it('is a slide in progress, once there is enough of it to read', () => {
    const enough = [...room(0, 1), ...glide(1, 52, 42, SLIDE_MIN_SEC + 0.2)]

    const taken = slideTaken(enough)

    expect(taken).not.toBeNull()
    expect(taken?.[0].t).toBeLessThanOrEqual(1)
    expect(taken?.at(-1)?.t).toBe(enough.at(-1)?.t)
  })

  it('is nothing before that, nor with no voice at all', () => {
    expect(slideTaken([])).toBeNull()
    expect(slideTaken(room(0, 3))).toBeNull()
    expect(
      slideTaken([...room(0, 1), ...glide(1, 52, 47, SLIDE_MIN_SEC - 0.4)]),
    ).toBeNull()
  })
})

describe('readRange', () => {
  it('measures the two slides together: down to E2, up to G4', () => {
    const down = slideOf(slideWindow(52, 40))
    const up = slideOf(slideWindow(45, 67))

    const outcome = readRange([down, up])

    expect(outcome.kind).toBe('range')
    if (outcome.kind !== 'range') return
    expect(outcome.range).toMatchObject({
      lowNote: 'E2',
      highNote: 'G4',
      semitones: 27,
    })
  })

  it('calls one note held on both slides narrow, not a range', () => {
    const held = slideOf(heldWindow(57))

    expect(readRange([held, held]).kind).toBe('narrow')
  })

  it('counts a fourth as a range, and a major third as a held note', () => {
    const at = (high: number) => [
      [...hold(1, 52, 0.5), ...hold(1.5, high, 0.5)],
    ]

    // E3 to A3, and E3 to G#3.
    expect(readRange(at(57)).kind).toBe('range')
    expect(readRange(at(56)).kind).toBe('narrow')
  })

  it('finds no slide, and no range, in sound with no pitch in it', () => {
    const loud = noiseWindow(3)

    expect(readSlide(loud)).toEqual({ kind: 'waiting', nudge: false })
    expect(readRange([loud, loud])).toEqual({ kind: 'unheard' })
  })
})

describe('goesDeep', () => {
  it('is a slide down that gets to C3, and no slide that stops above it', () => {
    expect(goesDeep(slideWindow(57, DEEP_MIDI))).toBe(true)
    expect(goesDeep(slideWindow(57, 40))).toBe(true)
    expect(goesDeep(slideWindow(64, DEEP_MIDI + 2))).toBe(false)
  })

  it('is not said of a slide nothing was heard in', () => {
    expect(goesDeep([])).toBe(false)
    expect(goesDeep(noiseWindow(3))).toBe(false)
  })
})
