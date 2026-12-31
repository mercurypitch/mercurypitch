// ============================================================
// Tell analytics — hands a room's report over and never holds the room up
// ============================================================
//
// The DB Worker keeps the counts (workers/db-worker/src/party-analytics-access.ts).
// A room doesn't wait for it, and no failure there or in the counting itself
// reaches the players. Each report holds the whole session so far, so the next
// one makes up for a lost one. Only a session's very last has none after it.

import type { PartySessionReport } from '../../../src/lib/party-game-analytics'
import type { WithTally } from './play-tally'

/** The DB Worker's PartyAnalytics entrypoint, over a service binding. */
export interface AnalyticsDesk {
  record(report: PartySessionReport): Promise<unknown>
}

interface Waiter {
  waitUntil(promise: Promise<unknown>): void
}

/** Longer than this and the room stops listening for an answer. */
export const TELL_TIMEOUT_MS = 3000

async function tell(
  desk: AnalyticsDesk,
  report: PartySessionReport,
): Promise<void> {
  let stopClock = (): void => {}
  const tooLong = new Promise<never>((_, reject) => {
    const timer = setTimeout(
      () => reject(new Error('no answer')),
      TELL_TIMEOUT_MS,
    )
    stopClock = () => clearTimeout(timer)
  })
  try {
    await Promise.race([desk.record(report), tooLong])
  } catch (error) {
    console.warn(`play not counted: ${String(error)}`)
  } finally {
    stopClock()
  }
}

/** Looks at a room for its counts and sends what is new. True when counting
 * has just begun, or play has begun or stopped: a room that forgets that would
 * count twice or wrong, so it has to be saved. Without a desk, as on a home
 * network, nothing is counted. */
export function countPlay(
  waiter: Waiter,
  desk: AnalyticsDesk | undefined,
  room: WithTally,
  look: () => PartySessionReport | null,
): boolean {
  if (desk === undefined) return false
  const isPlaying = (): boolean => (room.tally?.playingSince ?? null) !== null
  const wasPlaying = isPlaying()
  const wasCounting = room.tally !== undefined
  try {
    const report = look()
    if (report !== null) waiter.waitUntil(tell(desk, report))
  } catch (error) {
    console.warn(`play not counted: ${String(error)}`)
  }
  const isCounting = room.tally !== undefined
  return isCounting !== wasCounting || isPlaying() !== wasPlaying
}
