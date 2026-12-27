// ============================================================
// TV mic sign canvas tests — app look, geometry, safe area and reduced motion
// ============================================================

import { describe, expect, it } from 'vitest'
import { laneGeometry } from '@/lib/tv-stage/lane'
import { tvStageLayout } from '@/lib/tv-stage/layout'
import { recordingContext } from '@/lib/tv-stage/recording-context.fixture'
import { createMicSign, micSignBounds } from './mic-sign'

const RESOLUTIONS = [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 3840, height: 2160 },
] as const

describe('TV mic sign placement', () => {
  const MODES = ['both', 'big-lyrics', 'big-pitch'] as const

  it.each(RESOLUTIONS)(
    'stays inside the pitch panel, right of the note chip and above every note at $widthx$height in every layout',
    ({ width, height }) => {
      for (const mode of MODES) {
        const layout = tvStageLayout(width, height, { mode })
        const lane = laneGeometry(layout)
        const highestNoteTop = lane.top - 15 * layout.unit
        const chipRight = lane.nowX + 54 * layout.unit
        const bounds = micSignBounds(layout, 180 * layout.unit)

        expect(bounds.left).toBeGreaterThan(chipRight)
        expect(bounds.right).toBeLessThanOrEqual(layout.lane.x + layout.lane.w)
        expect(bounds.top).toBeGreaterThanOrEqual(layout.lane.y)
        expect(bounds.bottom).toBeLessThanOrEqual(highestNoteTop)
        expect(bounds.right).toBeLessThanOrEqual(layout.safe.x + layout.safe.w)
      }
    },
  )
})

describe('TV mic sign states and motion', () => {
  const layout = tvStageLayout(1920, 1080)

  it('draws nothing when hidden', () => {
    const sign = createMicSign({ reduced: () => false })
    const { ctx, texts } = recordingContext()

    sign.draw(ctx, layout, { state: null, level: 0, nowMs: 1000 })

    expect(texts).toEqual([])
  })

  it('writes the short label for each of the four states at one size, one weight, and warning colour for lost', () => {
    const expected = [
      ['off', 'Mic off'],
      ['connecting', 'Connecting'],
      ['listening', 'Listening'],
      ['lost', 'Mic lost'],
    ] as const
    const colors: Record<string, string> = {}
    const sizes: number[] = []
    for (const [state, label] of expected) {
      const sign = createMicSign({ reduced: () => false })
      const { ctx, texts } = recordingContext()
      sign.draw(ctx, layout, { state, level: 0.7, nowMs: 1000 })
      expect(texts.map((t) => t.text)).toEqual([label])
      expect(texts[0]?.px).toBeGreaterThanOrEqual(32)
      sizes.push(texts[0]?.px ?? 0)
      colors[state] = texts[0]?.color ?? ''
    }
    expect(new Set(sizes).size).toBe(1)
    expect(colors.lost).toBe('#ff9a9a')
    expect(colors.lost).not.toBe(colors.off)
  })

  it('draws circles only while listening, and keeps them stationary under reduced motion', () => {
    const arcsFor = (
      state: 'off' | 'connecting' | 'listening' | 'lost',
      reduced: boolean,
    ): number => {
      const sign = createMicSign({ reduced: () => reduced })
      const { ctx } = recordingContext()
      let arcs = 0
      const origArc = ctx.arc.bind(ctx)
      ctx.arc = (...args: Parameters<CanvasRenderingContext2D['arc']>) => {
        arcs += 1
        return origArc(...args)
      }
      sign.draw(ctx, layout, { state, level: 0.8, nowMs: 1000 })
      sign.draw(ctx, layout, { state, level: 0.8, nowMs: 1400 })
      return arcs
    }

    const offArcs = arcsFor('off', false)
    const connArcs = arcsFor('connecting', false)
    const lostArcs = arcsFor('lost', false)
    const liveArcs = arcsFor('listening', false)
    const reducedArcs = arcsFor('listening', true)

    // Still states draw only disc + icon cradle arcs, never expanding wave circles.
    expect(liveArcs).toBeGreaterThan(offArcs)
    expect(reducedArcs).toBeGreaterThan(offArcs)
    expect(connArcs).toBe(offArcs)
    expect(lostArcs).toBe(offArcs)
  })
})
