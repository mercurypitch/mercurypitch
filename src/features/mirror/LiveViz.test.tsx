import { cleanup, render } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LiveViz } from './LiveViz'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function mockCanvas2d(): CanvasRenderingContext2D {
  const ctx = {
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    setLineDash: vi.fn(),
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    shadowColor: '',
    shadowBlur: 0,
  } as unknown as CanvasRenderingContext2D

  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () => ctx as never,
  )
  return ctx
}

describe('LiveViz count-in clearance', () => {
  it('suppresses the hold ring and dot while counting in, then draws them once recording begins', () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frames.push(cb)
      return frames.length
    })
    vi.stubGlobal('cancelAnimationFrame', vi.fn())

    const ctx = mockCanvas2d()

    const [counting, setCounting] = createSignal(true)
    render(() => (
      <LiveViz
        latest={() => null}
        mode="hold"
        targetMidi={null}
        resetKey={1}
        counting={counting}
      />
    ))

    // During 4-3-2-1 count-in, the canvas clears without painting the hold ring
    // underneath "Take a breath." and the countdown digit.
    expect(ctx.clearRect).toHaveBeenCalled()
    expect(ctx.arc).not.toHaveBeenCalled()
    expect(ctx.stroke).not.toHaveBeenCalled()

    // Once the count ends, the next animation frame draws the hold ring and dot.
    setCounting(false)
    frames.shift()?.(16)
    expect(ctx.arc).toHaveBeenCalledTimes(2)
    expect(ctx.stroke).toHaveBeenCalledTimes(1)
  })

  it('suppresses the match target line while counting in, then draws it once recording begins', () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frames.push(cb)
      return frames.length
    })
    vi.stubGlobal('cancelAnimationFrame', vi.fn())

    const ctx = mockCanvas2d()

    const [counting, setCounting] = createSignal(true)
    render(() => (
      <LiveViz
        latest={() => null}
        mode="match"
        targetMidi={60}
        resetKey={1}
        counting={counting}
      />
    ))

    expect(ctx.clearRect).toHaveBeenCalled()
    expect(ctx.moveTo).not.toHaveBeenCalled()
    expect(ctx.stroke).not.toHaveBeenCalled()

    setCounting(false)
    frames.shift()?.(16)
    expect(ctx.moveTo).toHaveBeenCalledTimes(1)
    expect(ctx.lineTo).toHaveBeenCalledTimes(1)
    expect(ctx.stroke).toHaveBeenCalledTimes(1)
  })
})
