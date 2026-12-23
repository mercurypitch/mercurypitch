// ============================================================
// The bench's instruments in the pseudo-language
// ============================================================
//
// An instrument's name, how it is answered and what stands after its
// number come through the language layer (instruments.messages.ts, and the
// catalogue's drills.messages.ts for the names). What stays in English is
// named here: what only the older bench draws, which no build ships, every
// `measures` line and Calibration's row with its reading.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Rating } from '@/lib/ear/elo'
import { setAppLocale } from '@/lib/i18n/locale'
import type { ThresholdReadingEntry } from '@/stores/ear-lab-store'
import type { InstrumentReading, InstrumentView } from './instruments'
import { instrumentReading, INSTRUMENTS } from './instruments'

const kept = vi.hoisted(() => ({
  ratings: {} as Record<string, number>,
  readings: {} as Record<string, number>,
}))

vi.mock('@/stores/ear-lab-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  earPlayerRating: (drillId: string): Rating =>
    kept.ratings[drillId] === undefined
      ? { rating: 1000, attempts: 0 }
      : { rating: kept.ratings[drillId], attempts: 20 },
  latestThresholdReading: (drillId: string): ThresholdReadingEntry | null =>
    kept.readings[drillId] === undefined
      ? null
      : {
          drillId,
          value: kept.readings[drillId],
          spread: 1,
          tracks: 1,
          at: 0,
          source: 'practice',
        },
}))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** A letter the pseudo-language did not write. It accents every letter of a
 *  message, so a plain one inside the brackets is a word handed over as a
 *  value without coming through the layer, which a sweep lets pass. Or a
 *  number in the marks code types, which it writes in others (format.ts). */
const PLAIN = /[a-z]|\d\.\d|%/iu

/** The row only the older bench draws. */
const OLDER_BENCH: readonly InstrumentView[] = ['calibration']

beforeEach(() => {
  kept.ratings = {}
  kept.readings = {}
  setAppLocale('en-XA')
})

afterEach(() => setAppLocale('en'))

function read(view: InstrumentView): InstrumentReading {
  const instrument = INSTRUMENTS.find((entry) => entry.view === view)
  if (instrument === undefined) throw new Error(`no ${view} on the bench`)
  const reading = instrumentReading(instrument)
  if (reading === null) throw new Error(`${view} has no reading`)
  return reading
}

describe("the bench's instruments in the pseudo-language", () => {
  it('says every name and every answer, but the row no build draws', () => {
    const english = INSTRUMENTS.filter(
      ({ name, answer }) => !PSEUDO.test(name) || !PSEUDO.test(answer),
    )
    expect(english.map((instrument) => instrument.view)).toEqual(OLDER_BENCH)
  })

  it('writes a threshold with its unit', () => {
    kept.readings = {
      hairline: 9.44,
      'the-grid': 34.2,
      drift: 2.4,
      span: 5,
      'desk-colour': 3.3,
    }
    for (const view of ['hairline', 'grid', 'drift', 'span'] as const) {
      expect(read(view).unit, view).toMatch(PSEUDO)
    }
    // The Desk's reading has no unit in any language, and a screen asks
    // whether there is one.
    expect(read('desk').unit).toBe('')
  })

  it("writes the voice's rating and the note value cleared after a rating", () => {
    kept.ratings = { home: 1310, 'home-sing': 1240 }
    expect(read('home').unit).toMatch(PSEUDO)
    expect(read('home').unit).toContain('1240')
    for (const rating of [1140, 1390, 1640, 1810]) {
      kept.ratings = { pulse: rating }
      const { unit } = read('pulse')
      expect(unit, String(rating)).toMatch(PSEUDO)
      expect(unit, String(rating)).not.toMatch(PLAIN)
    }
  })
})
