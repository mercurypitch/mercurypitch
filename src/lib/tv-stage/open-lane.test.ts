// ============================================================
// TV stage open lane tests — no pane, no edge, the page's ground
// ============================================================

import { describe, expect, it } from 'vitest'
import { drawLane, drawStageBackdrop } from '@/lib/tv-stage/lane'
import type { TvStageLayoutOptions } from '@/lib/tv-stage/layout'
import { tvStageLayout } from '@/lib/tv-stage/layout'
import type { TvStageState } from '@/lib/tv-stage/model'
import { LONG_AGO } from '@/lib/tv-stage/model'
import type { Stamped } from '@/lib/tv-stage/recording-context.fixture'
import { recordingContext, recordingSprites, } from '@/lib/tv-stage/recording-context.fixture'
import { createSpriteCache } from '@/lib/tv-stage/sprites'

const GROUND = 'rgb(20, 10, 5)'
const STATE: TvStageState = {
  song: {
    v: 1,
    kind: 'song',
    title: 'River Road',
    duration: 60,
    notes: [{ t0: 9, t1: 15, midi: 64 }],
    lyrics: [],
  },
  clock: { at: 0, position: 10, playing: true, rate: 1 },
  trail: [],
  score: null,
  turn: LONG_AGO,
}

/** The stage's ground and its lane, and the keys of what was painted for them. */
function drawn(options: TvStageLayoutOptions, size = [1920, 1080] as const) {
  const layout = tvStageLayout(size[0], size[1], options)
  const screen = recordingContext()
  const made = recordingSprites()
  const sprites = createSpriteCache(made.factory)
  drawStageBackdrop(screen.ctx, layout, sprites, layout.ground ?? '#0b0d12')
  const moment = { position: 10, silentFor: Infinity }
  drawLane(screen.ctx, layout, STATE, moment, sprites)
  return { layout, stamps: screen.images, keys: screen.images.map(keyOf) }
}
const keyOf = ({ key }: Stamped): string => key

describe('the open lane', () => {
  it('has neither the pane nor its fog, and both ends over the notes', () => {
    const { keys, stamps, layout } = drawn({ ground: GROUND })
    expect(keys.some((key) => /^(panel|fog|glow|backdrop):/.test(key))).toBe(
      false,
    )
    const note = keys.findIndex((key) => key.startsWith('long:'))
    const left = keys.findIndex((key) => key.startsWith('end:left'))
    const right = keys.findIndex((key) => key.startsWith('end:right'))
    expect(note).toBeGreaterThan(-1)
    expect(left).toBeGreaterThan(note)
    expect(right).toBeGreaterThan(note)
    const { lane } = layout
    expect(stamps[left].box.x).toBe(Math.round(lane.x))
    const { x, w } = stamps[right].box
    expect(Math.abs(x + w - (lane.x + lane.w))).toBeLessThanOrEqual(1)
  })

  it('stands on the page’s own color, another one for another theme', () => {
    const [first] = drawn({ ground: GROUND }).keys
    const [second] = drawn({ ground: 'rgb(1, 2, 3)' }).keys
    expect(first).toContain(GROUND)
    expect(second).not.toBe(first)
  })

  it('keeps the pane where a page names no ground', () => {
    const { keys } = drawn({})
    expect(keys.some((key) => key.startsWith('fog:'))).toBe(true)
    expect(keys.some((key) => /^(end|open):/.test(key))).toBe(false)
  })

  it('has the same number of pictures on the screen as the pane', () => {
    const open = drawn({ ground: GROUND }).stamps.length
    expect(open).toBe(drawn({}).stamps.length)
  })

  it('leaves the C’s name readable over the wide left end of big lyrics', () => {
    const both = drawn({ ground: GROUND }).stamps
    const big = drawn({ ground: GROUND, mode: 'big-lyrics' }).stamps
    const left = (stamps: readonly Stamped[]): number =>
      stamps.find(({ key }) => key.startsWith('end:left'))?.box.w ?? 0
    expect(left(big)).toBeGreaterThan(left(both))
  })
})
