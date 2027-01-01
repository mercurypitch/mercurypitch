// ============================================================
// TV stage stills — when a picture is painted, and what is stamped of it
// ============================================================

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { recordingContext, recordingSprites } from './recording-context.fixture'
import { createStills, drawStillText, stampStill, wholeBox } from './stills'

const TITLE = {
  slot: 'title',
  text: 'River Road',
  font: '600 40px sans-serif',
  px: 40,
  color: '#fff',
  align: 'left',
  x: 96,
  y: 110.4,
} as const

let sprites = recordingSprites()
let stills = createStills(sprites.factory)
beforeEach(() => {
  sprites = recordingSprites()
  stills = createStills(sprites.factory)
})

/** One frame that writes these lines: what it wrote, and what it stamped. */
function frame(...lines: (typeof TITLE | Record<string, unknown>)[]) {
  const { ctx, texts, images } = recordingContext()
  stills.frame()
  for (const line of lines)
    drawStillText(ctx, stills, { ...TITLE, ...line } as typeof TITLE)
  return {
    texts: texts.map(({ text }) => text),
    images: images.map(({ key }) => key),
    boxes: images.map(({ box }) => box),
  }
}

describe('a line of text that stands still', () => {
  it('is written the first time, and stamped from its picture after that', () => {
    expect(frame({})).toMatchObject({ texts: ['River Road'], images: [] })
    expect(frame({})).toMatchObject({ texts: [], images: ['still:title'] })
    expect(frame({})).toMatchObject({ texts: [], images: ['still:title'] })
    expect(sprites.painted).toEqual(['still:title'])
  })

  it('is stamped on whole pixels, with room for accents and tails', () => {
    frame({})
    const [box] = frame({}).boxes

    for (const side of [box.x, box.y, box.w, box.h])
      expect(Number.isInteger(side)).toBe(true)
    expect(box.x).toBeLessThan(TITLE.x)
    expect(box.y).toBeLessThanOrEqual(TITLE.y - 30)
    expect(box.y + box.h).toBeGreaterThanOrEqual(TITLE.y + 30)
    expect(box.x + box.w).toBeGreaterThan(TITLE.x + 10 * 20)
  })

  it('is written again when it changes, on the canvas it had', () => {
    frame({})
    frame({})
    expect(frame({ text: 'Road' })).toMatchObject({ texts: ['Road'] })
    expect(frame({ text: 'Road' })).toMatchObject({ images: ['still:title'] })
    expect(sprites.painted).toEqual(['still:title'])
    // One that is longer than any before it needs a larger one.
    frame({ text: 'A much longer road' })
    frame({ text: 'A much longer road' })
    expect(sprites.painted).toEqual(['still:title', 'still:title'])
  })

  it.each([
    { color: '#ff6bb0' },
    { font: '700 40px sans-serif' },
    { align: 'right' },
    { x: 97 },
    { y: 111 },
  ])('is written again when only this changes: %o', (change) => {
    frame({})
    frame({})
    expect(frame(change)).toMatchObject({ texts: ['River Road'], images: [] })
  })

  it('is written as it always was while it changes with every frame', () => {
    for (let y = 0; y < 5; y += 1)
      expect(frame({ y })).toMatchObject({ texts: ['River Road'], images: [] })
    expect(sprites.painted).toEqual([])
  })

  it('draws nothing for a blank', () => {
    expect(frame({ text: ' ' })).toMatchObject({ texts: [], images: [] })
  })
})

describe('the pictures of a screen', () => {
  const NEXT = { slot: 'next', text: 'and then home' }

  it('are painted one in a frame, so that none comes late', () => {
    frame({}, NEXT)
    expect(frame({}, NEXT)).toMatchObject({
      texts: ['and then home'],
      images: ['still:title'],
    })
    expect(frame({}, NEXT)).toMatchObject({
      texts: [],
      images: ['still:title', 'still:next'],
    })
  })

  it('are forgotten with the screen they were painted for', () => {
    frame({})
    frame({})
    stills.forget()
    expect(frame({})).toMatchObject({ texts: ['River Road'], images: [] })
    expect(frame({})).toMatchObject({ images: ['still:title'] })
  })

  it('are done without where no canvas can be made, and not asked for again', () => {
    const factory = vi.fn(() => null)
    stills = createStills(factory)
    for (let at = 0; at < 4; at += 1)
      expect(frame({})).toMatchObject({ texts: ['River Road'], images: [] })
    expect(factory).toHaveBeenCalledTimes(1)
  })
})

describe('a part of a picture', () => {
  it('goes where it belongs on the stage, from where the picture has it', () => {
    const drawImage = vi.fn()
    const ctx = { drawImage } as unknown as CanvasRenderingContext2D
    const image = {} as CanvasImageSource
    const still = { image, box: wholeBox(100.5, 200.5, 300, 60) }

    expect(still.box).toEqual({ x: 100, y: 200, w: 301, h: 61 })
    stampStill(ctx, still, { x: 150, y: 200, w: 40, h: 61 }, 61)
    expect(drawImage).toHaveBeenCalledWith(
      ...[image, 50, 61, 40, 61, 150, 200, 40, 61],
    )
  })
})
