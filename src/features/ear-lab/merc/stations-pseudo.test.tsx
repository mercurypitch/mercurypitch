// ============================================================
// The six stations in the pseudo-language, and the names drawn beside them
// ============================================================
//
// A card's title, its cast, the words around its number and Wild's songs
// come through the language layer (stations.messages.ts, with the names
// from the catalogue's drills.messages.ts), and so do the names and units
// on a station's sheet, on Today's rows and on the Ear Report's plates.
// The rest of those screens moves in pull requests of its own. Its words
// are named where they are drawn: the bench's on a card with no number and
// in front of Wild's spoken line, and the sheet's around a row's name and
// its reading.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FacultyId } from '@/lib/ear/drills'
import { FACULTY_LABEL, findThresholdDrill } from '@/lib/ear/drills'
import type { Rating } from '@/lib/ear/elo'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import type { CalibrationRunEntry, ReadingSource, ThresholdReadingEntry, } from '@/stores/ear-lab-store'
import { recordIdentificationAnswer, recordThresholdReading, resetEarLabStore, } from '@/stores/ear-lab-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { SUNG_TASK, TASK } from './merc-lines'
import { MercBench } from './MercBench'
import { MercReport } from './MercReport'
import { drillName, instrumentName, STATION_ORDER, stationCast, stationInstruments, stationReading, stationTitle, wildSongs, } from './stations'
import { StationSheet } from './StationSheet'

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
vi.mock('@/features/ear-lab/wild-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  fieldBookSessions: () =>
    Array.from({ length: kept.songs }, (_, i) => ({
      sessionId: `song-${i}`,
      title: String(i + 1),
    })),
}))
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** A letter the pseudo-language did not write. It accents every letter of a
 *  message, so a plain one inside the brackets is a word handed over as a
 *  value without coming through the layer, which a sweep lets pass. */
const PLAIN = /[a-z]/iu

/** The stations with a number of their own; Wild's is the Field Book's. */
const MEASURED = STATION_ORDER.filter((faculty) => faculty !== 'wild')

/** What the bench writes itself in front of Wild's songs, for a screen
 *  reader (MercBench.tsx). */
const WILD_SPOKEN = ['Wild: the Field Book.']

/** What the bench writes itself on a card with no number. */
const BENCH_WORDS = [
  ...WILD_SPOKEN,
  'Unmeasured',
  'lower is finer',
  'higher is stronger',
  'rated per song',
]

/** What a sheet's row says beside a name and a reading: its button, how
 *  the drill is answered, and a rating's words (StationSheet.tsx). */
const ROW_WORDS = [
  ...Object.values(SUNG_TASK),
  ...Object.values(TASK),
  'Unmeasured',
  'settling',
  'Rating',
  'Start',
  'sung',
]

const settled = (rating: number): Rating => ({ rating, attempts: 20 })
const fresh = (rating: number): Rating => ({ rating, attempts: 3 })

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  kept.ratings = {}
  kept.readings = {}
  kept.sealed = {}
  kept.songs = 0
  setAppLocale('en-XA')
})

afterEach(() => {
  cleanup()
  setAppLocale('en')
})

/** Every station measured: one reading sealed, one from practice, a rating
 *  from one drill, one from several, and Wild's. */
function measureAll(): void {
  kept.readings = {
    hairline: { value: 9.44, source: 'calibration' },
    'beat-hunt': { value: 12, source: 'practice' },
    'the-grid': { value: 34.2, source: 'practice' },
    drift: { value: 2.4, source: 'practice' },
    span: { value: 5, source: 'practice' },
  }
  kept.sealed = { resolution: 618 }
  kept.ratings = {
    home: settled(1310),
    'home-sing': settled(1240),
    leap: settled(1200),
    echo: settled(1100),
    stack: settled(1050),
    pulse: settled(1420),
    'wild-home': settled(1180),
  }
  kept.songs = 3
}

function card(faculty: FacultyId): HTMLElement {
  const found = screen
    .getAllByTestId('merc-station')
    .find((entry) => entry.dataset.faculty === faculty)
  if (found === undefined) throw new Error(`no ${faculty} card on the bench`)
  return found
}

function sheet(faculty: FacultyId): HTMLElement[] {
  render(() => (
    <StationSheet
      faculty={faculty}
      lit={null}
      onStart={() => undefined}
      onOpenFieldBook={() => undefined}
      onClose={() => undefined}
    />
  ))
  return screen.getAllByTestId('merc-station-row')
}

