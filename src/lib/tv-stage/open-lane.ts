// ============================================================
// TV stage open lane — the lane as a light, without a pane
// ============================================================
//
// For a page that wants no box on its stage (TvStageLayout.ground): the lane
// is only its violet, which thins out on every side into the page's own
// ground. Notes come out of it on the right and sink back into it on the left.
//
// Tests: src/lib/tv-stage/open-lane.test.ts.

import type { PlacedSprite } from './lane'
import type { TvStageLayout } from './layout'
import type { Sprite, SpriteCache } from './sprites'
import { horizontalGradient, verticalGradient } from './sprites'

type Stops = readonly (readonly [number, string])[]

/** How far in the lane's violet reaches its full strength, in units. */
const LEFT = 190
const TOP = 150
const BOTTOM = 210
/** On the right, as a share of the lane: the notes ahead come from nothing. */
const RIGHT = 0.25

const smooth = (t: number): number => t * t * (3 - 2 * t)

/** From nothing to all of it, or back, without an edge the eye could find. */
function soft(from: number, to: number, isIn: boolean): Stops {
  return Array.from({ length: 9 }, (_, n) => {
    const alpha = smooth(isIn ? n / 8 : 1 - n / 8)
    return [from + ((to - from) * n) / 8, `rgba(0, 0, 0, ${alpha.toFixed(3)})`]
  })
}

/** What the glass pane (lane-paint.ts) is brighter than the ground, from top to
 * bottom. It is added to the ground, so it never makes that darker. */
const LIGHT: Stops = [
  [0, 'rgb(27, 16, 44)'],
  [0.4, 'rgb(14, 7, 26)'],
  [1, 'rgb(4, 2, 10)'],
]

/** The lane's light, thinned out on every side. */
function paintLight(
  ctx: CanvasRenderingContext2D,
  size: { readonly w: number; readonly h: number; readonly unit: number },
): void {
  const { w, h, unit } = size
  ctx.fillStyle = verticalGradient(ctx, 0, h, LIGHT)
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = horizontalGradient(ctx, 0, w, [
    ...soft(0, Math.min(0.3, (LEFT * unit) / w), true),
    ...soft(1 - RIGHT, 1, false),
  ])
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = verticalGradient(ctx, 0, h, [
    ...soft(0, Math.min(0.4, (TOP * unit) / h), true),
    ...soft(Math.max(0.5, 1 - (BOTTOM * unit) / h), 1, false),
  ])
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
}

/** The party's night over a whole screen: violet light from above its middle. */
function paintNight(
  ctx: CanvasRenderingContext2D,
  size: { readonly width: number; readonly unit: number },
): void {
  const { width, unit } = size
  const [rx, ry] = [1060 * unit, 565 * unit]
  ctx.save()
  ctx.translate(width / 2, 5 * unit)
  ctx.scale(1, ry / rx)
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
  for (let n = 0; n <= 8; n += 1) {
    const alpha = 0.34 * smooth(1 - n / 8)
    light.addColorStop(n / 8, `rgba(86, 46, 160, ${alpha.toFixed(3)})`)
  }
  ctx.fillStyle = light
  ctx.fillRect(-rx, -rx, rx * 2, rx * 2)
  ctx.restore()
}

const keyOf = (layout: TvStageLayout): string => {
  const { width, height, lane, unit, ground, header } = layout
  const sizes = [width, height, lane.x, lane.y, lane.w, lane.h, header.h]
    .map((one) => Math.round(one))
    .join(',')
  return `open:${sizes}:${String(layout.noLane === true)}:${unit.toFixed(3)}:${ground ?? ''}`
}

/** The page's ground, its night where the stage has the screen to itself, and
 * the lane as a light on it. */
export function openStage(
  sprites: SpriteCache,
  layout: TvStageLayout,
): Sprite | null {
  const { width, height, unit, ground = '', header, lane } = layout
  const size = { width, height, opaque: true }
  return sprites.get(keyOf(layout), size, (paint) => {
    paint.fillStyle = ground
    paint.fillRect(0, 0, width, height)
    if (header.h > 0) paintNight(paint, { width, unit })
    if (layout.noLane === true) return
    const [w, h] = [Math.round(lane.w), Math.round(lane.h)]
    const light = sprites.get(
      `light:${String(w)}x${String(h)}`,
      { width: w, height: h },
      (ctx) => {
        paintLight(ctx, { w, h, unit })
      },
    )
    if (light === null) return
    paint.globalCompositeOperation = 'lighter'
    paint.drawImage(light.image, Math.round(lane.x), Math.round(lane.y))
    paint.globalCompositeOperation = 'source-over'
  })
}

/**
 * One end of the lane as it is without notes, solid at the edge and clear
 * further in: laid over the notes, it lets them vanish into the ground.
 */
function endSprite(
  sprites: SpriteCache,
  ground: { readonly image: CanvasImageSource; readonly key: string },
  at: {
    readonly side: 'left' | 'right'
    readonly x: number
    readonly y: number
    readonly width: number
    readonly height: number
    /** Share of `width` that hides everything before it clears. */
    readonly solid: number
  },
): Sprite | null {
  const { side, x, y, width, height, solid } = at
  const key = `end:${side}:${String(x)},${String(y)}:${String(width)}x${String(height)}:${ground.key}`
  return sprites.get(key, { width, height }, (ctx) => {
    ctx.drawImage(ground.image, x, y, width, height, 0, 0, width, height)
    ctx.globalCompositeOperation = 'destination-in'
    const [from, to] = side === 'left' ? [0, width] : [width, 0]
    ctx.fillStyle = horizontalGradient(ctx, from, to, [
      [0, 'rgba(0, 0, 0, 1)'],
      ...soft(solid, 1, false),
    ])
    ctx.fillRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'source-over'
  })
}

/** How far in the lane's ends reach: in units on the left, as a share of the
 * lane on the right. */
const LEFT_END = { units: 150, solid: 0.12 }
const RIGHT_END = { share: 0.15, solid: 0.12 }

/** What lies over the lane's ends. On the left at most `most` pixels of it, and
 * more than usual where something else has to be read there. */
export function openEnds(
  sprites: SpriteCache,
  layout: TvStageLayout,
  most: number,
  wider: typeof LEFT_END | false,
): PlacedSprite[] {
  const stage = openStage(sprites, layout)
  if (stage === null) return []
  const { lane, unit } = layout
  const ground = { image: stage.image, key: keyOf(layout) }
  const [x, y] = [Math.round(lane.x), Math.round(lane.y)]
  const height = Math.round(lane.h)
  const { units, solid } = wider === false ? LEFT_END : wider
  const left = Math.round(Math.min(units * unit, most))
  const right = Math.round(lane.w * RIGHT_END.share)
  const ends: PlacedSprite[] = []
  const sides = [
    { side: 'left', x, width: left, solid },
    {
      side: 'right',
      x: x + Math.round(lane.w) - right,
      width: right,
      solid: RIGHT_END.solid,
    },
  ] as const
  for (const at of sides) {
    const end = endSprite(sprites, ground, { ...at, y, height })
    if (end !== null) ends.push({ image: end.image, x: at.x, y })
  }
  return ends
}
