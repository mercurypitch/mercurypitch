// The view a wide screen opens an example song in: zen until the visitor
// has been to the mixer, and never a crash over storage that says no.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { chosenView, rememberView } from './karaoke-view'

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
