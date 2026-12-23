// ============================================================
// The month's songs in English, pinned before they move into messages
// ============================================================
//
// Every line karaoke-songs.ts writes: what is left, on the import's chip and
// in the rows of the room and of Settings; what an import costs; when the
// next songs come; how the subscription stands; and what the store answered
// to Restore purchase. Each is held whole, at every count and on every
// device that turns a word of it. These cases were written before the words
// moved into their messages module and stay as they are through the move, so
// the move is seen to change no word.
//
// The days are the device's own, except the free song's, which is the
// server's: each case is made from the day it should read, so it holds in
// any time zone and on a phone set to any region.

import { afterEach, describe, expect, it } from 'vitest'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import type { KaraokeSongs } from './karaoke-songs'
import { collectLine, confirmCostLine, formatRenewal, importChip, importLine, nextFreeSongLine, nextFreeSongOn, noSongsLeftLine, restoreNote, songsOptionRow, subscriptionStatusLine, } from './karaoke-songs'

/** A subscriber within the month's grant, `left` of 20 still to import. */
const month = (left: number): KaraokeSongs => ({
  left,
  subscribed: true,
  renewsAt: null,
  perPeriod: 20,
})

/** A singer without a subscription, `left` songs theirs. */
const none = (left: number | null): KaraokeSongs => ({
  left,
  subscribed: false,
  renewsAt: null,
  perPeriod: 20,
})

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

/** A moment of the device's own day, as the server writes one. */
const local = (monthIndex: number, day: number, hour: number, minute = 0) =>
  new Date(2026, monthIndex, day, hour, minute).toISOString()

let putBack: (() => void) | undefined

afterEach(() => {
  putBack?.()
  putBack = undefined
})

/** The devices a line can name, and how a test makes the page one. */
const DEVICES = [
  ['phone', () => undefined],
  ['iPad', actAsIpad],
  ['tablet', actAsAndroidTablet],
] as const

describe('when to open the app again for a song', () => {
  it.each(DEVICES)('says it on a %s', (device, act) => {
    putBack = act()

    expect([1, 2, 5, 21].map(collectLine)).toEqual([
      `Open Mercury Pitch within about a day to save it to this ${device}.`,
      `Open Mercury Pitch within about a day to save them to this ${device}.`,
      `Open Mercury Pitch within about a day to save them to this ${device}.`,
      `Open Mercury Pitch within about a day to save them to this ${device}.`,
    ])
  })
})

describe('the chip on the import row', () => {
  it("counts a subscriber's month", () => {
    expect([20, 14, 2, 1].map((left) => importChip(month(left)))).toEqual([
      '20 of 20 songs left',
      '14 of 20 songs left',
      '2 of 20 songs left',
      '1 of 20 songs left',
    ])
  })

  it('counts songs carried over, and songs of a review access', () => {
    expect(importChip(month(34))).toBe('34 songs left')
    expect(importChip(none(3))).toBe('3 songs left')
    expect(importChip(none(1))).toBe('1 song left')
  })

  it("names a signed-in singer's one free song", () => {
    expect(importChip({ ...none(1), free: 1 })).toBe(
      'Your free song this month',
    )
    expect(importChip({ ...none(2), free: 1 })).toBe('2 songs left')
  })

  it('says nothing with none left, or while nothing is known', () => {
    expect([importChip(none(0)), importChip(none(null))]).toEqual([null, null])
  })
})

describe('the line under Import a song', () => {
  it.each(DEVICES)('says what Cloud does with one, on a %s', (device, act) => {
    putBack = act()

    expect(importLine(none(0))).toBe(
      `Any song from Files. Our server separates the voice from the music, and the song then lives on this ${device}. Part of the subscription.`,
    )
  })

  it('says what a song may be, where one can be imported', () => {
    const line = 'Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes.'

    expect([none(1), none(null), month(0), month(20)].map(importLine)).toEqual([
      line,
      line,
      line,
      line,
    ])
  })
})

describe('the row of the songs left', () => {
  it("names a subscriber's month", () => {
    expect([20, 1, 0].map((left) => songsOptionRow(month(left)))).toEqual([
      { label: 'Songs this month', value: '20 of 20 left' },
      { label: 'Songs this month', value: '1 of 20 left' },
      { label: 'Songs this month', value: '0 of 20 left' },
    ])
  })

  it('names songs with no month to them', () => {
    expect([month(34), none(3), none(1), none(0)].map(songsOptionRow)).toEqual([
      { label: 'Songs', value: '34 left' },
      { label: 'Songs', value: '3 left' },
      { label: 'Songs', value: '1 left' },
      { label: 'Songs', value: 'None left' },
    ])
    expect(songsOptionRow(none(null))).toBeNull()
  })
})

