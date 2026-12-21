// The six stations in English, word for word: what each one is called, who
// is in its cast, and its number with every word around it. The words are
// built from the catalogue's names and from counts, so each form is read
// here with sample values.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { INSTRUMENTS } from '@/features/ear-lab/instruments'
import type { Rating } from '@/lib/ear/elo'
import type { CalibrationRunEntry, ReadingSource, ThresholdReadingEntry, } from '@/stores/ear-lab-store'
import { drillName, instrumentName, STATION_ORDER, stationCast, stationReading, stationTitle, wildSongs, } from './stations'

const kept = vi.hoisted(() => ({
  ratings: {} as Record<string, Rating>,
  readings: {} as Record<string, { value: number; source: ReadingSource }>,
  sealed: {} as CalibrationRunEntry['parts'],
  songs: 0,
}))

vi.mock('@/stores/ear-lab-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  earPlayerRating: (drillId: string): Rating =>
    kept.ratings[drillId] ?? { rating: 1000, attempts: 0 },
  latestThresholdReading: (drillId: string): ThresholdReadingEntry | null =>
    kept.readings[drillId] === undefined
      ? null
      : { drillId, spread: 1, tracks: 1, at: 0, ...kept.readings[drillId] },
  latestCalibration: (): CalibrationRunEntry => ({
    at: 0,
    index: 600,
    parts: kept.sealed,
    readings: [],
  }),
}))

vi.mock('@/features/ear-lab/wild-store', () => ({
  fieldBookSessions: () => Array.from({ length: kept.songs }, () => ({})),
}))

/** A rating that has settled, and one that has not. */
const settled = (rating: number): Rating => ({ rating, attempts: 20 })
const fresh = (rating: number): Rating => ({ rating, attempts: 3 })

beforeEach(() => {
  kept.ratings = {}
  kept.readings = {}
  kept.sealed = {}
  kept.songs = 0
})

describe('the six stations, in English', () => {
  it('say their title and their cast', () => {
    expect(
      STATION_ORDER.map((faculty) => [
        faculty,
        stationTitle(faculty),
        stationCast(faculty),
      ]),
    ).toEqual([
      ['resolution', 'Resolution', 'Hairline + 1'],
      ['function', 'Function', 'Home + 2'],
      ['shape', 'Shape', 'Leap + 3'],
      ['colour', 'Color', 'Stack + 3'],
      ['time', 'Time', 'The Grid + 4'],
      ['wild', 'Wild', 'The Field Book'],
    ])
  })

  it("write the Desk's name in capitals on its row, and no other's", () => {
    for (const instrument of INSTRUMENTS) {
      expect(instrumentName(instrument)).toBe(
        instrument.view === 'desk' ? 'The Desk' : instrument.name,
      )
    }
  })

  it("name a drill as the catalogue does, the desk's by its instrument", () => {
    expect(drillName('the-grid')).toBe('The Grid')
    expect(drillName('chart')).toBe('The Chart')
    expect(drillName('desk-colour')).toBe('The desk')
    expect(drillName('wild-echo')).toBe('wild-echo')
  })

  it("say a threshold's number, sealed or from practice", () => {
    kept.readings = {
      hairline: { value: 9.44, source: 'calibration' },
      'the-grid': { value: 34.2, source: 'practice' },
    }
    kept.sealed = { resolution: 618 }
    expect(stationReading('resolution')).toEqual({
      value: '9.4',
      unit: '¢',
      status: 'sealed',
      source: 'Hairline',
      direction: 'lower is finer',
      sealed: true,
    })
    expect(stationReading('time')).toEqual({
      value: '34',
      unit: 'ms',
      status: 'practice',
      source: 'The Grid',
      direction: 'lower is finer',
      sealed: false,
    })
  })

  it('say where a rating comes from: one drill by its name', () => {
    kept.ratings = { home: settled(1240) }
    expect(stationReading('function')).toEqual({
      value: '1240',
      unit: '',
      status: 'from Home',
      source: 'Home',
      direction: 'higher is stronger',
      sealed: false,
    })
    kept.ratings = { 'the-pull': settled(1100) }
    expect(stationReading('function')?.status).toBe('from The Pull')
  })

  it('say where a rating comes from: several drills by their count', () => {
    kept.ratings = { leap: settled(1200), echo: settled(1100) }
    expect(stationReading('shape')).toMatchObject({
      value: '1150',
      status: 'from 2 drills',
      source: '2 drills',
      direction: 'higher is stronger',
    })
    kept.ratings = {
      stack: settled(1200),
      cadence: settled(1200),
      bassline: settled(1200),
    }
    expect(stationReading('colour')).toMatchObject({
      status: 'from 3 drills',
      source: '3 drills',
    })
  })

  it('say a rating is settling in place of its source', () => {
    kept.ratings = { leap: settled(1200), echo: fresh(1100) }
    expect(stationReading('shape')).toMatchObject({
      status: 'settling',
      source: '2 drills',
    })
    kept.ratings = { stack: fresh(1000) }
    expect(stationReading('colour')).toMatchObject({
      status: 'settling',
      source: 'Stack',
    })
  })

  it("say the Wild's number is the Field Book's", () => {
    kept.ratings = { 'wild-home': settled(1180) }
    expect(stationReading('wild')).toEqual({
      value: '1180',
      unit: '',
      status: 'Field Book',
      source: 'the Field Book',
      direction: 'rated per song',
      sealed: false,
    })
  })

  it('count the songs read', () => {
    const said = [0, 1, 2, 12].map((songs) => {
      kept.songs = songs
      return wildSongs()
    })
    expect(said).toEqual([
      'No songs yet',
      '1 song read',
      '2 songs read',
      '12 songs read',
    ])
  })
})