describe("the bench's cards in the pseudo-language", () => {
  it('say a title, a cast and a number with nothing left in English', () => {
    measureAll()
    render(() => <MercBench onNavigate={() => undefined} />)
    for (const faculty of MEASURED) {
      const text = card(faculty).textContent ?? ''
      expect(text, faculty).toContain(stationTitle(faculty))
      expect(text, faculty).toContain(stationCast(faculty))
      expect(text, faculty).not.toMatch(PLAIN)
      expect(plainEnglish(card(faculty)), faculty).toEqual([])
    }
    expect(card('wild').textContent).not.toMatch(PLAIN)
    expect(plainEnglish(card('wild'), { names: WILD_SPOKEN })).toEqual([])
  })

  it('with no number, leave only the words the bench writes itself', () => {
    render(() => <MercBench onNavigate={() => undefined} />)
    for (const faculty of STATION_ORDER) {
      const text = card(faculty).textContent ?? ''
      expect(text, faculty).toContain(stationTitle(faculty))
      expect(text, faculty).toContain(stationCast(faculty))
      expect(
        plainEnglish(card(faculty), { names: BENCH_WORDS }),
        faculty,
      ).toEqual([])
    }
  })

  it('count the songs Wild has read: none, one and several', () => {
    for (const songs of [0, 1, 3]) {
      kept.songs = songs
      expect(wildSongs(), String(songs)).toMatch(PSEUDO)
      render(() => <MercBench onNavigate={() => undefined} />)
      expect(card('wild').textContent).toContain(wildSongs())
      expect(card('wild').getAttribute('aria-label')).toContain(wildSongs())
      cleanup()
    }
  })

  it('say where a number comes from, each way it can', () => {
    const said = new Set<string>()
    const read = (faculty: FacultyId): void => {
      const reading = stationReading(faculty)
      if (reading === null) throw new Error(`${faculty} has no number`)
      for (const words of [reading.status, reading.source, reading.direction]) {
        expect(words, faculty).toMatch(PSEUDO)
        expect(words, faculty).not.toMatch(PLAIN)
      }
      said.add(reading.status)
    }
    measureAll()
    for (const faculty of STATION_ORDER) read(faculty)
    kept.ratings = { leap: fresh(1200) }
    read('shape')
    // Sealed, from one drill, from two, from another one, practice, the
    // Field Book's, and settling.
    expect(said.size).toBe(7)
  })
})

describe('the names drawn elsewhere, in the pseudo-language', () => {
  it("name a station's instruments on its sheet, with their readings", () => {
    measureAll()
    for (const faculty of MEASURED) {
      const rows = sheet(faculty)
      const names = stationInstruments(faculty).map(instrumentName)
      expect(rows).toHaveLength(names.length)
      rows.forEach((row, i) => {
        expect(names[i]).toMatch(PSEUDO)
        expect(row.textContent).toContain(names[i])
        expect(
          plainEnglish(row, { names: ROW_WORDS }),
          `${faculty} ${row.dataset.drill}`,
        ).toEqual([])
      })
      cleanup()
    }
  })

  it("name Today's drills", () => {
    render(() => <MercBench onNavigate={() => undefined} />)
    const rows = screen.getAllByTestId('merc-today-row')
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      const name = drillName(row.dataset.drill ?? '')
      expect(name).toMatch(PSEUDO)
      expect(row.textContent).toContain(name)
    }
  })

  it("name a trace, its station and its unit on the Ear Report's plates", () => {
    recordThresholdReading({
      drillId: 'hairline',
      value: 9.4,
      spread: 1,
      tracks: 1,
      source: 'practice',
    })
    recordIdentificationAnswer({
      drillId: 'leap',
      itemId: 'leap:m3',
      itemDifficulty: fresh(1150),
      correct: false,
      guessRate: 1 / 12,
      expected: 'leap:m3',
      answered: 'leap:M3',
    })
    render(() => (
      <MercReport onBack={() => undefined} onNavigate={() => undefined} />
    ))
    const plate = (id: string): string => {
      const found = document.querySelector(`[data-plate="${id}"]`)
      if (found === null) throw new Error(`no ${id} plate`)
      return found.textContent ?? ''
    }
    const drill = findThresholdDrill('hairline')
    const trace = plate('trace-hairline')
    expect(trace).toContain(drill?.name)
    expect(trace).toContain(FACULTY_LABEL.resolution)
    expect(trace).toContain(drill?.unitShort)
    expect(trace).not.toMatch(/Hairline|Resolution|(?<!⟦)¢/u)

    const map = plate('confusion-leap')
    expect(map).toContain(FACULTY_LABEL.shape)
    expect(map).not.toMatch(/m3|M3|Minor 3rd|Major 3rd/u)
  })
})