describe('what an import costs', () => {
  it("says it of a subscriber's month", () => {
    expect(
      [1, 3, 18, 19].map((count) => confirmCostLine(month(18), count)),
    ).toEqual([
      'Uses 1 of your 20 songs this month. 17 left after this.',
      'Uses 3 of your 20 songs this month. 15 left after this.',
      'Uses 18 of your 20 songs this month. 0 left after this.',
      'Uses 19 of your 20 songs this month. 0 left after this.',
    ])
  })

  it('says it of songs with no month to them', () => {
    expect(confirmCostLine(month(34), 1)).toBe(
      'Uses 1 of your songs. 33 left after this.',
    )
    expect(confirmCostLine(none(3), 2)).toBe(
      'Uses 2 of your songs. 1 left after this.',
    )
    expect(confirmCostLine(none(1), 1)).toBe(
      'Uses 1 of your songs. 0 left after this.',
    )
  })

  it('names no songs left while the server has not said', () => {
    expect([1, 2].map((count) => confirmCostLine(none(null), count))).toEqual([
      'Uses 1 of your songs.',
      'Uses 2 of your songs.',
    ])
  })
})

describe('the day the next songs come', () => {
  it('writes the day first and the month whole, every month of the year', () => {
    expect(
      MONTHS.map((_, index) => formatRenewal(local(index, 3, 12))),
    ).toEqual(MONTHS.map((name) => `3 ${name}`))
  })

  it("reads it in the device's own time zone, from its first minute to its last", () => {
    expect([
      formatRenewal(local(9, 27, 0, 1)),
      formatRenewal(local(9, 27, 23, 59)),
      formatRenewal(local(11, 31, 23, 59)),
      formatRenewal(local(0, 1, 0, 1)),
    ]).toEqual(['27 October', '27 October', '31 December', '1 January'])
  })

  it('says nothing of a day the server did not give', () => {
    expect([formatRenewal(null), formatRenewal('soon')]).toEqual([null, null])
  })

  it('tells a subscriber with none left when more come', () => {
    expect(noSongsLeftLine(month(0))).toBe(
      "You've used all your songs this month. 20 more next month.",
    )
    expect(noSongsLeftLine({ ...month(0), renewsAt: local(9, 27, 12) })).toBe(
      "You've used all your songs this month. 20 more on 27 October.",
    )
    expect(
      noSongsLeftLine({ ...month(0), renewsAt: local(0, 1, 9), perPeriod: 25 }),
    ).toBe("You've used all your songs this month. 25 more on 1 January.")
  })

  it("names the free song's day as the server counts it, wherever the phone is", () => {
    const at = (iso: string) => new Date(iso)

    expect(
      [
        '2026-10-01T00:00:00.000Z',
        '2026-10-31T23:59:59.000Z',
        '2026-11-30T23:30:00.000Z',
        '2026-12-31T23:59:59.000Z',
      ].map((iso) => nextFreeSongOn(at(iso))),
    ).toEqual(['1 November', '1 November', '1 December', '1 January'])
    expect(nextFreeSongLine(at('2026-12-31T23:59:59.000Z'))).toBe(
      'Your next free song comes on 1 January.',
    )
  })
})

describe('how the subscription stands', () => {
  it('says each way it can', () => {
    expect([
      subscriptionStatusLine(none(0)),
      subscriptionStatusLine(month(20)),
      subscriptionStatusLine({ ...month(20), renewsAt: local(9, 27, 12) }),
      subscriptionStatusLine({ ...month(20), renewsAt: local(4, 1, 12) }),
    ]).toEqual([
      'Not subscribed',
      'Subscribed',
      'Subscribed, renews on 27 October',
      'Subscribed, renews on 1 May',
    ])
  })
})

describe('what the store answered to Restore purchase', () => {
  it('says each answer it can give', () => {
    expect(
      (['restored', 'nothing', 'unavailable', 'failed'] as const).map(
        restoreNote,
      ),
    ).toEqual([
      'Your Mercury Pitch Cloud subscription is restored.',
      'No Mercury Pitch Cloud subscription was found to restore.',
      'Purchases are not available yet.',
      'The store could not restore purchases. Try again in a moment.',
    ])
  })
})
