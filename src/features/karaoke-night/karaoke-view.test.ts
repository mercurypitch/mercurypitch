// The view a wide screen opens an example song in: zen until the visitor
// has been to the mixer, and never a crash over storage that says no. And
// which screens as narrow as a phone's are a phone's.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as ViewportModule from '@/lib/use-viewport'
import { chosenView, onPhone, rememberView } from './karaoke-view'

const viewport = vi.hoisted(() => ({ phoneStage: false, touch: false }))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<typeof ViewportModule>()),
  isPhoneStage: () => viewport.phoneStage,
  isCoarsePointer: () => viewport.touch,
}))

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('the view a visitor chose', () => {
  it('is the lyrics until they have picked the mixer', () => {
    expect(chosenView()).toBe('zen')
    rememberView('mixer')
    expect(chosenView()).toBe('mixer')
    rememberView('zen')
    expect(chosenView()).toBe('zen')
  })

  it('is the lyrics for a value nobody wrote', () => {
    rememberView('mixer')
    const key = localStorage.key(0) as string
    localStorage.setItem(key, 'something-else')
    expect(chosenView()).toBe('zen')
  })

  it('is the lyrics where storage refuses, and saving there is no error', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(chosenView()).toBe('zen')
    expect(() => rememberView('mixer')).not.toThrow()
  })
})

describe('a stage as narrow as a phone', () => {
  it.each([
    { on: 'a phone', screen: [390, 844], touch: true, phone: true },
    {
      on: 'a big phone, sideways',
      screen: [956, 440],
      touch: true,
      phone: true,
    },
    { on: 'an iPad mini', screen: [744, 1133], touch: true, phone: false },
    { on: 'an 8-inch tablet', screen: [601, 962], touch: true, phone: false },
    {
      on: "a computer's window",
      screen: [1920, 1080],
      touch: false,
      phone: true,
    },
  ])('is a phone, on $on: $phone', ({ screen, touch, phone }) => {
    viewport.phoneStage = true
    viewport.touch = touch
    vi.spyOn(window.screen, 'width', 'get').mockReturnValue(screen[0]!)
    vi.spyOn(window.screen, 'height', 'get').mockReturnValue(screen[1]!)

    expect(onPhone()).toBe(phone)
  })
})
