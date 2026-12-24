import { describe, expect, it } from 'vitest'
import { holdUnits } from './hold-units'

describe('a number and its unit in Merc’s bubble', () => {
  it('stay on one row, in every language', () => {
    expect(holdUnits('It was 250 Hz, up 12.0 dB. The boost widens.')).toBe(
      'It was 250\u00a0Hz, up 12.0\u00a0dB. The boost widens.',
    )
    expect(holdUnits('Es war das Band bei 1 kHz.')).toBe(
      'Es war das Band bei 1\u00a0kHz.',
    )
    expect(holdUnits('Realce: 12,0 dB → 24,0 dB')).toBe(
      'Realce: 12,0\u00a0dB → 24,0\u00a0dB',
    )
    expect(holdUnits('Click 4 was 22 ms early.')).toBe(
      'Click 4 was 22\u00a0ms early.',
    )
  })

  it('leave every other word where it wraps', () => {
    for (const line of ['The 5 notes held.', 'Round 3 Hzx', 'Hz and dB']) {
      expect(holdUnits(line)).toBe(line)
    }
  })
})
