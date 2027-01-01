// ============================================================
// TV mic sign canvas tests — app look, geometry, safe area and reduced motion
// ============================================================

import { describe, expect, it } from 'vitest'
import { laneGeometry } from '@/lib/tv-stage/lane'
import { tvStageLayout } from '@/lib/tv-stage/layout'
import { drawNoVocals } from '@/lib/tv-stage/no-vocals'
import { recordingContext, recordingSprites, } from '@/lib/tv-stage/recording-context.fixture'
import { createSpriteCache } from '@/lib/tv-stage/sprites'
import { createMicSign, micSignBounds } from './mic-sign'

const RESOLUTIONS = [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 3840, height: 2160 },
] as const
/** From the panel's right border to the sign's words, as C4's on the left. */
const INSET = 30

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
        const panelRight = layout.lane.x + layout.lane.w
        expect(panelRight - bounds.right).toBeCloseTo(INSET * layout.unit)
        expect(bounds.top).toBeGreaterThanOrEqual(layout.lane.y)
        expect(bounds.bottom).toBeLessThanOrEqual(highestNoteTop)
        expect(bounds.right).toBeLessThanOrEqual(layout.safe.x + layout.safe.w)
      }
    },
  )
})

// Full screen, and beside the queue: a narrower stage, its type as large.
describe('the line about a song without vocals', () => {
  it.each([
    ...RESOLUTIONS.map((screen) => ({ ...screen, beside: false })),
    { width: 1180, height: 1080, beside: true },
    { width: 890, height: 1080, beside: true },
    { width: 786, height: 720, beside: true },
  ])(
    'ends before the sign, on two rows at most, at $width by $height',
    ({ width, height, beside }) => {
      const layout = tvStageLayout(width, height, {
        noLane: true,
        inset: beside ? 0.025 : 0.05,
        hideHeader: beside,
        unit: height / 1080,
      })
      const { ctx, texts } = recordingContext()
      drawNoVocals(ctx, layout, undefined)
      const sign = micSignBounds(layout, 180 * layout.unit)
      const ends = texts.map(({ text, x, px }) => x + (text.length * px) / 2)
      expect(Math.max(...ends)).toBeLessThanOrEqual(sign.left)
      expect(sign.right).toBeCloseTo(layout.safe.x + layout.safe.w)
      expect(texts.map(({ text }) => text).join(' ')).toContain('follow.')
      expect(new Set(texts.map(({ y }) => y)).size).toBeLessThanOrEqual(2)
      for (const { y, px } of texts) {
        expect(px / layout.unit).toBeGreaterThan(29)
        expect(y - px / 2).toBeGreaterThanOrEqual(layout.lane.y)
        expect(y + px / 2).toBeLessThanOrEqual(layout.lyrics.y)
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

describe('what the sign costs a picture', () => {
  const layout = tvStageLayout(1920, 1080)

  /** A sign that keeps its pictures, drawn for `frames` at a changing voice. */
  function drawn(state: 'off' | 'listening', frames: number, paused = 0) {
    const { factory, painted } = recordingSprites()
    const sprites = createSpriteCache(factory)
    const sign = createMicSign({ reduced: () => false, sprites })
    const screen = recordingContext()
    let cost = 0
    for (let at = 0; at < frames; at += 1) {
      sprites.screen(1920, 1080, 1)
      const before = screen.orders()
      const level = 0.5 + 0.5 * Math.sin(at / 7)
      const nowMs = 1000 + at * 16.7
      sign.draw(screen.ctx, layout, { state, level, nowMs, paused })
      cost = screen.orders() - before
    }
    return { painted, cost, blurs: screen.blurs, texts: screen.texts.length }
  }

  it('is two stamps while nobody is heard', () => {
    const { cost, painted } = drawn('off', 10)

    expect(cost).toBe(2)
    expect(painted).toEqual(['still:mic-label', 'still:mic-face'])
  })

  it('paints the lit disc once for each size it has, and asks the screen for no blur', () => {
    const { painted, cost, blurs, texts } = drawn('listening', 1200)

    expect(blurs).toEqual([])
    expect(texts).toBe(1)
    // The label, the glow, the disc, and up to seven waves on their way out.
    expect(cost).toBeLessThanOrEqual(10)
    const sizes = painted.filter((key) => key.startsWith('mic-disc:'))
    expect(new Set(sizes).size).toBe(sizes.length)
    expect(sizes.length).toBeLessThan(40)
  })

  it('draws the lit disc itself while the song stands: dimmed, its layers shine through each other', () => {
    const { painted } = drawn('listening', 30, 1)

    expect(painted.filter((key) => key.startsWith('mic-disc:'))).toEqual([])
  })
})
