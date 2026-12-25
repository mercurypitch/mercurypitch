// ============================================================
// DemoLayer: the width a tooltip gets on the screen, and how a
// card's two buttons share theirs
// ============================================================

import { cleanup, render, screen } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEMO_WORDS } from './demo-words'
import { DemoLayer } from './DemoLayer'
import type { TipAim } from './tip-target'
import type { ExerciseDemo } from './useExerciseDemo'

const LAYER = { w: 390, h: 700 }
const LINE_HEIGHT = 18.9

const TIP = {
  id: 'hint',
  text: 'A breath ends the note.',
  target: 'middle',
} as const

/** A room whose demo shows one tooltip, over a point in the middle. */
const demo: ExerciseDemo<'hint', 'middle'> = {
  mode: () => 'playing',
  due: () => false,
  take: () => null,
  tip: () => TIP,
  fast: () => false,
  run: () => null,
  micPulse: () => false,
  said: () => '',
  canAsk: () => false,
  asked: () => false,
  still: true,
  ask: () => undefined,
  dismiss: () => undefined,
  skip: () => undefined,
  tryIt: () => undefined,
}

const aim = (): TipAim => ({
  target: {
    anchors: { above: { x: LAYER.w / 2, y: LAYER.h / 2 } },
    sides: ['above'],
    avoid: [],
    prefer: [],
    glow: null,
  },
  bounds: { x: 0, y: 0, ...LAYER },
})

/** jsdom lays nothing out: a text this wide on one line, wrapped past it. */
function layOut(textWidth: number): void {
  const sizeOf = (el: HTMLElement): { w: number; h: number } => {
    const most = parseFloat(el.style.maxWidth) || Infinity
    const lines = Math.ceil(textWidth / most)
    return { w: Math.min(textWidth, most), h: lines * LINE_HEIGHT }
  }
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function rectOf(this: Element) {
      const { w, h } = sizeOf(this as HTMLElement)
      return new DOMRect(0, 0, w, h)
    },
  )
  // The browser rounds these to whole pixels.
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(
    function widthOf(this: HTMLElement) {
      return Math.round(sizeOf(this).w)
    },
  )
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
    function heightOf(this: HTMLElement) {
      return Math.round(sizeOf(this).h)
    },
  )
}

/** The width the tooltip is given, px, once it is placed. */
function widthGiven(textWidth: number): number {
  layOut(textWidth)
  render(() => (
    <DemoLayer demo={demo} aim={aim} copy={DEMO_WORDS} testId="demo" />
  ))
  const tip = screen.getByTestId('demo-tip')
  expect(tip.dataset.side).toBe('above')
  return parseFloat(tip.style.width)
}

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) => {
    draw(0)
    return 1
  })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("a tooltip's width", () => {
  it('holds its one line when that is a fraction over a whole pixel', () => {
    const width = widthGiven(183.4)
    expect(width).toBeGreaterThanOrEqual(183.4)
    expect(width).toBeLessThan(185)
  })

  it('is no wider than its line needs when that is a whole pixel', () => {
    expect(widthGiven(183)).toBe(183)
  })

  it('stays at the widest a tooltip may be, on one line or on two', () => {
    expect(widthGiven(239.7)).toBe(240)
    cleanup()
    expect(widthGiven(412.3)).toBe(240)
  })
})

describe("a card's two buttons", () => {
  const css = readFileSync(
    'src/components/demo-kit/DemoLayer.module.css',
    'utf8',
  )

  it('are halves until a long word needs more than its half', () => {
    const both = /\n\.primary,\n\.secondary \{([^}]*)\}/u.exec(css)?.[1]
    // From their halves, not from nothing: only one has an edge.
    expect(both).toContain('flex: 1 1 calc(50% - 6px);')
    expect(both).toContain('min-width: min-content;')
    expect(both).toContain('padding: 0 10px;')
  })

  it('keep "Noch mal sehen" on its one line from 375 px on', () => {
    expect(css).toMatch(
      /@media \(min-width: 375px\) \{\s*\.secondary \{[^}]*white-space: nowrap;/u,
    )
  })
})
