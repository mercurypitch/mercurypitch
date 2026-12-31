// ============================================================
// Games usage fixture — made-up sums for the tests of the Usage view
// ============================================================

import type { PartyAnalyticsRange, PartyAnalyticsResponse, PartyAnalyticsSums, } from '@/lib/party-game-analytics'

const NOTHING: PartyAnalyticsSums = {
  rooms: 0,
  roomsPlayed: 0,
  sessions: 0,
  completed: 0,
  activeSeconds: 0,
  players: 0,
  rounds: 0,
  matches: 0,
  questions: 0,
  songs: 0,
}

/** What the db-worker answers before anybody has played. */
export function emptyUsage(range: PartyAnalyticsRange): PartyAnalyticsResponse {
  return {
    range,
    since: range === 'all' ? null : '2026-12-25T00:00:00.000Z',
    totals: { ...NOTHING },
    games: {
      debate: { ...NOTHING },
      quiz: { ...NOTHING },
      karaoke: { ...NOTHING },
    },
    locales: [],
    contentPacks: [],
    quizModes: [],
    packs: [],
    trend: [],
  }
}

/** A few evenings: 40 sessions in 30 rooms, 25 hours, 200 players. */
export function someUsage(range: PartyAnalyticsRange): PartyAnalyticsResponse {
  return {
    ...emptyUsage(range),
    totals: {
      rooms: 30,
      roomsPlayed: 26,
      sessions: 40,
      completed: 31,
      activeSeconds: 25 * 3600,
      players: 200,
      rounds: 90,
      matches: 18,
      questions: 1204,
      songs: 57,
    },
    games: {
      debate: {
        ...NOTHING,
        rooms: 11,
        roomsPlayed: 9,
        sessions: 14,
        completed: 12,
        activeSeconds: 6 * 3600,
        players: 63,
        rounds: 90,
        matches: 18,
      },
      quiz: {
        ...NOTHING,
        rooms: 14,
        roomsPlayed: 13,
        sessions: 22,
        completed: 16,
        activeSeconds: 11 * 3600,
        players: 99,
        questions: 1204,
      },
      karaoke: {
        ...NOTHING,
        rooms: 5,
        roomsPlayed: 4,
        sessions: 4,
        completed: 3,
        activeSeconds: 8 * 3600,
        players: 38,
        songs: 57,
      },
    },
    locales: [
      { key: 'hr', sessions: 27, activeSeconds: 13 * 3600 },
      { key: 'en', sessions: 9, activeSeconds: 4 * 3600 },
    ],
    contentPacks: [{ key: 'hr', sessions: 36, activeSeconds: 17 * 3600 }],
    quizModes: [
      { key: 'tactical', sessions: 11, activeSeconds: 7 * 3600 },
      { key: 'classic', sessions: 11, activeSeconds: 4 * 3600 },
    ],
    packs: [
      {
        slug: 'made-up-quiz',
        title: 'A made-up quiz',
        game: 'quiz',
        sessions: 8,
        activeSeconds: 5 * 3600,
      },
      {
        slug: 'made-up-debate',
        title: null,
        game: 'debate',
        sessions: 2,
        activeSeconds: 1200,
      },
    ],
    trend: [
      {
        at: '2026-12-30',
        sessions: { debate: 0, quiz: 0, karaoke: 0 },
        activeSeconds: 0,
      },
      {
        at: '2026-12-31',
        sessions: { debate: 14, quiz: 22, karaoke: 4 },
        activeSeconds: 25 * 3600,
      },
    ],
  }
}
