// Drift's pendulum: the beads light as their clicks sound and the arm
// stands upright on each click; the reveal turns the drifted beads and
// says which way the tempo went.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LitPendulum } from './LitPendulum'

// Under reduced motion a reveal is drawn whole at once.
const motion = vi.hoisted(() => ({ reduced: false }))
vi.mock('@/components/room-kit/reduced-motion', () => ({
  prefersReducedMotion: () => motion.reduced,
}))

afterEach(() => {
  cleanup()
  motion.reduced = false
})

const beads = (flag: string): string[] =>
  [...document.querySelectorAll(`[data-bead][${flag}]`)].map(
    (bead) => bead.getAttribute('data-bead') ?? '',
  )

describe("Drift's pendulum", () => {
  it('lights each bead as its click sounds, the arm upright on the click', () => {
    const [lit, setLit] = createSignal(0)
    render(() => (
      <LitPendulum count={11} lit={lit()} steady={5} reveal={null} />
    ))
    setLit(1)
    setLit(2)
    setLit(3)
    expect(beads('data-sounded')).toEqual(['1', '2', '3'])
    expect(beads('data-drifted')).toEqual([])
    expect(
      document.querySelector('[data-part="arm"]')?.getAttribute('data-angle'),
    ).toBe('0')
    expect(document.querySelector('[data-part="tempo-word"]')).toBeNull()
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'A pendulum over eleven beads, click 3 of 11',
    )
  })

  it('turns the drifted six at the reveal and says the tempo gained', () => {
    render(() => (
      <LitPendulum
        count={11}
        lit={0}
        steady={5}
        reveal={{ way: 'faster', percent: '4' }}
      />
    ))
    expect(beads('data-drifted')).toEqual(['6', '7', '8', '9', '10', '11'])
    expect(
      document.querySelector('[data-part="tempo-word"]')?.textContent,
    ).toBe('Gained 4%')
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'A pendulum over eleven beads: the tempo gained 4 percent',
    )
  })

  // The line ends 32 px over or under where it began, and the word used to
  // stand beside that end: "Baja un 20 %" lay on the line coming down.
  it.each(['steady', 'faster', 'slower'] as const)(
    'writes what the tempo did clear of its line: %s',
    (way) => {
      motion.reduced = true
      render(() => (
        <LitPendulum
          count={11}
          lit={0}
          steady={5}
          reveal={{ way, percent: '20' }}
        />
      ))
      const word = document.querySelector('[data-part="tempo-word"]')
      const drawn = [...document.querySelectorAll('path')]
        .map((path) => path.getAttribute('d') ?? '')
        .find((d) => /^M24 [\d.]+L/u.test(d))
      const numbers = (drawn ?? '').match(/-?\d+(?:\.\d+)?/gu)?.map(Number)
      const [, start, x0, y0, x1, y1, x2, y2, x3, y3] = numbers ?? []
      expect(start).toBe(y0)
      // 180 px of the line's end, as wide as the word may get.
      const heights = Array.from({ length: 101 }, (_, i) => i / 100)
        .map((t) => {
          const at = (a: number, b: number, c: number, d: number): number =>
            (1 - t) ** 3 * a +
            3 * (1 - t) ** 2 * t * b +
            3 * (1 - t) * t ** 2 * c +
            t ** 3 * d
          return { x: at(x0, x1, x2, x3), y: at(y0, y1, y2, y3) }
        })
        .filter(({ x }) => x > 366 - 180)
        .map(({ y }) => y)
      const baseline = Number(word?.getAttribute('y'))
      // Inter at 13 px: 10 px over its baseline, 3 under it.
      if (way === 'faster') {
        expect(baseline - 10).toBeGreaterThan(Math.max(...heights) + 5)
      } else {
        expect(baseline + 3).toBeLessThan(Math.min(...heights) - 5)
      }
    },
  )

  it('says a steady train held', () => {
    render(() => (
      <LitPendulum
        count={11}
        lit={0}
        steady={5}
        reveal={{ way: 'steady', percent: '4' }}
      />
    ))
    expect(
      document.querySelector('[data-part="tempo-word"]')?.textContent,
    ).toBe('Held steady')
  })
})
