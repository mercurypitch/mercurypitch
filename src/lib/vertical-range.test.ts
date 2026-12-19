import { describe, expect, it } from 'vitest'
import { verticalRangeFromBox } from './vertical-range'

describe('verticalRangeFromBox', () => {
  it('reads a range taller than it is wide as vertical', () => {
    expect(verticalRangeFromBox({ width: 16, height: 129 })).toBe(true)
  })

  it('reads a range that stayed horizontal as unsupported', () => {
    // Chromium before 124 ignores writing-mode on a range.
    expect(verticalRangeFromBox({ width: 129, height: 16 })).toBe(false)
  })

  it('makes no claim when nothing was laid out', () => {
    expect(verticalRangeFromBox(null)).toBeNull()
    expect(verticalRangeFromBox({ width: 0, height: 0 })).toBeNull()
  })
})
