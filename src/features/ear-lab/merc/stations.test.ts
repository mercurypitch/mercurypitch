// The six stations: every instrument at the station of its catalogue
// faculty, and each station's number from its own instruments only.

import { beforeEach, describe, expect, it } from 'vitest'
import { INSTRUMENTS } from '@/features/ear-lab/instruments'
import { recordIdentificationAnswer, resetEarLabStore, } from '@/stores/ear-lab-store'
import { readingDrawn, STATION_ORDER, stationCast, stationInstruments, stationOf, stationReading, } from './stations'

const names = (faculty: Parameters<typeof stationInstruments>[0]) =>
  stationInstruments(faculty).map((instrument) => instrument.name)

function answer(drillId: string, correct: boolean): void {
  recordIdentificationAnswer({
    drillId,
    itemId: `${drillId}:x`,
    itemDifficulty: { rating: 1000, attempts: 0 },
    correct,
    guessRate: 0.25,
    expected: 'x',
    answered: correct ? 'x' : 'y',
  })
}

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
})

describe('the stations', () => {
  it('seat Cadence and Bassline at Colour, where their readings count', () => {
    expect(stationOf('cadence')).toBe('colour')
    expect(stationOf('bassline')).toBe('colour')
    expect(names('colour')).toEqual([
      'Stack',
      'Cadence',
      'Bassline',
      'The desk',
    ])
    expect(names('function')).toEqual(['Home', 'Gravity', 'The Pull'])
  })

  it('seat every instrument but Calibration at exactly one station', () => {
    const seated = STATION_ORDER.flatMap((faculty) =>
      stationInstruments(faculty).map((instrument) => instrument.view),
    )
    const all = INSTRUMENTS.filter((i) => i.view !== 'calibration').map(
      (i) => i.view,
    )
    expect([...seated].sort()).toEqual([...all].sort())
  })

  it('say their cast', () => {
    expect(stationCast('resolution')).toBe('Hairline + 1')
    expect(stationCast('function')).toBe('Home + 2')
    expect(stationCast('wild')).toBe('The Field Book')
  })

  it("read a station's number from its own instruments only", () => {
    // Cadence is Colour's now: it moves Colour and leaves Function alone.
    answer('cadence', true)
    expect(stationReading('function')).toBeNull()
    expect(stationReading('colour')?.source).toBe('Cadence')
    answer('home', true)
    expect(stationReading('function')?.source).toBe('Home')
  })

  it('seat calibration at no station', () => {
    expect(stationOf('calibration')).toBeNull()
  })

  it("seat the Field Book's page with its drills, in the Wild", () => {
    expect(stationOf('field-book')).toBe('wild')
    expect(stationOf('wild-echo')).toBe('wild')
  })
})

describe("a row's reading, drawn", () => {
  const drawn = (value: string, unit: string) => readingDrawn({ value, unit })

  it('breaks two facts after their dot and nowhere else', () => {
    expect(drawn('1310', '· voice 1240')).toEqual({
      text: '1310\u00a0· voice\u00a01240',
      pair: true,
    })
    expect(drawn('1420', '· eighths')).toEqual({
      text: '1420\u00a0· eighths',
      pair: true,
    })
  })

  it('keeps one number and its unit as they are', () => {
    expect(drawn('9.4', '¢')).toEqual({ text: '9.4\u00a0¢', pair: false })
    expect(drawn('1050', '')).toEqual({ text: '1050', pair: false })
  })
})
