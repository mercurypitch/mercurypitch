// One picture a frame, however much the picture itself moves on.
import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useStageLoop } from './stage-loop'

vi.mock('@/lib/device-tier', () => ({
  presentationFps: () => Number.POSITIVE_INFINITY,
}))

let asked: Map<number, FrameRequestCallback>
let now: number
/** What the screen does sixty times a second. */
const frame = (): void => {
  const due = [...asked.values()]
  asked.clear()
  now += 1000 / 60
  for (const call of due) call(now)
}

beforeEach(() => {
  asked = new Map()
  now = 0
  let last = 0
  vi.stubGlobal('requestAnimationFrame', (call: FrameRequestCallback) => {
    last += 1
    asked.set(last, call)
    return last
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => asked.delete(id))
})
afterEach(() => vi.unstubAllGlobals())

describe('the stage loop', () => {
  it('draws once a frame, though drawing moves the bar it follows', () => {
    const [bar, setBar] = createSignal(0)
    let drawn = 0
    const dispose = createRoot((done) => {
      useStageLoop(
        () => true,
        bar,
        () => {
          drawn += 1
          setBar(drawn)
        },
      )
      return done
    })
    for (let at = 0; at < 30; at += 1) frame()
    expect(drawn).toBe(30)
    expect(asked.size).toBe(1)
    dispose()
    expect(asked.size).toBe(0)
  })

  it('draws once after a change while the song waits, and rests', () => {
    let drawn = 0
    const [size, setSize] = createSignal(0)
    const dispose = createRoot((done) => {
      useStageLoop(
        () => false,
        size,
        () => (drawn += 1),
      )
      return done
    })
    frame()
    frame()
    expect(drawn).toBe(1)
    setSize(1)
    frame()
    frame()
    expect(drawn).toBe(2)
    dispose()
  })
})
