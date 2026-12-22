// The plates in English, word for word: a staircase's reading of every kind,
// a rated run's rating and what is still settling it, a pair practice's
// tally, a calibration's seal, and the buttons under each.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RatingPlate, RoomPlate } from '@/features/ear-lab/stage-room'
import type * as EarLabStore from '@/stores/ear-lab-store'
import { wordsIn } from '@/tests/helpers/words-in'
import { PlateNext, PlateOnDesk } from './MercPlate'
import { practicePlate, ratingPlate, readingPlate, RUN, sealPlate, slipOnItems, } from './plates.fixture'
import type { RoomOrigin } from './room-policy'
import { doneLabel, plateAction } from './room-policy'

// Each plate whole at once, so that what it says does not wait for a clock.
vi.mock('@/components/room-kit/reduced-motion', () => ({
  prefersReducedMotion: () => true,
}))

const seals = vi.hoisted(() => ({
  history: [] as { index: number; at: number }[],
}))
vi.mock('@/stores/ear-lab-store', async (importOriginal) => ({
  ...(await importOriginal<typeof EarLabStore>()),
  calibrationHistory: () => seals.history,
}))

const NOW = Date.UTC(2026, 10, 3, 12)

beforeEach(() => {
  seals.history = []
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** The words of a plate on the room's stage. */
function words(
  plate: RoomPlate,
  { short = false, drillId = 'leap' } = {},
): string[] {
  const { container } = render(() => (
    <PlateOnDesk
      plate={plate}
      own={null}
      drillId={drillId}
      short={short}
      faculty="Resolution"
      onPractise={() => undefined}
    />
  ))
  const said = wordsIn(container)
  cleanup()
  return said
}

describe("a staircase's plate", () => {
  it('says its reading, how it was found and where it slipped', () => {
    expect(words(readingPlate())).toEqual([
      '[Reading]',
      'Reading',
      'Practice',
      '9.4',
      '¢',
      '9.4 ¢',
      'cents · lower is finer',
      '[The staircase: 6 answers, 2 turns, 1 miss]',
      '10¢',
      '20¢',
      '50¢',
      'Finer than last time (11.2 ¢)',
      '6 questions · 2 turns · 1 replay',
      'Where it slipped',
      '1 miss, at 35.0 ¢',
    ])
  })

  it('says its unit and which way is better where more is better', () => {
    const said = words(
      readingPlate({
        value: 5,
        format: (value) => String(value),
        unit: 'notes',
        unitShort: ' notes',
        lowerIsBetter: false,
        previous: null,
        trace: [],
      }),
    )
    expect(said).toEqual([
      '[Reading]',
      'Reading',
      'Practice',
      '5',
      'notes',
      '5 notes',
      'notes · higher is better',
      'Your first reading here',
      '6 questions · 2 turns · 1 replay',
    ])
  })

  it('says what kind of run it was', () => {
    const badge = (plate: RoomPlate, short = false): string =>
      words(plate, { short })[2]
    expect(badge(readingPlate())).toBe('Practice')
    expect(badge(readingPlate({ provisional: true }))).toBe(
      'Practice · provisional',
    )
    expect(badge(readingPlate({ provisional: true }), true)).toBe(
      'Provisional · short run',
    )
    expect(badge(readingPlate({ calibration: true }))).toBe(
      'Sealed calibration',
    )
  })

  it('says that it stopped before a reading, and why nothing is marked', () => {
    expect(
      words(
        readingPlate({
          value: null,
          trace: RUN.slice(0, 1),
          note: 'Nothing to read yet, and nothing marked.',
        }),
      ),
    ).toEqual([
      '[Reading]',
      'Stopped',
      'Practice',
      '--',
      '6 questions · 2 turns · 1 replay',
      'Nothing to read yet, and nothing marked.',
    ])
  })
})

describe("a rated run's plate", () => {
  it('says its rating, its rounds and each slip, with one to practice', () => {
    expect(
      words(
        ratingPlate({
          lines: ['Round trip 120 ms'],
          slips: [
            slipOnItems(),
            slipOnItems({
              expected: 'Octave',
              answered: 'Major 7th',
              count: 1,
            }),
            slipOnItems({ expected: 'Tritone', count: 3, practise: undefined }),
          ],
        }),
      ),
    ).toEqual([
      '[Reading]',
      'Reading',
      'Rated run',
      '1203',
      '+19',
      '1203',
      'Leap rating · higher is surer',
      'How surely you name the distance between two notes.',
      '[Round by round]',
      '[Round 1: right]',
      '[Round 2: missed]',
      '[Round 3: right]',
      '[Round 4: skipped]',
      'Up 19 from 1184',
      '4 rounds · 2 named · no replays',
      'Round trip 120 ms',
      'Where it slipped',
      'Minor 6thheard asPerfect 5thtwicePractise Minor 6th against Perfect 5th',
      'Octaveheard asMajor 7thonce',
      'Tritoneheard asPerfect 5ththree times',
    ])
  })

  it("says it was one of today's short runs", () => {
    expect(words(ratingPlate(), { short: true }).slice(1, 3)).toEqual([
      'Reading',
      "Today's short run",
    ])
  })

  it('says what is still settling it, by what the drill counts', () => {
    const settling = (
      left: number,
      settlingNoun?: RatingPlate['settlingNoun'],
    ): string =>
      words(ratingPlate({ settling: left, settlingNoun })).at(-1) ?? ''
    expect(settling(7)).toBe('Provisional: settling for 7 more answers')
    expect(settling(1)).toBe('Provisional: settling for 1 more answers')
    expect(settling(7, 'calls')).toBe('Provisional: settling for 7 more calls')
    expect(settling(1, 'calls')).toBe('Provisional: settling for 1 more calls')
    expect(settling(7, 'charts')).toBe(
      'Provisional: settling for 7 more charts',
    )
    expect(settling(1, 'charts')).toBe(
      'Provisional: settling for 1 more charts',
    )
  })

  it('says that it stopped before its first answer', () => {
    expect(
      words(ratingPlate({ rounds: 0, right: 0, outcomes: [], before: 1203 })),
    ).toEqual([
      '[Reading]',
      'Reading',
      'Rated run',
      '1203',
      '1203',
      'Leap rating · higher is surer',
      'How surely you name the distance between two notes.',
      'Stopped before the first answer. Nothing marked.',
    ])
  })
})

describe("a pair practice's plate", () => {
  it('says how many were right, of which two, and what it left alone', () => {
    expect(words(practicePlate({ slips: [slipOnItems()] }))).toEqual([
      '[Practice]',
      'Practice',
      'Nothing rated',
      '2',
      'of 4',
      'Minor 6th against Perfect 5th',
      '[Round by round]',
      '[Round 1: right]',
      '[Round 2: missed]',
      '[Round 3: right]',
      '[Round 4: skipped]',
      'Nothing rated: Leap rating stays 1203',
      '4 rounds · 2 named · no replays',
      'Where it slipped',
      'Minor 6thheard asPerfect 5thtwicePractise Minor 6th against Perfect 5th',
    ])
  })

  it('says that it stopped before its first answer', () => {
    expect(words(practicePlate({ rounds: 0, right: 0, outcomes: [] }))).toEqual(
      [
        '[Practice]',
        'Practice',
        'Nothing rated',
        '--',
        'Minor 6th against Perfect 5th',
        'Stopped before the first answer. Nothing marked.',
      ],
    )
  })
})

describe("a calibration's plate", () => {
  it('says the Index, how it moved, its tracks and what stays', () => {
    seals.history = [
      { index: 251, at: NOW },
      { index: 243, at: Date.UTC(2026, 9, 21, 12) },
    ]
    expect(words(sealPlate())).toEqual([
      '[The sealed reading]',
      'Mercury Index',
      'Sealed',
      '251',
      '251',
      'Up 8 from 243, sealed Oct 21',
      'Your ear, in a number that cannot flatter you.',
      '[The three tracks: A 9.4, B 10.2, C 9.9]',
      '20¢',
      '50¢',
      'A 9.4',
      'B 10.2',
      'C 9.9',
      'Resolution, sealed: 9.9 ¢',
      'Tracks A 9.4 ¢ · B 10.2 ¢ · C 9.9 ¢ · 58 questions',
      '[The glass: sealed index 251 on Nov 3, the old mark at 243 left faint, on a scale from 200 to 300]',
      '200',
      '250',
      '300',
      'Practice moves the faint line. This mark stays until you calibrate again.',
    ])
  })

  it('says the first one, with no track to name', () => {
    seals.history = [{ index: 251, at: NOW }]
    expect(words(sealPlate({ value: null, tracks: [], trace: [] }))).toEqual([
      '[The sealed reading]',
      'Mercury Index',
      'Sealed',
      '251',
      '251',
      'The first mark on the glass',
      'Your ear, in a number that cannot flatter you.',
      '58 questions',
      '[The glass: sealed index 251 on Nov 3, on a scale from 200 to 300]',
      '200',
      '250',
      '300',
      'Practice moves the faint line. This mark stays until you calibrate again.',
    ])
  })
})

describe('what comes next, under a plate', () => {
  function buttons(sealed: boolean): (string | null)[][] {
    render(() => (
      <PlateNext
        sealed={sealed}
        label={
          plateAction({
            origin: { kind: 'bench' },
            drillId: 'leap',
            plan: [],
            done: new Set(),
          }).label
        }
        again
        calibrate
        onFollow={() => undefined}
        onCalibrate={() => undefined}
        onAgain={() => undefined}
        onDone={() => undefined}
        onRulers={() => undefined}
      />
    ))
    return screen
      .getAllByRole('button')
      .map((button) => [button.textContent, button.getAttribute('aria-label')])
  }

  it('is the main one, then a seal, another run, and Done', () => {
    expect(buttons(false)).toEqual([
      ['Run again', null],
      ['Calibrate', 'Calibrate: a sealed run, about 50 questions'],
      ['Run again', null],
      ['Done', null],
    ])
  })

  it('is Done after a seal, then what the Index counts', () => {
    expect(buttons(true)).toEqual([
      ['Done', null],
      ['What the Index counts', null],
    ])
  })

  it('leads on through today, and back to where the run was opened', () => {
    const today: RoomOrigin = { kind: 'today' }
    const plan = [
      { drillId: 'hairline', name: 'Hairline' },
      { drillId: 'home', name: 'Home' },
    ]
    const after = (done: string[]): string =>
      plateAction({
        origin: today,
        drillId: 'hairline',
        plan,
        done: new Set(done),
      }).label
    expect(after(['hairline'])).toBe('Next for today: Home')
    expect(after(['hairline', 'home'])).toBe('See the day')
    expect(
      [
        today,
        { kind: 'station', faculty: 'shape' } as const,
        { kind: 'bench' } as const,
      ].map(doneLabel),
    ).toEqual([
      'Done, back to Today',
      'Done, back to the station',
      'Done, back to the bench',
    ])
  })
})
