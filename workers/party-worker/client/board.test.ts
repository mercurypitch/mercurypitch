// @vitest-environment jsdom
// ============================================================
// Party scoreboard — drawn again, and taken down
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import './board'
import type { PublicSinger } from '../src/protocol'

const singers = (scores: (number | null)[]): PublicSinger[] =>
  scores.map((score, n) => ({
    guestId: `g${n}`,
    name: `Singer ${n}`,
    songs: 1,
    cheers: 0,
    score,
    itemId: `i${n}`,
    title: `Song ${n}`,
  }))
const noPrint = (): null => null
const host = (): HTMLElement => document.body.firstElementChild as HTMLElement

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'performance',
      'Date',
    ],
  })
  document.body.innerHTML = '<div></div>'
  HTMLCanvasElement.prototype.getContext = () => null
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise(() => undefined)),
  )
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the scoreboard', () => {
  const percentages = (): (string | null)[] =>
    [].slice
      .call(host().querySelectorAll('.orb-value'))
      .map((el: HTMLElement) => el.textContent)

  it('counts up once, and not again when somebody takes another name', () => {
    const board = window.PartyBoard?.open(host())
    const night = singers([96, 91, 88, 70])
    board?.show(night, noPrint)
    expect(percentages()).toEqual(['0%', '0%', '0%'])
    vi.advanceTimersByTime(4000)
    expect(percentages()).toEqual(['96%', '91%', '88%'])

    night[3] = { ...night[3], name: 'Somebody else' }
    board?.show(night, noPrint)
    expect(host().textContent).toContain('Somebody else')
    expect(percentages()).toEqual(['96%', '91%', '88%'])
    board?.close()
  })

  it('leaves nothing running when it is taken down', () => {
    const before = vi.getTimerCount()
    const board = window.PartyBoard?.open(host())
    board?.show(singers(Array(20).fill(50)), noPrint)
    vi.advanceTimersByTime(12000)
    expect(vi.getTimerCount()).toBeGreaterThan(before)
    window.dispatchEvent(new Event('resize'))
    board?.close()
    expect(host().innerHTML).toBe('')
    // The bubbles that were still filling up find themselves gone.
    vi.advanceTimersByTime(100)
    window.dispatchEvent(new Event('resize'))
    expect(vi.getTimerCount()).toBe(before)
  })
})
