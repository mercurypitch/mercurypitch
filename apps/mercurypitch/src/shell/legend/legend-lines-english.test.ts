// ============================================================
// The Legend's lines in English, word for word
// ============================================================
//
// Every line legend-lines.ts builds with values, read with sample values and
// held to its whole English: the time a Legend has left, one for each voice
// a line can sit outside, the board's counts of one and of more, each way a
// singer stands on it, each way a note is missed, and the words of the
// Legend's card over the Sing room's exercises. Written before the English
// moved into messages, and left as it was by the move, so a line that read
// differently after it fails here.

import { describe, expect, it, vi } from 'vitest'
import type { ArchivedWeeklyChallenge, WeeklyBoard, } from '@/features/challenges/weekly-service'
import type { VocalRangePreset } from '@/stores/settings-store'
import type { MissSide } from './legend-lane'

const held = vi.hoisted(() => ({
  endsAt: '',
  best: null as number | null,
}))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  NATIVE_LEAGUES: true,
}))

vi.mock('./legend-store', () => ({
  legendCard: () => ({
    id: 'legend-1',
    title: 'The Evening Bell',
    endsAt: held.endsAt,
  }),
  legendStanding: () => (held.best === null ? null : { best: held.best }),
}))

import { legendCardWords } from './legend-card-wiring'
import { askLine, closesLine, closesShortLine, countsLine, endedLine, litLine, mercLine, missLine, notesLine, rangeLine, standingLine, } from './legend-lines'

const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = Date.parse('2026-10-31T12:00:00Z')

const at = (ms: number): string => new Date(NOW + ms).toISOString()

function board(over: Partial<WeeklyBoard> = {}): WeeklyBoard {
  return {
    top: [],
    attemptedCount: 23,
    rankedCount: 18,
    completedCount: 8,
    targetScore: 70,
    founderScore: 88,
    frozen: false,
    you: null,
    ...over,
  }
}

function standing(
  you: Partial<NonNullable<WeeklyBoard['you']>>,
  rankedCount = 18,
): string | null {
  return standingLine(
    board({
      rankedCount,
      you: {
        best: 82.4,
        rank: 3,
        percentile: 12,
        beatFounder: false,
        completed: true,
        ranked: true,
        ...you,
      },
    }),
  )
}

describe('the close, word for word', () => {
  it('says the time a running Legend has left, one day and one hour included', () => {
    expect(
      [3 * DAY, DAY, 5 * HOUR, HOUR, 20 * 60_000].map((left) =>
        closesLine(at(left), NOW),
      ),
    ).toEqual([
      'Ends in 3 days',
      'Ends in a day',
      'Ends in 5 hours',
      'Ends in an hour',
      'Ends in less than an hour',
    ])
  })

  it('says a Legend past its close still counts takes, and nothing for a close it cannot read', () => {
    expect(closesLine(at(-HOUR), NOW)).toBe(
      'Closing: takes still count for a little longer',
    )
    expect(closesLine('no date', NOW)).toBe('')
  })

  it('says the same in a card’s few words', () => {
    expect(
      [3 * DAY, DAY, HOUR, -HOUR].map((left) => closesShortLine(at(left), NOW)),
    ).toEqual(['Ends in 3 days', 'Ends in a day', 'Ends in an hour', 'Closing'])
  })

  it('says when a past Legend closed, and that it did when the date will not read', () => {
    const ended = (closedAt: string): string =>
      endedLine({
        endsAt: '2026-10-19T00:00:00Z',
        results: { closedAt },
      } as unknown as ArchivedWeeklyChallenge)
    const date = new Date('2026-10-21T12:00:00Z').toLocaleDateString(
      undefined,
      { day: 'numeric', month: 'short' },
    )

    expect(ended('2026-10-21T12:00:00Z')).toBe(`Closed ${date}`)
    expect(ended('no date')).toBe('Closed')
  })
})

describe('the range, word for word', () => {
  it.each<VocalRangePreset>([
    'soprano',
    'mezzo-soprano',
    'alto',
    'tenor',
    'baritone',
    'bass',
  ])('says a line sits above or below the %s range', (preset) => {
    expect([rangeLine('above', preset), rangeLine('below', preset)]).toEqual([
      `This Legend is written above your ${preset} range, a feat for another voice. Sing it anyway if you like: it is scored as written.`,
      `This Legend is written below your ${preset} range, a feat for another voice. Sing it anyway if you like: it is scored as written.`,
    ])
  })
})

