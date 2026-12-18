// ============================================================
// The glide rooms' count chips, as a room's own messages say them
// ============================================================
//
// countNearText reads a room's two plural messages, "{n} breaks" and "{n}
// breaks near {note}", where countNear glued an "s" to the room's noun. For
// the same counts and notes it says what countNear says, in English.

import { describe, expect, it } from 'vitest'
import { defineCopy, plural } from '@/lib/i18n/copy'
import { countNear, countNearText } from './glide-run'

const WORDS = defineCopy('i18n:test-glide-counts', {
  breaks: plural({ one: '{n} break', other: '{n} breaks' }),
  breaksNear: plural({
    one: '{n} break near {note}',
    other: '{n} breaks near {note}',
  }),
} as const)

const BREAKS = { count: WORDS.breaks, near: WORDS.breaksNear }

describe('countNearText', () => {
  it('says the count in its form, near the note it names', () => {
    expect(countNearText(BREAKS, 1, null)).toBe('1 break')
    expect(countNearText(BREAKS, 3, null)).toBe('3 breaks')
    expect(countNearText(BREAKS, 1, 64)).toBe('1 break near E4')
    expect(countNearText(BREAKS, 2, 55.4)).toBe('2 breaks near G3')
  })

  it("says what countNear says of the room's noun, in English", () => {
    for (const [count, note] of [
      [1, null],
      [2, null],
      [1, 52],
      [3, 55],
    ] as const) {
      expect(countNearText(BREAKS, count, note)).toBe(
        countNear(count, 'break', note),
      )
    }
  })
})
