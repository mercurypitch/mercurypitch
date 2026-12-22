// The bench's headline in English, word for word: the number that matters
// most right now and how it has moved, from a seal, from practice alone and
// before anything is measured.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetEarLabStore } from '@/stores/ear-lab-store'
import { DAY, daysAgo, NOW, reading, seal } from './ear-record.fixture'
import { headline } from './EarLabDashboard'

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
})

afterEach(() => vi.useRealTimers())

/** The two lines Merc's bench draws; the third is the older bench's. */
function lines(): string[] {
  const { lead, rest } = headline()
  return [lead, rest]
}

/** The middle of each month of the year before NOW, in days before it. */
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
].map((name, month) => ({
  name,
  days: (NOW - Date.UTC(month > 9 ? 2025 : 2026, month, 15, 12)) / DAY,
}))

describe("the bench's headline, in English", () => {
  it('sends a player with no reading to the first', () => {
    expect(lines()).toEqual([
      'Nothing measured yet.',
      'Two minutes on Hairline is a first reading.',
    ])
  })

  it('says the sealed Index and the day of it, while it is the only one', () => {
    daysAgo(2, () => seal(12))
    expect(lines()).toEqual(['Index 465.', 'Sealed Nov 1.'])
  })

  it('says the Index, and the month the one before it was sealed in', () => {
    const said = MONTHS.map(({ days }) => {
      resetEarLabStore()
      daysAgo(days, () => seal(20))
      seal(12)
      return lines()
    })
    expect(said).toEqual(
      MONTHS.map(({ name }) => ['Index 465.', `In ${name} it was 268.`]),
    )
  })

  it('says cents without a seal, one of them alone, and sends to a seal', () => {
    const said = [0.6, 1.4, 1.6, 12.4].map((value) => {
      resetEarLabStore()
      reading('hairline', value)
      return lines()
    })
    expect(said).toEqual(
      ['1 cent.', '1 cent.', '2 cents.', '12 cents.'].map((lead) => [
        lead,
        'Run a calibration to mark the glass.',
      ]),
    )
  })

  it('says how the cents have moved once a week lies between two readings', () => {
    daysAgo(6, () => reading('hairline', 22.4))
    reading('hairline', 9.4)
    expect(lines()).toEqual([
      '9 cents.',
      'Run a calibration to mark the glass.',
    ])

    resetEarLabStore()
    daysAgo(30, () => reading('hairline', 22.4))
    reading('hairline', 9.4)
    expect(lines()).toEqual(['9 cents.', 'In October it was 22.'])
  })
})
