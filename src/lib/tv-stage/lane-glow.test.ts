// ============================================================
// TV stage glow tests — the light behind the lane ends before its edge
// ============================================================
//
// The lane stands near the top of the screen, and the light behind it used to
// reach further up than there was room: cut off there, it drew a faint line
// across the whole screen. The pools of light are read back from a canvas
// that remembers them, and the light is worked out row by row down the middle,
// in each layout a TV shows.

import { describe, expect, it } from 'vitest'
import { laneGeometry } from '@/lib/tv-stage/lane'
import { glowSprite } from '@/lib/tv-stage/lane-paint'
import type { TvStageLayoutMode } from '@/lib/tv-stage/layout'
import { tvStageLayout } from '@/lib/tv-stage/layout'
import { createSpriteCache } from '@/lib/tv-stage/sprites'

interface Pool {
  readonly x: number
  readonly y: number
  readonly squash: number
  readonly radius: number
  readonly top: number
  readonly high: number
  readonly stops: [number, number][]
}

/** A canvas that remembers each pool of light painted on it. */
function poolCanvas() {
  const pools: Pool[] = []
  let at = { x: 0, y: 0, squash: 1 }
  const ctx = {
    fillStyle: null as unknown as { radius: number; stops: [number, number][] },
    save: () => undefined,
    restore: () => undefined,
    translate: (x: number, y: number) => {
      at = { ...at, x, y }
    },
    scale: (_: number, squash: number) => {
      at = { ...at, squash }
    },
    createRadialGradient: (...circles: number[]) => {
      const stops: [number, number][] = []
      return {
        radius: circles[5],
        stops,
        addColorStop: (stop: number, color: string) => {
          stops.push([stop, Number(/([\d.]+)\)$/u.exec(color)?.[1])])
        },
      }
    },
    fillRect(_: number, top: number, __: number, high: number) {
      pools.push({ ...at, ...this.fillStyle, top, high })
    },
  }
  return { ctx: ctx as unknown as CanvasRenderingContext2D, pools }
}

/** How much light `pools` put at a point, as the sum of their alphas. */
function lightAt(pools: readonly Pool[], x: number, y: number): number {
  let sum = 0
  for (const pool of pools) {
    const local = (y - pool.y) / pool.squash
    if (local < pool.top || local >= pool.top + pool.high) continue
    const share = Math.hypot(x - pool.x, local) / pool.radius
    const next = pool.stops.findIndex(([stop]) => stop >= share)
    if (next <= 0) {
      sum += next === 0 ? pool.stops[0][1] : 0
      continue
    }
    const [[from, a], [to, b]] = [pool.stops[next - 1], pool.stops[next]]
    sum += a + ((b - a) * (share - from)) / (to - from)
  }
  return sum
}

const MODES: TvStageLayoutMode[] = ['both', 'big-lyrics', 'big-pitch']

describe('the light behind the lane', () => {
  it.each(
    MODES.flatMap((mode) => [
      [mode, 'over the whole screen', {}] as const,
      [mode, 'beside the queue', { hideHeader: true, inset: 0.025 }] as const,
    ]),
  )('ends before the edge of its sprite: %s, %s', (mode, _, options) => {
    const layout = tvStageLayout(1920, 1080, { mode, ...options })
    const { panel, nowX } = laneGeometry(layout)
    const { safe } = layout
    const { ctx, pools } = poolCanvas()
    const sprites = createSpriteCache((width, height) => ({
      ctx,
      done: () => ({ width, height }) as unknown as CanvasImageSource,
    }))

    glowSprite(
      sprites,
      { w: safe.w, h: safe.h },
      { x: nowX - safe.x, y: panel.y + panel.h / 2 - safe.y },
    )

    const column = Array.from({ length: Math.round(safe.h) }, (_row, y) =>
      lightAt(pools, safe.w / 2, y),
    )
    expect(Math.max(...column)).toBeGreaterThan(0.25)
    // A step of one in 255 is the least a screen shows.
    expect(column[0]).toBeLessThan(1 / 255)
    expect(column[column.length - 1]).toBeLessThan(1 / 255)
    column.slice(1).forEach((light, row) => {
      expect(Math.abs(light - column[row]), `row ${row}`).toBeLessThan(1 / 255)
    })
  })
})
