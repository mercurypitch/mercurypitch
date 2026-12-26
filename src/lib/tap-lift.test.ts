// VoiceOver's double tap plays a key: it is not a finger that came and went.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { tapLifts } from './tap-lift'

function surface() {
  const box = document.createElement('div')
  const key = document.createElement('button')
  box.append(key)
  const tapped = tapLifts(box)
  /** `at` is the browser's time of it; without one, now. */
  const pointer = (
    pointerType: string,
    pointerId = 1,
    type = 'pointerdown',
    at = performance.now(),
  ): PointerEvent => {
    const event = new Event(type, { bubbles: true }) as PointerEvent
    Object.defineProperty(event, 'timeStamp', { value: at })
    Object.defineProperty(event, 'pointerType', { value: pointerType })
    Object.defineProperty(event, 'pointerId', { value: pointerId })
    key.dispatchEvent(event)
    return event
  }
  const touch = (): void => {
    key.dispatchEvent(new Event('touchstart', { bubbles: true }))
  }
  return { pointer, touch, tapped }
}

describe("a screen reader's tap", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('is a pointer that lifts as soon as its press was heard', () => {
    vi.useFakeTimers()
    const { pointer, touch, tapped } = surface()
    pointer('touch')
    // The page took its time over the press.
    vi.advanceTimersByTime(40)
    touch()

    expect(tapped(pointer('touch', 1, 'pointerup'))).toBe(true)
  })

  it.each([
    ['held for a moment', { heard: 0, lifted: 100 }],
    // It lifted before the page got round to its press.
    ['short, on a page that was late', { heard: 80, lifted: 70 }],
  ])('is no finger that was %s', (_, { heard, lifted }) => {
    vi.useFakeTimers()
    const start = performance.now()
    const { pointer, touch, tapped } = surface()
    vi.advanceTimersByTime(heard)
    pointer('touch')
    touch()

    expect(tapped(pointer('touch', 1, 'pointerup', start + lifted))).toBe(false)
  })

  it('is no click of a mouse', () => {
    const { pointer, tapped } = surface()
    pointer('mouse')

    expect(tapped(pointer('mouse', 1, 'pointerup'))).toBe(false)
  })
})
