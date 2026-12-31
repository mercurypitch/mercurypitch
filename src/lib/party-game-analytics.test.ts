// The contract the rooms, the DB Worker and the admin share.
// @vitest-environment node

import { describe, expect, it } from 'vitest'
import { isPartyAnalyticsRange, parsePartySessionReport, PARTY_SESSION_LIMITS, utcHour, } from './party-game-analytics'

const NOW = Date.parse('2026-12-31T20:20:00.000Z')

const REPORT = {
  sessionId: '3f2b8c1e-5d4a-4e6f-9a7b-0c1d2e3f4a5b',
  game: 'karaoke',
  openedHour: '2026-12-31T20:00:00.000Z',
  firstInRoom: true,
  started: true,
  completed: false,
  activeSeconds: 420,
  peakPlayers: 5,
  rounds: 0,
  matches: 0,
  questions: 0,
  songs: 2,
  locale: null,
  contentPack: null,
  packSlugs: [],
  quizMode: null,
}

describe('parsePartySessionReport', () => {
  it('passes a report through as it is', () => {
    expect(parsePartySessionReport(REPORT, NOW)).toEqual(REPORT)
  })

  it('drops whatever a report has no field for', () => {
    const report = parsePartySessionReport(
      { ...REPORT, code: 'ABCD2345', names: ['Ivana'], ip: '192.0.2.7' },
      NOW,
    )
    expect(report).toEqual(REPORT)
  })

  it('knows a time only to the hour', () => {
    const exact = { ...REPORT, openedHour: '2026-12-31T20:19:58.123Z' }
    expect(parsePartySessionReport(exact, NOW)?.openedHour).toBe(
      '2026-12-31T20:00:00.000Z',
    )
    expect(utcHour(NOW)).toBe('2026-12-31T20:00:00.000Z')
  })

  it('clamps a count to its limit', () => {
    const long = { ...REPORT, activeSeconds: 10 ** 9, songs: 10 ** 9 }
    expect(parsePartySessionReport(long, NOW)).toMatchObject({
      activeSeconds: PARTY_SESSION_LIMITS.activeSeconds,
      songs: PARTY_SESSION_LIMITS.songs,
    })
  })

  it('takes nothing for finished that never started', () => {
    const odd = { ...REPORT, started: false, completed: true }
    expect(parsePartySessionReport(odd, NOW)?.completed).toBe(false)
  })

  it('names each pack once, and nothing that is no slug', () => {
    const packSlugs = [
      'film-i-tv',
      'x'.repeat(81),
      '',
      7,
      'film-i-tv',
      'zagreb',
    ]
    expect(
      parsePartySessionReport({ ...REPORT, packSlugs }, NOW)?.packSlugs,
    ).toEqual(['film-i-tv', 'zagreb'])
  })

  it('forgets a language, mode or list it does not know', () => {
    const odd = {
      ...REPORT,
      locale: 'de',
      contentPack: 7,
      quizMode: 'hard',
      packSlugs: 'film-i-tv',
    }
    expect(parsePartySessionReport(odd, NOW)).toEqual(REPORT)
  })

  it('refuses a report without one of its counts', () => {
    const { songs: _, ...rest } = REPORT
    expect(parsePartySessionReport(rest, NOW)).toBeNull()
  })
})

describe('isPartyAnalyticsRange', () => {
  it('knows the four ranges and nothing else', () => {
    expect(['24h', '7d', '30d', 'all'].every(isPartyAnalyticsRange)).toBe(true)
    expect([null, '', '1y', 7].some(isPartyAnalyticsRange)).toBe(false)
  })
})
