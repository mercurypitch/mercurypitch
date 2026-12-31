// ============================================================
// Usage format — how the Usage view writes its counts, hours and days
// ============================================================
//
// In English, as the whole console is. An average of no sessions is null, so
// nobody reads it as a zero.

import type { PartyAnalyticsBucket, PartyAnalyticsGame, PartyAnalyticsRange, PartyAnalyticsSums, } from '@/lib/party-game-analytics'
import { PARTY_ANALYTICS_GAMES } from '@/lib/party-game-analytics'

export const GAME_NAMES: Readonly<Record<PartyAnalyticsGame, string>> = {
  debate: 'Bez Filtera',
  quiz: 'Kviz na Eks',
  karaoke: 'Karaoke Party',
}

/** A range as it stands on its button, and in "in the last ...". */
export const RANGE_NAMES: Readonly<Record<PartyAnalyticsRange, string>> = {
  '24h': '24 hours',
  '7d': '7 days',
  '30d': '30 days',
  all: 'All time',
}

const WHOLE = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const TENTHS = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const PERCENT = new Intl.NumberFormat('en-US', { style: 'percent' })

export function countText(count: number): string {
  return WHOLE.format(count)
}

/** Hours, with tenths while there are few of them: "0.4", "12.5", "1,204". */
export function hoursText(seconds: number): string {
  if (seconds <= 0) return '0'
  const hours = seconds / 3600
  if (hours < 0.05) return '< 0.1'
  return hours < 100 ? TENTHS.format(hours) : WHOLE.format(hours)
}

/** How long one session took, on average. */
export function averageLength(sums: PartyAnalyticsSums): string | null {
  if (sums.sessions === 0) return null
  const minutes = sums.activeSeconds / sums.sessions / 60
  return minutes < 1 ? '< 1 min' : `${WHOLE.format(minutes)} min`
}

/** How many played in one session, on average. */
export function averagePlayers(sums: PartyAnalyticsSums): string | null {
  return sums.sessions === 0
    ? null
    : TENTHS.format(sums.players / sums.sessions)
}

export function shareText(part: number, whole: number): string {
  return PERCENT.format(whole === 0 ? 0 : part / whole)
}

export function sessionsIn(bucket: PartyAnalyticsBucket): number {
  return PARTY_ANALYTICS_GAMES.reduce(
    (sum, game) => sum + bucket.sessions[game],
    0,
  )
}

function utc(at: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-US', {
    ...options,
    timeZone: 'UTC',
  }).format(at)
}

/** One bar's name: "Dec 31, 19:00" for an hour, "Thu, Dec 31" for a day,
 * "December 2026" for a month. In UTC, as the buckets are cut. */
export function bucketText(at: string): string {
  if (at.length === 13) {
    const hour = new Date(`${at}:00:00Z`)
    return `${utc(hour, { month: 'short', day: 'numeric' })}, ${at.slice(11)}:00`
  }
  return at.length === 7
    ? utc(new Date(at), { month: 'long', year: 'numeric' })
    : utc(new Date(at), { weekday: 'short', month: 'short', day: 'numeric' })
}

/** What one bar of this range stands for. */
export function bucketUnit(range: PartyAnalyticsRange): string {
  if (range === '24h') return 'Hour'
  return range === 'all' ? 'Month' : 'Day'
}
