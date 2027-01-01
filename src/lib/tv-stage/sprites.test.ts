// ============================================================
// TV stage sprites tests — painted once per size, stamped after that
// ============================================================
//
// A frame asks for every sprite it stamps; the cache must paint each only
// the first time, paint again for a new size, and forget them all when the
// screen changes. And the stage's own frames ask for no blur at all: every
// blur is painted into a sprite, once.

import { describe, expect, it } from 'vitest'
import type { TvStageState } from '@/lib/tv-stage/model'
import { LONG_AGO } from '@/lib/tv-stage/model'
import { recordingContext, recordingSprites, } from '@/lib/tv-stage/recording-context.fixture'
import { createTvStageView, drawTvStage } from '@/lib/tv-stage/renderer'
import type { CapsuleSprite } from '@/lib/tv-stage/sprites'
import { createSpriteCache, longCapsule, stampCapsule, stampLongCapsule, } from '@/lib/tv-stage/sprites'

const SIZE = { width: 40, height: 20 }

describe('the sprite cache', () => {
  it('paints a sprite the first time it is asked for, and hands back the same one after', () => {
    const { factory, painted } = recordingSprites()
    const sprites = createSpriteCache(factory)
    let paints = 0
    const paint = (): void => {
      paints += 1
    }

    const first = sprites.get('note:glass:30', SIZE, paint)
    const again = sprites.get('note:glass:30', SIZE, paint)

    expect(paints).toBe(1)
    expect(painted).toEqual(['note:glass:30'])
    expect(again).toBe(first)
    expect(first).toMatchObject({ width: 40, height: 20 })
  })

  it('paints anew for another size', () => {
    const sprites = createSpriteCache(recordingSprites().factory)
    let paints = 0
    const paint = (): void => {
      paints += 1
    }

    sprites.get('note:glass:30', SIZE, paint)
    sprites.get('note:glass:60', { width: 80, height: 40 }, paint)

    expect(paints).toBe(2)
  })

  it('forgets every sprite when the screen changes scale, and keeps them while it does not', () => {
    const sprites = createSpriteCache(recordingSprites().factory)
    let paints = 0
    const paint = (): void => {
      paints += 1
    }

    sprites.screen(1920, 1080, 1)
    sprites.get('panel', SIZE, paint)
    sprites.screen(1920, 1080, 1)
    sprites.get('panel', SIZE, paint)
    sprites.screen(3840, 2160, 2)
    sprites.get('panel', SIZE, paint)

    expect(paints).toBe(2)
  })

  it('keeps the sprites of the last two sizes at the same scale, and no more', () => {
    const sprites = createSpriteCache(recordingSprites().factory)
    const painted: string[] = []
    const show = (height: number): void => {
      sprites.screen(1345, height, 1)
      for (const key of ['dot', `panel:${String(height)}`])
        sprites.get(key, SIZE, () => painted.push(key))
    }

    show(860)
    expect(painted.splice(0)).toEqual(['dot', 'panel:860'])
    // A slider opens below the stage, closes, and opens again.
    show(745)
    expect(painted.splice(0)).toEqual(['panel:745'])
    show(860)
    show(745)
    expect(painted.splice(0)).toEqual([])
    // A third size takes the place of the one before the last.
    show(700)
    show(860)
    expect(painted.splice(0)).toEqual(['panel:700', 'panel:860'])
  })

  it('draws without a sprite where no canvas can be made, and does not keep asking', () => {
    let asked = 0
    const sprites = createSpriteCache(() => {
      asked += 1
      return null
    })

    expect(sprites.get('panel', SIZE, () => undefined)).toBeNull()
    expect(sprites.get('panel', SIZE, () => undefined)).toBeNull()
    expect(asked).toBe(1)
  })
})

/** Which column of the short capsule each column of a canvas shows, by x, and
 * how far down its picture sits. Its middle is the same all along. */
type Columns = Map<number, string>
const SHORT = 'short'

function columnCanvas() {
  const columns: Columns = new Map()
  const rows = new Set<string>()
  const drawImage = (image: unknown, ...at: number[]): void => {
    const [sx, sy, sw, , x, y, w, h] = at
    rows.add(`${String(y - sy)}: ${String(y)} to ${String(y + h)}`)
    for (let n = 0; n < w; n += 1) {
      const from = sw === w ? String(sx + n) : 'middle'
      const shows = image === SHORT ? from : (image as Columns).get(sx + n)
      columns.set(x + n, shows ?? 'nothing')
    }
  }
  const ctx = { drawImage } as unknown as CanvasRenderingContext2D
  return { ctx, columns, rows }
}

