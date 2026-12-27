// ============================================================
// A slip on a rated run's plate: two names and the words between them
// ============================================================
//
// The row is a flex line: each part is an item, and the gap between two is
// the row's. In Italian the words begin with a colon, "4 Fa: hai sentito
// 5 Sol", which stood 6 px off the name as if a space came before it. French
// does set a space before its colon, so there it keeps the gap.
//
// A language is loaded once in a file and is gone after its first test.

import { cleanup, render } from '@solidjs/testing-library'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { RatingPlate } from '@/features/ear-lab/stage-room'
import { loadLocale } from '@/lib/i18n/copy'
import type { Locale } from '@/lib/i18n/locale'
import { setAppLocale } from '@/lib/i18n/locale'
import { PlateOnDesk } from './MercPlate'

vi.mock('@/components/room-kit/reduced-motion', () => ({
  prefersReducedMotion: () => true,
}))

const PLATE: RatingPlate = {
  kind: 'rating',
  rating: 1212,
  before: 1200,
  source: 'Function rating',
  settling: null,
  rounds: 1,
  right: 0,
  outcomes: [{ correct: false, title: 'Round 1' }],
  slips: [{ expected: '4 Fa', answered: '5 Sol', count: 1 }],
}

/** The slip's items as the row has them, without its count. */
function items(): string[] {
  const { container } = render(() => (
    <PlateOnDesk
      plate={PLATE}
      own={null}
      drillId="home"
      short={false}
      faculty="Function"
    />
  ))
  const row = container.querySelector('section li')
  const words = Array.from(
    row?.childNodes ?? [],
    (node) => node.textContent ?? '',
  )
  cleanup()
  return words.filter((text) => text !== '').slice(0, 3)
}

describe('the names and the words of a slip', () => {
  const read: Partial<Record<Locale, string[]>> = {}

  beforeAll(async () => {
    for (const locale of ['en', 'fr', 'it'] as const) {
      if (locale !== 'en') await loadLocale(locale)
      setAppLocale(locale)
      read[locale] = items()
    }
  })
  afterAll(() => setAppLocale('en'))

  it('stand apart in English', () => {
    expect(read.en).toEqual(['4 Fa', 'heard as', '5 Sol'])
  })

  it('leave the Italian colon at the name it follows', () => {
    expect(read.it).toEqual(['4 Fa:', 'hai sentito', '5 Sol'])
  })

  it('keep the space French sets before its colon', () => {
    expect(read.fr).toEqual(['4 Fa', ': tu as entendu', '5 Sol'])
  })
})
