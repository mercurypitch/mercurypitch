// A finger on an instrument is not iOS's to select text with.
import { describe, expect, it } from 'vitest'
import { ownTouch } from './own-touch'

function surface() {
  const box = document.createElement('div')
  const key = document.createElement('button')
  box.append(key)
  ownTouch(box)
  const pointer = (
    pointerType: string,
    pointerId = 1,
    type = 'pointerdown',
  ): Event => {
    const event = new Event(type, { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'pointerType', { value: pointerType })
    Object.defineProperty(event, 'pointerId', { value: pointerId })
    key.dispatchEvent(event)
    return event
  }
  const touch = (cancelable = true): Event => {
    const event = new Event('touchstart', { bubbles: true, cancelable })
    key.dispatchEvent(event)
    return event
  }
  return { pointer, touch }
}

describe('a finger on a surface that owns its touches', () => {
  it('starts no gesture of the browser, and its pointer goes on', () => {
    const { pointer, touch } = surface()

    expect(pointer('touch').defaultPrevented).toBe(false)
    expect(touch().defaultPrevented).toBe(true)
  })

  it.each(['touch', 'pen'])('is every one of several (%s)', (type) => {
    const { pointer, touch } = surface()
    pointer(type, 1)
    pointer(type, 2)

    expect(touch().defaultPrevented).toBe(true)
    expect(touch().defaultPrevented).toBe(true)
  })

  it('leaves a touch without a pointer to become a click', () => {
    const { pointer, touch } = surface()
    pointer('touch')
    touch()
    pointer('touch', 1, 'pointerup')
    pointer('mouse', 2)

    expect(touch().defaultPrevented).toBe(false)
  })

  it('leaves alone what the browser no longer lets go of', () => {
    const { pointer, touch } = surface()
    pointer('touch')

    expect(touch(false).defaultPrevented).toBe(false)
  })
})
