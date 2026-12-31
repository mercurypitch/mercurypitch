// ============================================================
// Room tally — what a debate or quiz room counts of its own play
// ============================================================
//
// One session is one game from its start to the next start. "Continue" on the
// scoreboard stays in the same session; "Play again" opens a new one. Play is
// on while a game runs and at least one phone is connected, so a room that
// everyone has left counts no time, even while its question timer runs on.

import type { PartySessionReport } from '../../../src/lib/party-game-analytics'
import type { PlayTally, TallyMoment } from '../../party-shared/src/play-tally'
import { MAX_SESSIONS_PER_ROOM, newsOf, openTally, passTime, } from '../../party-shared/src/play-tally'
import { officialSlugOf } from '../games/item-id'
import type { GameRoomState } from './room-core'

/** Notes the game as the host has set it up. */
function noteSetup(report: PartySessionReport, room: GameRoomState): void {
  const isQuiz = room.gameId === 'quiz'
  report.game = room.gameId
  report.locale = room.locale
  report.contentPack = room.contentPack
  report.quizMode = !isQuiz
    ? null
    : room.quizConfig.tacticalMode === true
      ? 'tactical'
      : 'classic'
}

/** Notes the official packs that what was drawn so far came from. */
function notePacks(
  report: PartySessionReport,
  drawnIds: readonly string[],
): void {
  for (const id of drawnIds) {
    const slug = officialSlugOf(id)
    if (slug === null || report.packSlugs.includes(slug)) continue
    report.packSlugs = [...report.packSlugs, slug]
  }
}

function countDebate(tally: PlayTally, room: GameRoomState): void {
  if (room.debate === null) return
  const { report } = tally
  notePacks(report, room.debate.usedPromptIds)
  report.matches = Math.max(report.matches, room.debate.matchesPlayed)
  const rounds = room.debate.match?.roundHistory.length ?? 0
  // Every match starts its history over.
  report.rounds += Math.max(rounds - tally.counted, 0)
  tally.counted = rounds
}

function countQuiz(tally: PlayTally, room: GameRoomState): void {
  if (room.quiz === null) return
  notePacks(tally.report, room.quiz.usedQuestionIds)
  const { round } = room.quiz
  if (round === null || round.phase !== 'reveal') return
  if (round.questionIndex < tally.counted) return
  tally.report.questions += 1
  tally.counted = round.questionIndex + 1
}

/** The tally this look belongs to, and whether it has only now been opened. */
function tallyOf(
  room: GameRoomState,
  now: number,
  moment: TallyMoment,
): { tally: PlayTally; isNew: boolean } {
  const open = room.tally
  if (open === undefined) {
    room.tally = openTally(room.gameId, room.createdAt)
    return { tally: room.tally, isNew: true }
  }
  if (moment !== 'start' || !open.report.started) {
    return { tally: open, isNew: false }
  }
  if (open.nth >= MAX_SESSIONS_PER_ROOM) {
    open.counted = 0
    return { tally: open, isNew: false }
  }
  room.tally = openTally(room.gameId, now, open.nth + 1)
  return { tally: room.tally, isNew: true }
}

/** Takes one look at the room. What it returns is worth sending. */
export function tallyRoom(
  room: GameRoomState,
  phonesOnline: number,
  now: number,
  moment: TallyMoment = 'look',
): PartySessionReport | null {
  if (moment === 'close') {
    // The hours before a room is deleted were not play. This is the last
    // chance for whatever did not arrive.
    return room.tally === undefined ? null : { ...room.tally.report }
  }
  const { tally, isNew } = tallyOf(room, now, moment)
  const { report } = tally
  const before = isNew ? null : { ...report }
  if (!report.started) {
    noteSetup(report, room)
    report.started = room.phase === 'playing'
  }
  // A room that has used up its sessions may play another game than its last
  // one says. That is left out.
  const isItsGame = report.game === room.gameId
  if (report.started && isItsGame) {
    if (room.gameId === 'debate') countDebate(tally, room)
    else countQuiz(tally, room)
    if (room.phase === 'scoreboard' && report.rounds + report.questions > 0) {
      report.completed = true
    }
  }
  passTime(tally, now, {
    on: isItsGame && room.phase === 'playing' && phonesOnline > 0,
    players: phonesOnline,
  })
  return newsOf(tally, before)
}
