// ============================================================
// TV stage memory — what is asked again, and what is worked out anew
// ============================================================

import { describe, expect, it, vi } from 'vitest'
import { remembered } from './remembered'

describe('a remembered answer', () => {
  it('is worked out once while the question stays the same', () => {
    const work = vi.fn((a: number, b: string) => `${b}${a}`)
    const ask = remembered(work)

    expect([ask(1, 'x'), ask(1, 'x'), ask(1, 'x')]).toEqual(['x1', 'x1', 'x1'])
    expect(work).toHaveBeenCalledTimes(1)
    expect(ask(2, 'x')).toBe('x2')
    expect(ask(1, 'x')).toBe('x1')
    expect(work).toHaveBeenCalledTimes(3)
  })

  it('holds on to as many as it is told, the newest ones', () => {
    const work = vi.fn((a: number) => a * 2)
    const ask = remembered(work, 2)

    for (const a of [1, 2, 1, 2, 1]) expect(ask(a)).toBe(a * 2)
    expect(work).toHaveBeenCalledTimes(2)
    ask(3)
    ask(2)
    expect(work).toHaveBeenCalledTimes(3)
    ask(1)
    expect(work).toHaveBeenCalledTimes(4)
  })

  it('tells a missing word from one left out', () => {
    const ask = remembered((...of: (number | undefined)[]) => of.length)

    expect(ask(1)).toBe(1)
    expect(ask(1, undefined)).toBe(2)
  })
})
