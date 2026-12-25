// ============================================================
// Relay rules — who gets the relay, and whose access ends
// ============================================================

import { describe, expect, it } from 'vitest'
import type { Reading } from './relay-meter'
import type { Book, Login, Wish } from './relay-rules'
import { BLIND_MS, COUNT_MS, DAY_BYTES, EMPTY_MS, emptyBook, enter, follow, HOME_LOGINS, isUsedUp, LOGIN_BYTES, MONTH_BYTES, MOST_LOGINS, refusal as refusalAt, ROOM_LOGINS, SHARES, strikeOut, toEnd, turnPage, } from './relay-rules'

const HOUR = 3600
const NOW = Date.UTC(2027, 0, 10, 20)
const DAY_MS = 24 * HOUR * 1000
const NOTHING: Reading = { at: NOW, month: 0, today: 0, busiest: [] }
const wish = { seconds: 4 * HOUR, room: 'A' }
const refusal = (...asks: [Book, Reading | null, Wish]): string | null =>
  refusalAt(...asks, NOW)

function book(): Book {
  const made = emptyBook()
  turnPage(made, NOW)
  return made
}
const login = (more: Partial<Login> = {}): Login => ({
  until: NOW + 4 * HOUR * 1000,
  room: 'A',
  ...more,
})

describe('the numbers', () => {
  it('end well before the 1,000 GB that cost nothing', () => {
    // The last day may begin just below the month's limit.
    expect(MONTH_BYTES + DAY_BYTES).toBeLessThanOrEqual(900e9)
  })

  it('leave a full room of cameras alone', () => {
    const cameras = (11 * 1.75e6 * wish.seconds) / 8
    expect(LOGIN_BYTES).toBeGreaterThan(cameras)
    expect(DAY_BYTES).toBeGreaterThan(2 * cameras)
  })

  it('keep at least half of the accesses for Jam', () => {
    expect(SHARES.party).toBeLessThanOrEqual(MOST_LOGINS / 2)
  })
})

describe('follow', () => {
  const last = { ...NOTHING, month: 500, today: 50 }

  it('goes by the new count', () => {
    const next = { at: NOW + 1, month: 600, today: 70, busiest: [] }
    expect(follow(null, next)).toEqual(next)
    expect(follow(last, next)).toEqual(next)
  })

  it('but within a day by no sum that has shrunk', () => {
    const at = NOW + 1
    const busiest: Reading['busiest'] = [['a', 9]]
    const less = { at, month: 0, today: 0, busiest }
    expect(follow(last, less)).toEqual({ ...last, at, busiest })
    const half = { at, month: 499, today: 60, busiest }
    expect(follow(last, half)).toEqual({ ...half, month: 500 })
  })

  it('and by none that has lost half of a large one', () => {
    const large = { ...NOTHING, month: DAY_BYTES }
    const half = { ...NOTHING, at: NOW + 1, month: DAY_BYTES / 2 }
    expect(follow(large, half).month).toBe(DAY_BYTES)
    const less = { ...half, month: DAY_BYTES / 2 - 1 }
    expect(() => follow(large, less)).toThrow('lost half')
    const small = { ...NOTHING, month: DAY_BYTES - 1 }
    expect(follow(small, NOTHING).month).toBe(DAY_BYTES - 1)
  })

  it('and starts over on the next day', () => {
    const at = NOW + 4 * HOUR * 1000
    const next = { at, month: 5, today: 0, busiest: [] }
    expect(follow(last, next)).toEqual(next)
    expect(follow({ ...last, month: DAY_BYTES }, next)).toEqual(next)
  })
})

