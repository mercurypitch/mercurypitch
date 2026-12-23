// ============================================================
// The verse to beat: what is kept, and what a return finds
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bestVerse, forgetVerses, keepVerse, verseToBeat } from './verse-best'

const KEY = 'pitchperfect_kn_verse_best'

beforeEach(() => {
  localStorage.clear()
  forgetVerses()
})
afterEach(() => vi.restoreAllMocks())

/** The tab is closed, and the page opened again another day. */
const comeBack = (): void => forgetVerses()

describe('the verse to beat', () => {
  it('is nothing on a first visit', () => {
    expect(verseToBeat()).toBeNull()
    expect(bestVerse('spring')).toBeNull()
  })

  it('is the best of the song, on a later visit', () => {
    keepVerse('spring', 57)
    keepVerse('spring', 73)
    keepVerse('spring', 60)
    comeBack()

    expect(verseToBeat()).toEqual({ sessionId: 'spring', percent: 73 })
  })

  it('is of the song sung last, and each song keeps its own best', () => {
    keepVerse('spring', 73)
    keepVerse('josephine', 41)
    expect(verseToBeat()).toEqual({ sessionId: 'josephine', percent: 41 })

    keepVerse('spring', 50)
    comeBack()
    expect(verseToBeat()).toEqual({ sessionId: 'spring', percent: 73 })
    expect(bestVerse('josephine')).toBe(41)
  })

  it('keeps a verse with nothing in tune as what it was', () => {
    keepVerse('spring', 0)
    expect(verseToBeat()).toEqual({ sessionId: 'spring', percent: 0 })
  })

  it('lasts as long as the page where nothing can be stored', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    keepVerse('spring', 57)
    keepVerse('spring', 50)

    expect(verseToBeat()).toEqual({ sessionId: 'spring', percent: 57 })
  })

  it.each([
    ['not JSON', '{'],
    ['something else', '{"spring":57}'],
    [
      'entries it did not write',
      '[["spring"],[1,2],["x",101],["y","57"],null]',
    ],
  ])('reads %s as a first visit', (_what, stored) => {
    localStorage.setItem(KEY, stored)
    expect(verseToBeat()).toBeNull()
  })
})
