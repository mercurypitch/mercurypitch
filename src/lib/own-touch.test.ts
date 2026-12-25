// A finger on an instrument is not iOS's to select text with.
import { describe, expect, it } from 'vitest'
import { ownTouch } from './own-touch'

function surface() {
  const box = document.createElement('div')
  const key = document.createElement('button')
  box.append(key)
  ownTouch(box)
  const pointer = (pointerType: string): Event => {
    const event = new Event('pointerdown', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'pointerType', { value: pointerType })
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

  it('is every finger, not the first alone', () => {
    const { pointer, touch } = surface()
    pointer('touch')
    touch()
    pointer('touch')

    expect(touch().defaultPrevented).toBe(true)
  })

  it('leaves a touch without a pointer to become a click', () => {
    const { pointer, touch } = surface()
    pointer('touch')
    touch()

    expect(touch().defaultPrevented).toBe(false)
  })

  it('leaves alone what the browser no longer lets go of', () => {
    const { pointer, touch } = surface()
    pointer('touch')

    expect(touch(false).defaultPrevented).toBe(false)
  })
})