describe('refusal', () => {
  it('has none when all is well', () => {
    expect(refusal(book(), NOTHING, wish)).toBe(null)
  })

  it('goes by a count, and by none that is old', () => {
    expect(refusal(book(), null, wish)).toBe('no count')
    const after = (ms: number): string | null =>
      refusalAt(book(), NOTHING, wish, NOW + ms)
    expect(after(COUNT_MS - 1)).toBe(null)
    expect(after(COUNT_MS)).toBe('no count')
  })

  it.each([
    ['31 days', { month: MONTH_BYTES }],
    ['today', { today: DAY_BYTES }],
  ])('keeps to what may be sent in %s', (_, sent) => {
    const reading = { ...NOTHING, ...sent }
    expect(isUsedUp(reading)).toBe(true)
    expect(refusal(book(), reading, wish)).toBe('used up')
    const almost = Object.fromEntries(
      Object.entries(sent).map(([key, bytes]) => [key, bytes - 1]),
    )
    expect(refusal(book(), { ...NOTHING, ...almost }, wish)).toBe(null)
  })

  it('lends to so many at the same time', () => {
    const full = book()
    for (let n = 1; n < MOST_LOGINS; n++)
      enter(full, `u${n}`, login({ room: `R${n}` }))
    expect(refusal(full, NOTHING, wish)).toBe(null)
    enter(full, 'last', login({ room: 'Z' }))
    expect(refusal(full, NOTHING, wish)).toBe('all lent')
  })

  it('and to so many of one home', () => {
    const lent = book()
    for (let n = 0; n < HOME_LOGINS; n++)
      enter(lent, `u${n}`, login({ room: `R${n}`, home: 'x' }))
    const asks = (home?: string): string | null =>
      refusal(lent, NOTHING, { ...wish, home })
    expect(asks('x')).toBe('enough for this address')
    expect(asks('y')).toBe(null)
    expect(asks()).toBe(null)
    delete lent.logins.u0
    expect(asks('x')).toBe(null)
  })

  it('to the parties no more than their share, which leaves the rest to Jam', () => {
    const lent = book()
    const party = { seconds: 600, by: 'party' }
    for (let n = 0; n < SHARES.party; n++) {
      expect(refusal(lent, NOTHING, party)).toBe(null)
      enter(lent, `p${n}`, login({ room: undefined, by: 'party' }))
    }
    expect(refusal(lent, NOTHING, party)).toBe('its share is lent')
    const jam = { ...wish, by: 'jam' }
    for (let n = SHARES.party; n < MOST_LOGINS; n++) {
      expect(refusal(lent, NOTHING, jam)).toBe(null)
      enter(lent, `j${n}`, login({ room: `R${n}`, by: 'jam' }))
    }
    expect(refusal(lent, NOTHING, jam)).toBe('all lent')
    // One that is given back is there for the next party.
    strikeOut(lent, 'p0')
    expect(refusal(lent, NOTHING, party)).toBe(null)
  })

  it('and to one room so often in a day, not to the next one', () => {
    const busy = book()
    for (let n = 0; n < ROOM_LOGINS; n++) enter(busy, `u${n}`, login())
    expect(refusal(busy, NOTHING, wish)).toBe('enough for this room')
    expect(refusal(busy, NOTHING, { ...wish, room: 'B' })).toBe(null)
    expect(refusal(busy, NOTHING, { seconds: 600 })).toBe(null)
    turnPage(busy, NOW + DAY_MS)
    expect(refusal(busy, NOTHING, wish)).toBe(null)
  })
})

describe('the book', () => {
  it('stays small, however many rooms there are in a day', () => {
    const lent = book()
    for (let n = 0; n < 12_000; n++) enter(lent, 'u', login({ room: `R${n}` }))
    expect(Object.keys(lent.rooms).length).toBeLessThanOrEqual(5000)
  })

  it('drops an access that is over', () => {
    const lent = book()
    enter(lent, 'u', login())
    turnPage(lent, login().until - 1)
    expect(lent.logins).toHaveProperty('u')
    turnPage(lent, login().until)
    expect(lent.logins).toEqual({})
  })

  it('and forgets one that never was', () => {
    const lent = book()
    enter(lent, 'u', login())
    strikeOut(lent, 'u')
    strikeOut(lent, 'u')
    expect(lent.logins).toEqual({})
    expect(lent.rooms.A).toBe(0)
  })
})

describe('toEnd', () => {
  function lent(): Book {
    const made = book()
    for (const name of ['a', 'b', 'c']) enter(made, name, login())
    return made
  }

  it('leaves them alone as long as nothing is wrong', () => {
    const busiest: Reading['busiest'] = [['a', LOGIN_BYTES - 1]]
    expect(toEnd(lent(), { ...NOTHING, busiest }, NOW)).toEqual([])
  })

  it('ends all when there has been no count for so long', () => {
    const after = (ms: number): string[] => toEnd(lent(), NOTHING, NOW + ms)
    expect(after(BLIND_MS - 1)).toEqual([])
    expect(after(BLIND_MS)).toEqual(['a', 'b', 'c'])
    expect(toEnd(lent(), null, NOW)).toEqual(['a', 'b', 'c'])
  })

  it('ends one that sends too much, and no other', () => {
    const busiest: Reading['busiest'] = [
      ['b', LOGIN_BYTES],
      ['c', 1],
    ]
    expect(toEnd(lent(), { ...NOTHING, busiest }, NOW)).toEqual(['b'])
  })

  it('ends all when it is used up, those that send the most first', () => {
    const reading: Reading = {
      ...NOTHING,
      today: DAY_BYTES,
      busiest: [
        ['c', 9],
        ['b', 2],
      ],
    }
    expect(toEnd(lent(), reading, NOW)).toEqual(['c', 'b', 'a'])
  })

  it('has nothing to do with one that isn’t in the book', () => {
    const reading: Reading = {
      ...NOTHING,
      today: DAY_BYTES,
      busiest: [['x', DAY_BYTES]],
    }
    expect(toEnd(book(), reading, NOW)).toEqual([])
  })

  it('ends one whose room stays empty', () => {
    const left = lent()
    left.logins.a.empty = NOW - EMPTY_MS + 1
    left.logins.b.empty = NOW - EMPTY_MS
    expect(toEnd(left, NOTHING, NOW)).toEqual(['b'])
  })
})
