import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stillUnderFinger } from './guest-still'

const page = new EventTarget()
const draw = vi.fn()

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('document', page)
  draw.mockClear()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const finger = (type: string) => page.dispatchEvent(new Event(type))

describe('a page under a finger', () => {
  it('is drawn anew only once the press is through', () => {
    const render = stillUnderFinger(draw)
    render()
    expect(draw).toHaveBeenCalledTimes(1)
    finger('pointerdown')
    render()
    render()
    expect(draw).toHaveBeenCalledTimes(1)
    finger('click')
    expect(draw).toHaveBeenCalledTimes(2)
    render()
    expect(draw).toHaveBeenCalledTimes(3)
  })

  it('is not drawn for a press alone', () => {
    stillUnderFinger(draw)
    finger('pointerdown')
    finger('click')
    expect(draw).not.toHaveBeenCalled()
  })

  it('goes on when the finger scrolls, or rests', () => {
    const render = stillUnderFinger(draw)
    finger('pointerdown')
    render()
    finger('pointercancel')
    expect(draw).toHaveBeenCalledTimes(1)
    finger('pointerdown')
    render()
    vi.advanceTimersByTime(900)
    expect(draw).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(200)
    expect(draw).toHaveBeenCalledTimes(2)
    render()
    expect(draw).toHaveBeenCalledTimes(3)
  })
})
