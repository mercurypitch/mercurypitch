import { afterEach, describe, expect, it, vi } from 'vitest'
import { prefersReducedMotion, watchReducedMotion } from './reduced-motion'

afterEach(() => vi.unstubAllGlobals())

describe('the phone’s own setting for less motion', () => {
  it('is asked for once by something that draws in every frame, and followed', () => {
    const list = { matches: false }
    const matchMedia = vi.fn(() => list)
    vi.stubGlobal('matchMedia', matchMedia)
    const isReduced = watchReducedMotion()

    expect([isReduced(), isReduced()]).toEqual([false, false])
    list.matches = true
    expect(isReduced()).toBe(true)
    expect(matchMedia).toHaveBeenCalledTimes(1)
    expect(prefersReducedMotion()).toBe(true)
  })

  it('is off where the browser can’t say', () => {
    vi.stubGlobal('matchMedia', undefined)

    expect(prefersReducedMotion()).toBe(false)
    expect(watchReducedMotion()()).toBe(false)
  })
})
