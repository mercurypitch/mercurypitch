// ============================================================
// League lines — the Leagues screen's words, from the league it shows
// ============================================================
//
// Pure, so the wording is tested without drawing the screen. A place is
// words ("4th of 23"), the next cut is days or hours in words (never the
// web's "3d 4h"), and nothing is a percentage. Who moves where is not
// decided here: that is the shared cut (src/lib/league-board.ts). The words
// are the screen's messages (leagues.messages.ts), and which one a league
// gets is decided here: a rung's name goes in a sentence written for one,
// and before the ladder is read the sentence without it is said.

import type { LeagueMe, LeagueRung } from '@/db/services/league-service'
import { formatPlain } from '@/lib/i18n/format'
import type { LeagueNeighbours, LeagueZone } from '@/lib/league-board'
import { ordinal } from '@/lib/league-board'
import { LEAGUE_BOARD } from '@/lib/league-board.messages'
import { durationInWords } from '../duration-words'
import { LEAGUES } from './leagues.messages'

/** "1 point", "120 points". */
export function pointsWord(points: number): string {
  return LEAGUES.points(points, { n: formatPlain(points) })
}

/** Under the rung's name: the singer's place and points this week. */
export function placeLine(me: LeagueMe): string {
  if (
    me.rank === null ||
    me.rank === undefined ||
    me.cohortSize === undefined
  ) {
    return LEAGUES.noPoints
  }
  return LEAGUES.place({
    place: ordinal(me.rank),
    size: me.cohortSize,
    points: pointsWord(me.points ?? 0),
  })
}

/** Where the singer is headed if the week ended now. */
export function zoneLine(
  zone: LeagueZone | null,
  near: LeagueNeighbours,
): string | null {
  switch (zone) {
    case 'promote':
      return near.up === undefined
        ? LEAGUES.movingUp
        : LEAGUES.movingUpTo({ rung: near.up.name })
    case 'demote':
      return near.down === undefined
        ? LEAGUES.dropping
        : LEAGUES.droppingTo({ rung: near.down.name })
    case 'hold':
      return LEAGUES.holding
    case null:
      return null
  }
}

/** The rung's rules, a sentence each: who moves up, who drops. */
export function rulesLines(rung: LeagueRung, near: LeagueNeighbours): string[] {
  const up =
    rung.promoteCount <= 0
      ? LEAGUES.highest
      : near.up === undefined
        ? LEAGUES.topMove(rung.promoteCount)
        : LEAGUES.topMoveTo(rung.promoteCount, { rung: near.up.name })
  const down =
    rung.relegateCount <= 0
      ? LEAGUES.nobodyDrops
      : near.down === undefined
        ? LEAGUES.bottomDrop(rung.relegateCount)
        : LEAGUES.bottomDropTo(rung.relegateCount, { rung: near.down.name })
  return [up, down]
}

/** When the week's cut comes: Monday at midnight UTC. */
export function nextCutLine(ms: number): string {
  return LEAGUES.nextCut({ time: durationInWords(ms) })
}

/** The line across the standings where a zone ends. */
export function boardLine(
  zone: 'promote' | 'demote',
  to: string | undefined,
): string {
  if (zone === 'promote') {
    return to === undefined
      ? LEAGUES.aboveLine
      : LEAGUES.aboveLineTo({ rung: to })
  }
  return to === undefined
    ? LEAGUES.belowLine
    : LEAGUES.belowLineTo({ rung: to })
}

/**
 * A rung's name on the ladder: the mystery one is named for what it is, in
 * the words the Leaderboard's trophy rail uses (league-board.ts).
 */
export function rungName(rung: LeagueRung): string {
  return rung.isMystery ? LEAGUE_BOARD.mysteryRung : rung.name
}

/** The line under a rung of the ladder, if it has one. */
export function rungLine(
  rung: LeagueRung,
  myRank: number | undefined,
  revealed: boolean,
): string | null {
  // What is true of it today, in the rules' own words ("Nobody drops from
  // this rung."), and no word on what it may become.
  if (rung.isMystery) return LEAGUES.nobodyMovesUp
  if (myRank !== undefined && rung.rank === myRank) return LEAGUES.yours
  if (!revealed) return LEAGUES.reach({ rung: rung.name })
  return null
}
