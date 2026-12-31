// ============================================================
// Kviz na Eks waiting rules — who a question still waits for
// ============================================================
//
// A phone that just dropped still counts (src/presence.ts), so a question never
// closes on somebody whose screen locked for a moment. The countdown and the
// host's button end the wait, and a long countdown is cut short once dropped
// phones are all that is missing.

import { awayGraceEndsAt, whoIsHere } from '../../src/presence'
import type { QuizRoomHost, QuizRoomPlayer } from './quiz-core'
import { activeSpavalicaAlarmEndsAt, hasSleepingPlayers, latestBluffEndsAt, TACTICAL_CONSTANTS, wakeSpavalicaSleepers, } from './quiz-tactical'
import type { QuizRoundState } from './types'

function hasLocked(round: QuizRoundState, player: QuizRoomPlayer): boolean {
  return (round.submissions[player.id]?.submittedAt ?? 0) > 0
}

/** Everyone the question waits for who isn't sleeping through it (Spavalica). */
function awakeRoster(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): QuizRoomPlayer[] {
  return whoIsHere(room.players, onlineIds, now).filter(
    (p) => round.submissions[p.id]?.sleeping !== true,
  )
}

export function allLocked(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): boolean {
  const roster = whoIsHere(room.players, onlineIds, now)
  return roster.length > 0 && roster.every((p) => hasLocked(round, p))
}

export function allStakeCommitted(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): boolean {
  const roster = whoIsHere(room.players, onlineIds, now)
  return (
    roster.length > 0 &&
    roster.every((p) => round.submissions[p.id]?.stakeCommitted === true)
  )
}

/** How many the "answered" count is out of: whoever is waited for, and whoever
 * answered before leaving. */
export function roundRosterSize(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): number {
  const here = whoIsHere(room.players, onlineIds, now)
  return room.players.filter(
    (p) => here.indexOf(p) !== -1 || hasLocked(round, p),
  ).length
}

export function prepareSpavalicaSleepers(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): void {
  if (!room.quizConfig.tacticalMode) return
  let sleeperCount = 0
  for (const p of room.players) {
    const sub = round.submissions[p.id]
    if (p.flavorId === 'kremasti-spavalica' && sub?.commit === 'moc') {
      sub.sleeping = true
      sleeperCount += 1
    }
  }
  if (sleeperCount === 0) return
  if (awakeRoster(room, round, onlineIds, now).length === 0) {
    wakeSpavalicaSleepers(room, round, now, true)
  }
}

export function maybeWakeSpavalicaOnLocks(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): boolean {
  if (!hasSleepingPlayers(room, round)) return false
  const awake = awakeRoster(room, round, onlineIds, now)
  if (!awake.every((p) => hasLocked(round, p))) return false
  return wakeSpavalicaSleepers(room, round, now, awake.length === 0)
}

/** Three quarters are done: whoever is left gets half a minute. */
function clampForStragglers(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): void {
  if (round.antiStallClamped === true || round.phaseEndsAt === null) return
  if (round.phaseEndsAt - now <= TACTICAL_CONSTANTS.antiStallClampMs) return
  const roster = awakeRoster(room, round, onlineIds, now)
  if (roster.length < 2) return
  const locked = roster.filter((p) => hasLocked(round, p)).length
  if (locked / roster.length < TACTICAL_CONSTANTS.antiStallThreshold) return
  round.phaseEndsAt = Math.max(
    now + TACTICAL_CONSTANTS.antiStallClampMs,
    latestBluffEndsAt(round) ?? 0,
  )
  round.antiStallClamped = true
}

/** Everyone connected is done and only dropped phones are missing: the
 * countdown runs no longer than those are waited for. */
function capForDroppedPhones(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): void {
  if (round.phaseEndsAt === null) return
  const missing = awakeRoster(room, round, onlineIds, now).filter(
    (p) => !hasLocked(round, p),
  )
  if (missing.length === 0 || missing.some((p) => onlineIds.has(p.id))) return
  const capAt = Math.max(
    now + TACTICAL_CONSTANTS.antiStallClampMs,
    latestBluffEndsAt(round) ?? 0,
    activeSpavalicaAlarmEndsAt(room, round, now) ?? 0,
    ...missing.map((p) => awayGraceEndsAt(p, now)),
  )
  round.phaseEndsAt = Math.min(round.phaseEndsAt, capAt)
}

/** Cuts a long answer countdown to what the players still missing need. */
export function shortenAnswerClock(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): void {
  clampForStragglers(room, round, onlineIds, now)
  capForDroppedPhones(room, round, onlineIds, now)
}
