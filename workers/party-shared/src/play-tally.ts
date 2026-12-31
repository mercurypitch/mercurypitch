// ============================================================
// Play tally — how long one room has played, and how much
// ============================================================
//
// A room keeps one tally inside its own state and saves the two together, so
// a Durable Object that slept or restarted goes on counting where it was. The
// report in it holds totals, never steps: one that is sent twice or late does no
// harm, and one that got lost is made up for by the next, if there is one.
//
// Time counts from one look at the room to the next, and only while play is
// on and somebody is there. Each game says what that means for it
// (room-tally.ts in games-worker, party-tally.ts in party-worker).

import type { PartyAnalyticsGame, PartySessionReport, } from '../../../src/lib/party-game-analytics'
import { PARTY_ANALYTICS_COUNTERS, PARTY_SESSION_LIMITS, utcHour, } from '../../../src/lib/party-game-analytics'

/** The longest silence that is still play. A song, a question or a debate
 * round brings news sooner. After it, a room has more likely been left open. */
export const MAX_SILENCE_MS = 10 * 60 * 1000
/** Sessions one room can open. A page that starts game after game by itself
 * adds to the last one instead of filling the table. */
export const MAX_SESSIONS_PER_ROOM = 50
/** Play that stopped with nothing else to tell is reported from here on. */
export const WORTH_TELLING_SECONDS = 30

/** `start` is a game that has just begun, `close` a room about to be deleted. */
export type TallyMoment = 'look' | 'start' | 'close'

export interface PlayTally {
  report: PartySessionReport
  activeMs: number
  /** When the room was last looked at, if play was on then. */
  playingSince: number | null
  /** How far the game's own rounds or questions have been counted. */
  counted: number
  /** Which session of its room this is, from 1. */
  nth: number
  /** Seconds of play the last report told of. */
  toldSeconds: number
}

/** What a room keeps beside its state. Absent where nobody collects it. */
export interface WithTally {
  tally?: PlayTally
}

export function openTally(
  game: PartyAnalyticsGame,
  openedAt: number,
  nth = 1,
): PlayTally {
  return {
    report: {
      // eslint-disable-next-line no-restricted-globals -- the Workers runtime's Web Crypto global
      sessionId: crypto.randomUUID(),
      game,
      openedHour: utcHour(openedAt),
      firstInRoom: nth === 1,
      started: false,
      completed: false,
      activeSeconds: 0,
      peakPlayers: 0,
      rounds: 0,
      matches: 0,
      questions: 0,
      songs: 0,
      locale: null,
      contentPack: null,
      packSlugs: [],
      quizMode: null,
    },
    activeMs: 0,
    playingSince: null,
    counted: 0,
    nth,
    toldSeconds: 0,
  }
}

/** Counts the time since the last look, if play was on, and notes whether it
 * is on now. */
export function passTime(
  tally: PlayTally,
  now: number,
  play: { on: boolean; players: number },
): void {
  const { report } = tally
  if (tally.playingSince !== null) {
    const gap = Math.max(now - tally.playingSince, 0)
    tally.activeMs = Math.min(
      tally.activeMs + Math.min(gap, MAX_SILENCE_MS),
      PARTY_SESSION_LIMITS.activeSeconds * 1000,
    )
    report.activeSeconds = Math.floor(tally.activeMs / 1000)
  }
  tally.playingSince = play.on ? now : null
  if (play.on) {
    report.peakPlayers = Math.max(report.peakPlayers, play.players)
  }
}

/** The report to send if there is something new in it since `before`, which
 * is null for a session that has just been opened. */
export function newsOf(
  tally: PlayTally,
  before: PartySessionReport | null,
): PartySessionReport | null {
  const { report } = tally
  const isNews =
    before === null ||
    report.started !== before.started ||
    report.completed !== before.completed ||
    PARTY_ANALYTICS_COUNTERS.some((key) => report[key] !== before[key]) ||
    (tally.playingSince === null &&
      report.activeSeconds - tally.toldSeconds >= WORTH_TELLING_SECONDS)
  if (!isNews) return null
  tally.toldSeconds = report.activeSeconds
  return { ...report }
}
