import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { KEY } from './tv-device'
import type { RemoteAction } from './tv-remote'
import { bindRemote } from './tv-remote'

let page: EventTarget
let actions: RemoteAction[]
let isSliding = false

function key(type: 'keydown' | 'keyup', code: number, repeat = false): Event {
  const event = Object.assign(new Event(type, { cancelable: true }), {
    keyCode: code,
    which: code,
    key: '',
    repeat,
  })
  page.dispatchEvent(event)
  return event
}

beforeEach(() => {
  vi.useFakeTimers()
  actions = []
  isSliding = false
  page = Object.assign(new EventTarget(), {
    getElementById: () => ({ className: '' }),
  })
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('document', page)
  bindRemote({
    onAction: (action) => {
      actions.push(action)
      return true
    },
    isSliding: () => isSliding,
    onTouch: () => undefined,
    onNote: () => undefined,
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('a key on the remote', () => {
  it('is one action, however long it is held', async () => {
    key('keydown', KEY.right)
    for (let n = 0; n < 40; n += 1) {
      await vi.advanceTimersByTimeAsync(n === 0 ? 500 : 50)
      // Taken from the browser every time, or the page would scroll.
      expect(key('keydown', KEY.right, true).defaultPrevented).toBe(true)
    }
    key('keyup', KEY.right)
    expect(actions).toEqual(['skip'])
  })

  it('is one action too on a TV that marks no repeats', async () => {
    key('keydown', KEY.right)
    for (let n = 0; n < 40; n += 1) {
      await vi.advanceTimersByTimeAsync(n === 0 ? 600 : 100)
      key('keydown', KEY.right)
    }
    expect(actions).toEqual(['skip'])
  })

  it('counts twice when it is pressed twice, however fast', async () => {
    key('keydown', KEY.right)
    key('keyup', KEY.right)
    await vi.advanceTimersByTimeAsync(80)
    key('keydown', KEY.right)
    key('keyup', KEY.right)
    expect(actions).toEqual(['skip', 'skip'])
  })

  it('counts twice on a TV that never says when a key is let go', async () => {
    key('keydown', KEY.ok)
    await vi.advanceTimersByTimeAsync(900)
    key('keydown', KEY.ok)
    expect(actions).toEqual(['ok', 'ok'])
  })

  it('opens the slider with the left arrow', () => {
    key('keydown', KEY.left)
    expect(actions).toEqual(['slide'])
  })

  it('moves the slider while that has the arrows, and nothing else', () => {
    isSliding = true
    for (const code of [KEY.left, KEY.right, KEY.ok, KEY.up, KEY.pause]) {
      key('keydown', code)
      key('keyup', code)
    }
    expect(actions).toEqual(['softer', 'louder', 'original', 'leave', 'pause'])
  })

  it('leaves OK to a pointer that rests on a button, beside the slider too', () => {
    vi.stubGlobal('Element', EventTarget)
    Object.assign(page, { closest: () => ({ getAttribute: () => 'skip' }) })
    isSliding = true
    page.dispatchEvent(new Event('mousemove'))
    key('keydown', KEY.ok)
    key('keyup', KEY.ok)
    // An arrow puts the pointer away, and the slider has OK again.
    key('keydown', KEY.left)
    key('keyup', KEY.left)
    key('keydown', KEY.ok)
    expect(actions).toEqual(['skip', 'softer', 'original'])
  })
})
