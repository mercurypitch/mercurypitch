// ============================================================
// The Leagues screen's lines in English, word for word
// ============================================================
//
// Every line league-lines.ts builds with values, read with sample values and
// held to its whole English: a place with the ending English gives it, the
// points of one and of more, and each sentence about a rung with the rung's
// name and without it, before the ladder is read. Written before the English
// moved into messages, and left as it was by the move, so a line that read
// differently after it fails here.

import { describe, expect, it } from 'vitest'
import type { LeagueMe, LeagueRung } from '@/db/services/league-service'
import { MYSTERY_RUNG_NAME } from '@/lib/league-board'
import { boardLine, nextCutLine, placeLine, pointsWord, rulesLines, rungLine, rungName, zoneLine, } from './league-lines'

function rung(rank: number, over: Partial<LeagueRung> = {}): LeagueRung {
  return {
    id: `l${rank}`,
    rank,
    name: ['', 'Mercling', 'Sparkwing', 'Skyvox'][rank] ?? `Rung ${rank}`,
    trophyAsset: `/leagues/l${rank}.webp`,
    badgeAsset: null,
    isMystery: false,
    promoteCount: 10,
    relegateCount: 10,
    ...over,
  }
}

const NEAR = { up: rung(3), down: rung(1) }
const UNREAD = { up: undefined, down: undefined }

const me = (over: Partial<LeagueMe>): LeagueMe => ({
  eligible: true,
  rank: 4,
  cohortSize: 130,
  points: 120,
  ...over,
})

describe('the place, word for word', () => {
  it('has the ending English gives each place, the teens included', () => {
    const places: readonly [number, string][] = [
      [1, '1st'],
      [2, '2nd'],
      [3, '3rd'],
      [4, '4th'],
      [10, '10th'],
      [11, '11th'],
      [12, '12th'],
      [13, '13th'],
      [14, '14th'],
      [21, '21st'],
      [22, '22nd'],
      [23, '23rd'],
      [24, '24th'],
      [101, '101st'],
      [102, '102nd'],
      [103, '103rd'],
      [111, '111th'],
      [112, '112th'],
      [113, '113th'],
      [121, '121st'],
    ]
    for (const [rank, place] of places) {
      expect(placeLine(me({ rank }))).toBe(
        `${place} of 130 this week, 120 points`,
      )
    }
  })

  it('counts the points, one and more, and says a week with none', () => {
    expect([0, 1, 2, 21, 1200].map(pointsWord)).toEqual([
      '0 points',
      '1 point',
      '2 points',
      '21 points',
      '1200 points',
    ])
    expect([
      placeLine(me({ rank: 1, cohortSize: 1, points: 1 })),
      placeLine(me({ rank: 23, cohortSize: 23, points: undefined })),
      placeLine(me({ rank: null })),
      placeLine(me({ rank: undefined })),
      placeLine(me({ cohortSize: undefined })),
    ]).toEqual([
      '1st of 1 this week, 1 point',
      '23rd of 23 this week, 0 points',
      'No points yet this week',
      'No points yet this week',
      'No points yet this week',
    ])
  })
})

describe('where the singer is headed, word for word', () => {
  it('names the rung either side, and says it without a name before the ladder is read', () => {
    expect([
      zoneLine('promote', NEAR),
      zoneLine('promote', UNREAD),
      zoneLine('demote', NEAR),
      zoneLine('demote', UNREAD),
      zoneLine('hold', NEAR),
      zoneLine(null, NEAR),
    ]).toEqual([
      'On course to move up to Skyvox',
      'On course to move up a rung',
      'On course to drop to Mercling',
      'On course to drop a rung',
      'Holding your rung',
      null,
    ])
  })

  it('says when the next cut is, one day and one hour included', () => {
    const hour = 3_600_000
    expect([48, 24, 5, 1, 0.3].map((left) => nextCutLine(left * hour))).toEqual(
      [
        'The next cut is in 2 days',
        'The next cut is in a day',
        'The next cut is in 5 hours',
        'The next cut is in an hour',
        'The next cut is in less than an hour',
      ],
    )
  })
})

describe('the rules of a rung, word for word', () => {
  it('says who moves up and who drops, with the names and without', () => {
    expect([
      rulesLines(rung(2), NEAR),
      rulesLines(rung(2), UNREAD),
      rulesLines(rung(2, { promoteCount: 1, relegateCount: 1 }), NEAR),
      rulesLines(rung(2, { promoteCount: 0, relegateCount: 0 }), NEAR),
    ]).toEqual([
      [
        'The top 10 with points move up to Skyvox.',
        'The bottom 10 drop to Mercling.',
      ],
      ['The top 10 with points move up a rung.', 'The bottom 10 drop a rung.'],
      [
        'The top 1 with points move up to Skyvox.',
        'The bottom 1 drop to Mercling.',
      ],
      [
        'The highest rung you can reach: hold it.',
        'Nobody drops from this rung.',
      ],
    ])
  })

  it('says what each line across the standings means', () => {
    expect([
      boardLine('promote', 'Skyvox'),
      boardLine('promote', undefined),
      boardLine('demote', 'Mercling'),
      boardLine('demote', undefined),
    ]).toEqual([
      'Above this line, up to Skyvox',
      'Above this line, up a rung',
      'Below this line, down to Mercling',
      'Below this line, down a rung',
    ])
  })
})

describe('the ladder, word for word', () => {
  it("writes a rung's own name, the mystery rung's, and the line under each", () => {
    const mystery = rung(7, { name: '???', isMystery: true })

    expect([rungName(rung(3)), rungName(mystery), MYSTERY_RUNG_NAME]).toEqual([
      'Skyvox',
      'Mystery league',
      'Mystery league',
    ])
    expect([
      rungLine(mystery, 2, true),
      rungLine(rung(2), 2, true),
      rungLine(rung(3), 2, false),
      rungLine(rung(1), 2, true),
    ]).toEqual([
      'Nobody moves up to this rung',
      'Your league',
      'Reach Skyvox to unveil its trophy',
      null,
    ])
  })
})