describe('a capsule stretched ahead', () => {
  const CAPSULE: CapsuleSprite = {
    sprite: {
      image: SHORT as unknown as CanvasImageSource,
      width: 82,
      height: 78,
    },
    height: 30,
    pad: 24,
  }
  const CUT = { x: 96, y: 40, w: 1728, h: 400 }
  const sprites = createSpriteCache(() => {
    const { ctx, columns } = columnCanvas()
    return { ctx, done: () => columns as unknown as CanvasImageSource }
  })
  const long = longCapsule(sprites, 'long', CAPSULE, CUT.w)!

  it.each([
    ['a short note', { x0: 300.4, x1: 360.2, y: 200.3 }],
    ['a bead', { x0: 300, x1: 309, y: 200 }],
    ['one exactly as long as it is tall', { x0: 300, x1: 330, y: 200 }],
    ['a long note', { x0: 200, x1: 1700, y: 200 }],
    ['one that runs off the left', { x0: -900, x1: 300, y: 200 }],
    ['one whose end just leaves', { x0: -900, x1: 101, y: 200 }],
    ['one that comes in from the right', { x0: 1700, x1: 2600, y: 200 }],
    ['one longer than the screen', { x0: -3000, x1: 5000, y: 200 }],
    ['one at the top of the lane', { x0: 300, x1: 500, y: 60 }],
  ])('looks as if it was stretched now: %s', (_, at) => {
    const now = columnCanvas()
    const ahead = columnCanvas()
    stampCapsule(now.ctx, CAPSULE, at)
    stampLongCapsule(ahead.ctx, long, at, CUT)

    const inside = (x: number): boolean => x >= CUT.x && x < CUT.x + CUT.w
    const seen = [...now.columns].filter(([x]) => inside(x))
    expect([...ahead.columns].sort(([a], [b]) => a - b)).toEqual(
      seen.sort(([a], [b]) => a - b),
    )
    const top = Math.round(at.y - 39)
    const from = Math.max(top, CUT.y)
    expect([...ahead.rows]).toEqual([
      `${String(top)}: ${String(from)} to ${String(top + 78)}`,
    ])
  })

  it('takes two stamps, and none where nothing of it shows', () => {
    const stamps = (x0: number, x1: number): number => {
      const { ctx, images } = recordingContext()
      stampLongCapsule(ctx, long, { x0, x1, y: 200 }, CUT)
      return images.length
    }

    expect(stamps(300, 500)).toBe(2)
    expect(stamps(-500, -100)).toBe(0)
    expect(stamps(2000, 2300)).toBe(0)
  })
})

describe('a frame of the stage', () => {
  const state: TvStageState = {
    song: {
      v: 1,
      kind: 'song',
      title: 'River Road',
      duration: 60,
      notes: [
        { t0: 9, t1: 10.2, midi: 64 },
        { t0: 10.4, t1: 11, midi: 67 },
        { t0: 12, t1: 13, midi: 60 },
      ],
      lyrics: [],
    },
    clock: { at: 0, position: 10, playing: false, rate: 1 },
    trail: [
      [9.5, 64.1],
      [9.6, 64],
      [9.7, 63.9],
      [9.8, 64.2],
    ],
    score: null,
    turn: LONG_AGO,
  }

  it('paints its sprites on the first frame and only stamps them on the next', () => {
    const { factory, painted } = recordingSprites()
    const view = createTvStageView(factory)
    const size = { width: 1920, height: 1080 }
    const sprites = (): number =>
      painted.filter((key) => !key.startsWith('still:')).length

    drawTvStage(recordingContext().ctx, state, 0, size, view)
    const first = sprites()
    const second = recordingContext()
    drawTvStage(second.ctx, state, 0, size, view)

    expect(first).toBeGreaterThan(4)
    expect(sprites()).toBe(first)
    expect(second.images.length).toBeGreaterThan(4)
  })

  it('writes no text and measures none once everything in it stands still', () => {
    const view = createTvStageView(recordingSprites().factory)
    const playing = { ...state, clock: { ...state.clock!, playing: true } }
    const size = { width: 1920, height: 1080 }
    const { ctx, texts, images, measured } = recordingContext()
    for (let at = 0; at < 8; at += 1) drawTvStage(ctx, playing, 0, size, view)
    const before = { texts: texts.length, measured: measured() }
    images.length = 0

    drawTvStage(ctx, playing, 0, size, view)

    expect({ texts: texts.length, measured: measured() }).toEqual(before)
    expect(images.some(({ key }) => key === 'still:title')).toBe(true)
  })

  it('asks the screen’s canvas for no blur at all', () => {
    const view = createTvStageView(recordingSprites().factory)
    const frame = recordingContext()

    drawTvStage(frame.ctx, state, 0, { width: 1920, height: 1080 }, view)

    expect(frame.blurs.filter((blur) => blur > 0)).toEqual([])
  })
})
