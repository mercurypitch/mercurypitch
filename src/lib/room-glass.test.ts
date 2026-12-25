// ============================================================
// Room glass: the one scale every room reads its slider by
// ============================================================

import { beforeEach, describe, expect, it } from 'vitest'
import { createRoomGlass } from './room-glass'

const KEY = 'test_room_glass'

describe('room glass', () => {
  beforeEach(() => {
    localStorage.removeItem(KEY)
  })

  const glass = createRoomGlass({ storageKey: KEY, defaultValue: 0.55 })

  it('runs from the room as it shipped to as open as it goes', () => {
    expect(glass.spec).toEqual({
      storageKey: KEY,
      defaultValue: 0.55,
      min: 0,
      max: 1,
      step: 0.025,
    })
  })

  it('names four stops, each up to and with its own edge', () => {
    expect([0, 0.2].map(glass.stop)).toEqual(['focused', 'focused'])
    expect([0.21, 0.45].map(glass.stop)).toEqual(['soft', 'soft'])
    expect([0.46, 0.7].map(glass.stop)).toEqual(['clear', 'clear'])
    expect([0.71, 1].map(glass.stop)).toEqual(['open', 'open'])
  })

  it('gives whole percent', () => {
    expect([0, 0.125, 0.55, 1].map(glass.percent)).toEqual([0, 13, 55, 100])
  })

  it('reads a value off the scale as the nearest end, and no value as the default', () => {
    expect(glass.stop(-4)).toBe('focused')
    expect(glass.percent(7)).toBe(100)
    expect(glass.stop(Number.NaN)).toBe('clear')
    expect(glass.percent(Number.NaN)).toBe(55)
  })

  it('keeps what was chosen', () => {
    expect(glass.load()).toBe(0.55)
    expect(glass.persist(0.8)).toBe(0.8)
    expect(glass.load()).toBe(0.8)
  })
})
