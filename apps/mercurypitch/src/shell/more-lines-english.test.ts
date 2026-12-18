// ============================================================
// The More sheet's lines in English, word for word
// ============================================================
//
// Every line more-lines.ts builds with values, read with sample values and
// held to its whole English: the counts said in words, a place in a league
// with its ordinal ending, a best on a Legend, the Community counts and the
// comma that joins them. Written before the English moved into messages,
// and left as it was by the move, so a line that read differently after it
// fails here.

import { describe, expect, it } from 'vitest'
import type { LeagueMe } from '@/db/services/league-service'
import { accountLine, communityLine, guitarLine, karaokeLine, leaguesLine, legendLine, pianoLine, settingsLine, } from './more-lines'

describe('the Karaoke line, word for word', () => {
  it('counts the songs on their way, the new ones and the ready ones', () => {
    const line = (separating: number, unsung: number, ready: number) =>
      karaokeLine({ separating, unsung, ready })

    expect([
      line(1, 0, 0),
      line(2, 0, 0),
      line(12, 3, 40),
      line(0, 1, 0),
      line(0, 2, 9),
      line(0, 21, 30),
      line(0, 0, 1),
      line(0, 0, 3),
      line(0, 0, 101),
      line(0, 0, 0),
    ]).toEqual([
      '1 song on its way',
      '2 songs on their way',
      '12 songs on their way',
      '1 new song to sing',
      '2 new songs to sing',
      '21 new songs to sing',
      '1 song ready',
      '3 songs ready',
      '101 songs ready',
      'Sing along with the words',
    ])
  })
})

describe('the Piano line, word for word', () => {
  it('names the paused song as the singer named it, and the room otherwise', () => {
    expect([
      pianoLine(true, 'Clair de Lune'),
      pianoLine(true, '  Gymnopédie No. 1  '),
      pianoLine(true, '   '),
      pianoLine(false, 'Clair de Lune'),
    ]).toEqual([
      'Paused: Clair de Lune',
      'Paused: Gymnopédie No. 1',
      'Play along with falling notes',
      'Play along with falling notes',
    ])
  })
})

describe('the Guitar line, word for word', () => {
  it("counts the singer's songs, one and more", () => {
    expect([0, 1, 2, 21].map(guitarLine)).toEqual([
      'Tuner, chords and songs',
      '1 song of yours',
      '2 songs of yours',
      '21 songs of yours',
    ])
  })
})

describe('the Account line, word for word', () => {
  it('asks a phone with no account to sign in, and names the one signed in', () => {
    expect([
      accountLine({ signedIn: false, name: 'Maya', provider: '' }),
      accountLine({ signedIn: true, name: '  Maya Lindqvist ', provider: '' }),
      accountLine({
        signedIn: true,
        name: '',
        provider: 'Signed in with Apple',
      }),
    ]).toEqual([
      'Sign in to keep your runs',
      'Signed in as Maya Lindqvist',
      'Signed in with Apple',
    ])
  })
})

describe('the Leagues line, word for word', () => {
  const me = (
    rung: string,
    rank: number | null,
    cohortSize = 130,
  ): LeagueMe => ({
    eligible: true,
    weekStart: '2026-10-26T00:00:00.000Z',
    league: {
      id: 'l2',
      rank: 2,
      name: rung,
      trophyAsset: '/leagues/l2.webp',
      badgeAsset: null,
      isMystery: false,
      promoteCount: 10,
      relegateCount: 10,
    },
    points: rank === null ? 0 : 120,
    rank,
    cohortSize,
    standings: [],
  })

  it('says a place with the ending English gives it, the teens included', () => {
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
      [30, '30th'],
      [101, '101st'],
      [102, '102nd'],
      [103, '103rd'],
      [111, '111th'],
      [112, '112th'],
      [113, '113th'],
      [121, '121st'],
    ]
    for (const [rank, place] of places) {
      expect(
        leaguesLine({ signedIn: true, me: me('Skyvox', rank), thisWeek: true }),
      ).toBe(`Skyvox, ${place} of 130`)
    }
  })

  it('names each rung as it is, the size of the group too', () => {
    expect([
      leaguesLine({ signedIn: true, me: me('Mercling', 1, 8), thisWeek: true }),
      leaguesLine({
        signedIn: true,
        me: me('Mercapex', 30, 30),
        thisWeek: true,
      }),
      leaguesLine({
        signedIn: true,
        me: me('Starcrest', null),
        thisWeek: true,
      }),
      leaguesLine({ signedIn: false, me: me('Starcrest', 3), thisWeek: true }),
      leaguesLine({ signedIn: true, me: null, thisWeek: true }),
      leaguesLine({ signedIn: true, me: me('Highnova', 2), thisWeek: false }),
    ]).toEqual([
      'Mercling, 1st of 8',
      'Mercapex, 30th of 30',
      'Starcrest, no points yet this week',
      'Sign in to climb',
      'A rung higher every week',
      'A rung higher every week',
    ])
  })
})

describe('the Legend line, word for word', () => {
  it("says the singer's best with its percent sign, and the room before any read", () => {
    const line = (best: number | null) =>
      legendLine({
        challenge: { endsAt: '2026-12-31T00:00:00.000Z' },
        best,
        nowMs: Date.parse('2026-12-01T00:00:00.000Z'),
      })

    expect([line(82), line(100), line(0), line(7)]).toEqual([
      'Sung, best 82%',
      'Sung, best 100%',
      'Sung, best 0%',
      'Sung, best 7%',
    ])
    expect(legendLine({ challenge: undefined, best: null, nowMs: 0 })).toBe(
      'The line everyone sings',
    )
    expect(legendLine({ challenge: null, best: 82, nowMs: 0 })).toBe(
      'No Legend is open right now',
    )
  })
})

describe('the Community line, word for word', () => {
  it('counts the melodies and the results, one and more, joined by a comma', () => {
    const line = (melodies: number, results: number) =>
      communityLine({ melodies, results })

    expect([
      line(1, 0),
      line(4, 0),
      line(0, 1),
      line(0, 2),
      line(1, 1),
      line(2, 1),
      line(1, 5),
      line(3, 12),
      line(0, 0),
    ]).toEqual([
      '1 melody',
      '4 melodies',
      '1 result',
      '2 results',
      '1 melody, 1 result',
      '2 melodies, 1 result',
      '1 melody, 5 results',
      '3 melodies, 12 results',
      'Nothing shared yet',
    ])
    expect(communityLine(null)).toBe('What other singers shared')
  })
})

describe('the Settings line, word for word', () => {
  it('says a refused microphone, and otherwise what Settings holds', () => {
    expect([settingsLine(true), settingsLine(false)]).toEqual([
      'The microphone is off',
      'Microphone, storage, appearance',
    ])
  })
})
