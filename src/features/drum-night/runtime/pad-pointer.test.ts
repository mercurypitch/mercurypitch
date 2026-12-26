// What counts as a strike on a drum pad, and how hard it is.
import { describe, expect, it } from 'vitest'
import { padStrike } from './pad-pointer'

function pointer(init: Partial<PointerEvent>): PointerEvent {
  return { button: 0, isPrimary: true, pressure: 0, ...init } as PointerEvent
}

describe('a pointer that comes down on a drum pad', () => {
  it('strikes as hard as it is pressed, within what a drum has', () => {
    expect(padStrike(pointer({ pressure: 0.25 }))).toBe(68)
    expect(padStrike(pointer({ pressure: 3 }))).toBe(127)
    expect(padStrike(pointer({ pressure: 0 }))).toBe(105)
  })

  it('strikes while another finger is down', () => {
    expect(padStrike(pointer({ isPrimary: false }))).not.toBeNull()
  })

  it('is a thumb laid flat, but no palm', () => {
    expect(padStrike(pointer({ width: 141, height: 141 }))).not.toBeNull()
    expect(padStrike(pointer({ width: 90, height: 220 }))).toBeNull()
    expect(padStrike(pointer({ width: 220, height: 90 }))).toBeNull()
  })

  it('is no strike with another button', () => {
    expect(padStrike(pointer({ button: 2 }))).toBeNull()
  })
})
