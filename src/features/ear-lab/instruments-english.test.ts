// The bench's instruments in English, word for word: each one's name, its
// caption and how it is answered, by view, and what stands after its
// number. The English diff compares the words a change holds, not where
// each one is read, so an answer read under another instrument would pass
// it. It would not pass these.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Rating } from '@/lib/ear/elo'
import type { ThresholdReadingEntry } from '@/stores/ear-lab-store'
import type { InstrumentReading, InstrumentView } from './instruments'
import { instrumentReading, INSTRUMENTS } from './instruments'

const kept = vi.hoisted(() => ({
  ratings: {} as Record<string, Rating>,
  readings: {} as Record<string, number>,
  sealedAt: null as number | null,
}))

vi.mock('@/stores/ear-lab-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  earPlayerRating: (drillId: string): Rating =>
    kept.ratings[drillId] ?? { rating: 1000, attempts: 0 },
  latestThresholdReading: (drillId: string): ThresholdReadingEntry | null =>
    kept.readings[drillId] === undefined
      ? null
      : {
          drillId,
          value: kept.readings[drillId],
          spread: 1,
          tracks: 1,
          source: 'practice',
          at: 0,
        },
  latestCalibration: () =>
    kept.sealedAt === null
      ? null
      : { at: kept.sealedAt, index: 600, parts: {}, readings: [] },
}))

function read(view: InstrumentView): InstrumentReading | null {
  const instrument = INSTRUMENTS.find((entry) => entry.view === view)
  if (instrument === undefined) throw new Error(`no ${view}`)
  return instrumentReading(instrument)
}

beforeEach(() => {
  kept.ratings = {}
  kept.readings = {}
  kept.sealedAt = null
})

describe("the bench's instruments, in English", () => {
  it('say their name, their caption and their answer', () => {
    expect(
      INSTRUMENTS.map((instrument) => [
        instrument.view,
        instrument.name,
        instrument.measures,
        instrument.answer,
      ]),
    ).toEqual([
      [
        'hairline',
        'Hairline',
        'Resolution · cents',
        'Two tones: which was higher',
      ],
      [
        'beat-hunt',
        'Beat Hunt',
        'Resolution · beats',
        'Two pairs of tones: which pair was beating',
      ],
      [
        'home',
        'Home',
        'Function · degree',
        'A cadence, one note: name the degree, tap or sing',
      ],
      [
        'gravity',
        'Gravity',
        'Function · chromatic',
        'One note of the twelve over a planted key: name it',
      ],
      [
        'the-pull',
        'The Pull',
        'Function · tendency',
        'Two degrees: which one leans harder',
      ],
      [
        'cadence',
        'Cadence',
        'Function · progression',
        'A progression on the guitar: name it in numerals',
      ],
      [
        'bassline',
        'Bassline',
        'Function · root motion',
        'Four bass roots under a held tonic: tap them back',
      ],
      [
        'grid',
        'The Grid',
        'Time · milliseconds',
        'Six clicks: which one left the lattice',
      ],
      [
        'drift',
        'Drift',
        'Time · tempo',
        'A click train: did the tempo hold, gain or lose',
      ],
      ['leap', 'Leap', 'Shape · interval', 'Two notes: name the interval'],
      [
        'stack',
        'Stack',
        'Color · chord quality',
        'One chord, roved root: name its quality',
      ],
      [
        'desk',
        'The desk',
        'Color · the mixing desk',
        'A boosted band, the heavier render, a named fault',
      ],
      [
        'contour',
        'Contour',
        'Shape · direction',
        'Two quick tones: up, down or level',
      ],
      [
        'echo',
        'Echo',
        'Shape · dictation',
        'A phrase in a planted key: tap it back in order',
      ],
      [
        'span',
        'Span',
        'Shape · span',
        'The phrase grows a note at a time: how many hold?',
      ],
      [
        'pulse',
        'Pulse',
        'Time · rhythm',
        'A bar of onsets: your first tap starts yours',
      ],
      [
        'chart',
        'The Chart',
        'Time · reading',
        'A written bar over the click: tap it at sight',
      ],
      [
        'subdivide',
        'Subdivide',
        'Time · metre',
        'Two bars on the kit: name the metre',
      ],
      [
        'calibration',
        'Calibration',
        'Sealed · three pooled tracks',
        'About three minutes. The only reading that marks the glass.',
      ],
    ])
  })

  it("write a threshold's unit after its number", () => {
    kept.readings = {
      hairline: 9.44,
      'beat-hunt': 12,
      'the-grid': 18.6,
      drift: 2.44,
      span: 5.2,
      'desk-colour': 3.25,
    }
    expect(read('hairline')).toMatchObject({ value: '9.4', unit: '¢' })
    expect(read('beat-hunt')).toMatchObject({ value: '12.0', unit: '¢' })
    expect(read('grid')).toMatchObject({ value: '19', unit: 'ms' })
    expect(read('drift')).toMatchObject({ value: '2.4', unit: '%' })
    expect(read('span')).toMatchObject({ value: '5', unit: 'notes' })
    // The desk's drill is not in the catalogue: a number alone.
    expect(read('desk')).toMatchObject({ value: '3.3', unit: '' })
  })

  it('add the sung rating after the one for tapping', () => {
    kept.ratings = {
      home: { rating: 1310.4, attempts: 20 },
      gravity: { rating: 1180, attempts: 20 },
      echo: { rating: 1099.6, attempts: 20 },
    }
    expect(read('home')).toMatchObject({ value: '1310', unit: '' })
    kept.ratings = {
      ...kept.ratings,
      'home-sing': { rating: 1240.4, attempts: 3 },
      'gravity-sing': { rating: 987.6, attempts: 3 },
      'echo-sing': { rating: 1005, attempts: 3 },
    }
    expect(read('home')).toMatchObject({ value: '1310', unit: '· voice 1240' })
    expect(read('gravity')).toMatchObject({
      value: '1180',
      unit: '· voice 988',
    })
    expect(read('echo')).toMatchObject({ value: '1100', unit: '· voice 1005' })
  })

  it('name the finest note value a rhythm rating clears', () => {
    const cleared = [
      [1100, ''],
      [1140, '· quarters'],
      [1390, '· eighths'],
      [1640, '· triplets'],
      [1810, '· sixteenths'],
    ] as const
    for (const [rating, unit] of cleared) {
      kept.ratings = {
        pulse: { rating, attempts: 20 },
        chart: { rating, attempts: 20 },
      }
      expect(read('pulse')).toMatchObject({ value: String(rating), unit })
      expect(read('chart')).toMatchObject({ value: String(rating), unit })
    }
  })

  it('say a calibration is sealed, after its day', () => {
    kept.sealedAt = Date.UTC(2026, 11, 17, 12)
    expect(read('calibration')?.unit).toBe('sealed')
  })
})
