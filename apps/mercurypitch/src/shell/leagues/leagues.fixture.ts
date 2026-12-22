// ============================================================
// A league, its board and its ladder, for the Leagues screen's own suites
// ============================================================

import type { LeagueMe, LeagueRung } from '@/db/services/league-service'

/** Four rungs, the last the one with no name yet, as the server sends it. */
export const LADDER: LeagueRung[] = [
  'Mercling',
  'Sparkwing',
  'Skyvox',
  '???',
].map((name, i) => ({
  id: `l${i + 1}`,
  rank: i + 1,
  name,
  trophyAsset: `/leagues/l${i + 1}.webp`,
  badgeAsset: null,
  isMystery: name === '???',
  promoteCount: 1,
  relegateCount: 1,
}))

/**
 * Sparkwing, three strong, the singer second. Ana is on the board under her
 * own name, so her row has its "..."; Luka's name is a stand-in, with none.
 */
export const LEAGUE: LeagueMe = {
  eligible: true,
  weekStart: '2026-10-26T00:00:00.000Z',
  league: LADDER[1],
  points: 1,
  rank: 2,
  cohortSize: 3,
  standings: [
    {
      userId: 'u-ana',
      displayName: 'Ana',
      points: 120,
      rank: 1,
      named: true,
    },
    { userId: 'acc-1', displayName: 'Maya', points: 1, rank: 2 },
    { userId: 'week-3', displayName: 'Luka', points: 0, rank: 3 },
  ],
}

/** The same league as the phone keeps it: its board is not kept. */
export const KEPT_LEAGUE: LeagueMe = { ...LEAGUE, standings: undefined }

/** On the board with nobody else yet, and no points of their own. */
export const EMPTY_LEAGUE: LeagueMe = {
  ...LEAGUE,
  standings: [],
  rank: null,
  points: 0,
}