describe('the board, word for word', () => {
  it('counts who sang it and who completed it, one and more', () => {
    const counts = (attemptedCount: number, completedCount: number) =>
      countsLine(board({ attemptedCount, completedCount }))

    expect([
      counts(1, 0),
      counts(2, 0),
      counts(1, 1),
      counts(2, 1),
      counts(23, 8),
      counts(0, 0),
    ]).toEqual([
      '1 singer has sung this',
      '2 singers have sung this',
      '1 singer has sung this, 1 completed it',
      '2 singers have sung this, 1 completed it',
      '23 singers have sung this, 8 completed it',
      null,
    ])
  })

  it('says each way the singer can stand on it', () => {
    expect([
      standing({ ranked: false, rank: 0 }),
      standing({ beatFounder: true }),
      standing({}),
      standing({ percentile: 0.4 }),
      // Ranked with nobody counted yet, and with no share of them known.
      standing({}, 0),
      standing({ percentile: 0 }),
    ]).toEqual([
      'Your best 82%. Not on the board: turn on public boards in Account to be ranked.',
      'You beat the Founder: your best is 82%',
      'Your best 82%, in the top 12% of 18',
      'Your best 82%, in the top 1% of 18',
      'Your best 82%',
      'Your best 82%',
    ])
  })
})

describe('the line and the take, word for word', () => {
  it('counts the notes, one and more, on one pitch or from one to another', () => {
    const notes = (...midis: number[]) =>
      notesLine(midis.map((midi) => ({ midi })))

    expect([
      notes(60),
      notes(60, 60),
      notes(60, 67),
      notes(60, 62, 64, 67, 65, 64, 62, 60),
    ]).toEqual([
      '1 note · C4',
      '2 notes · C4',
      '2 notes · C4 to G4',
      '8 notes · C4 to G4',
    ])
  })

  it('says how many were lit, and what the Legend asks for', () => {
    expect([litLine(0, 1), litLine(1, 8), litLine(7, 8)]).toEqual([
      '0 of 1 lit',
      '1 of 8 lit',
      '7 of 8 lit',
    ])
    expect([askLine(70, 70), askLine(69, 70), askLine(null, 70)]).toEqual([
      'The Legend asks for 70%, and you reached it.',
      'The Legend asks for 70%.',
      'The Legend asks for 70%.',
    ])
  })

  it('says each way one note was missed', () => {
    const one = (side: MissSide) => missLine([{ label: 'E4', side }])

    expect([one('flat'), one('sharp'), one('unsung'), one('unsteady')]).toEqual(
      [
        'E4 missed, sung flat',
        'E4 missed, sung sharp',
        'E4 missed, not sung',
        'E4 missed, unsteady',
      ],
    )
  })

  it('names two missed notes with their ways, and counts the rest', () => {
    const missed = (...sides: MissSide[]) =>
      missLine(
        sides.map((side, i) => ({
          label: ['E4', 'F4', 'D4', 'C4', 'G4'][i],
          side,
        })),
      )

    expect([
      missed('flat', 'sharp'),
      missed('sharp', 'flat'),
      missed('unsung', 'unsteady'),
      missed('unsteady', 'unsung'),
      missed('flat', 'sharp', 'flat'),
      missed('unsung', 'unsteady', 'flat', 'flat', 'flat'),
    ]).toEqual([
      'E4 flat, F4 sharp',
      'E4 sharp, F4 flat',
      'E4 not sung, F4 unsteady',
      'E4 unsteady, F4 not sung',
      '3 missed: E4 flat, F4 sharp and 1 more',
      '5 missed: E4 not sung, F4 unsteady and 3 more',
    ])
  })

  it('gives Merc his word on a posted take', () => {
    expect([
      mercLine('beat-founder'),
      mercLine('completed'),
      mercLine('attempted'),
    ]).toEqual([
      "The Founder's mark is yours now.",
      'That one is on the board.',
      'On the board. Every take trains the climb.',
    ])
  })
})

describe('the card over the Sing room’s exercises, word for word', () => {
  it('says the close, the line everyone sings and the singer’s best', () => {
    held.endsAt = at(3 * DAY)
    held.best = 73.6
    expect(legendCardWords(NOW)).toEqual({
      title: 'The Evening Bell',
      when: 'Ends in 3 days',
      line: 'Everyone sings the same notes, as written.',
      best: 'Your best 74%',
    })

    held.endsAt = at(-HOUR)
    held.best = null
    expect(legendCardWords(NOW)).toEqual({
      title: 'The Evening Bell',
      when: 'Closing',
      line: 'Everyone sings the same notes, as written.',
      best: null,
    })
  })
})
