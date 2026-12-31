import { describe, expect, it } from 'vitest'
import { someUsage } from './games-usage.fixture'
import { averageLength, averagePlayers, bucketText, hoursText, shareText, } from './usage-format'

const sums = (sessions: number, activeSeconds: number, players = 0) => ({
  ...someUsage('7d').totals,
  sessions,
  activeSeconds,
  players,
})

describe('usage-format', () => {
  it('writes hours with tenths while there are few of them', () => {
    expect(hoursText(0)).toBe('0')
    expect(hoursText(40)).toBe('< 0.1')
    expect(hoursText(1440)).toBe('0.4')
    expect(hoursText(12 * 3600)).toBe('12.0')
    expect(hoursText(1204.4 * 3600)).toBe('1,204')
  })

  it('averages over the sessions, and says nothing about none', () => {
    expect(averageLength(sums(4, 4 * 95 * 60))).toBe('95 min')
    expect(averageLength(sums(4, 100))).toBe('< 1 min')
    expect(averageLength(sums(0, 0))).toBeNull()
    expect(averagePlayers(sums(4, 0, 21))).toBe('5.3')
    expect(averagePlayers(sums(0, 0))).toBeNull()
  })

  it('gives a part of the whole in percent', () => {
    expect(shareText(2, 3)).toBe('67%')
    expect(shareText(0, 0)).toBe('0%')
  })

  it('names an hour, a day and a month as UTC has them', () => {
    expect(bucketText('2026-12-31T19')).toBe('Dec 31, 19:00')
    expect(bucketText('2026-12-31T00')).toBe('Dec 31, 00:00')
    expect(bucketText('2026-12-31')).toBe('Thu, Dec 31')
    expect(bucketText('2026-12')).toBe('December 2026')
  })
})
