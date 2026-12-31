// @vitest-environment node
//
// ── Party Game Analytics (rooms in, admin sums out) ─────────────────
//
// Drives 0081_party_game_analytics.sql, the PartyAnalytics entrypoint and the
// admin route through the real db-worker over in-memory SQLite.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PartyAnalyticsResponse, PartySessionReport, } from '../../../src/lib/party-game-analytics'
import { ADMIN_GAME_ANALYTICS_PATH, PARTY_SESSION_LIMITS, } from '../../../src/lib/party-game-analytics'
import type { Env } from '../src/auth'
import worker, { PartyAnalytics } from '../src/index'
import { applyMigrations, SqliteD1Database } from './sqlite-d1'

const ADMIN_KEY = 'party-game-analytics-integration-admin-key'
const ADMIN = { 'X-Admin-Key': ADMIN_KEY }
const NOW = '2026-12-31T20:20:00.000Z'

let sqlite: DatabaseSync
let env: Env

function get(
  path: string,
  headers: Record<string, string> = ADMIN,
  method = 'GET',
): Promise<Response> {
  return worker.fetch(
    new Request(`https://api.test${path}`, {
      method,
      headers,
      ...(method === 'POST' ? { body: '{}' } : {}),
    }),
    env,
    {} as ExecutionContext,
  )
}

async function usage(range: string): Promise<PartyAnalyticsResponse> {
  const response = await get(`${ADMIN_GAME_ANALYTICS_PATH}?range=${range}`)
  expect(response.status).toBe(200)
  return (await response.json()) as PartyAnalyticsResponse
}

/** What a room calls over its service binding. */
function record(report: unknown): Promise<boolean> {
  return new PartyAnalytics({} as ExecutionContext, env).record(report)
}

/** Somebody who has just opened the app, as the headers of their requests. */
async function signIn(): Promise<Record<string, string>> {
  const response = await worker.fetch(
    new Request('https://api.test/api/auth/anonymous', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: '00000000-0000-4000-8000-00000000d1ce',
      }),
    }),
    env,
    {} as ExecutionContext,
  )
  const { token } = (await response.json()) as { token: string }
  return { Authorization: `Bearer ${token}` }
}

let made = 0

/** A quiz that was played to its end, unless told otherwise. */
function session(
  overrides: Partial<PartySessionReport> = {},
): PartySessionReport {
  made += 1
  return {
    sessionId: `00000000-0000-4000-8000-${String(made).padStart(12, '0')}`,
    game: 'quiz',
    openedHour: '2026-12-31T20:00:00.000Z',
    firstInRoom: true,
    started: true,
    completed: true,
    activeSeconds: 600,
    peakPlayers: 4,
    rounds: 0,
    matches: 0,
    questions: 10,
    songs: 0,
    locale: 'hr',
    contentPack: 'hr',
    packSlugs: [],
    quizMode: 'tactical',
    ...overrides,
  }
}

const rows = (): Record<string, unknown>[] =>
  sqlite.prepare('SELECT * FROM party_game_sessions').all() as Record<
    string,
    unknown
  >[]

function addPack(slug: string, game: string, title: string): void {
  sqlite
    .prepare(
      `INSERT INTO party_game_packs (id, slug, game_id, title, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(slug, slug, game, title, NOW, NOW)
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(NOW) })
  sqlite = new DatabaseSync(':memory:')
  applyMigrations(sqlite)
  env = {
    DB: new SqliteD1Database(sqlite) as unknown as D1Database,
    ALLOWED_ORIGINS: 'localhost',
    ADMIN_KEY,
  }
})
afterEach(() => {
  sqlite.close()
  vi.useRealTimers()
})

describe('a room’s report', () => {
  it('is one row, however often it comes and in whatever order', async () => {
    const start = session({
      completed: false,
      activeSeconds: 0,
      questions: 0,
    })
    const middle = { ...start, activeSeconds: 300, questions: 5 }
    const end = {
      ...start,
      completed: true,
      activeSeconds: 640,
      questions: 10,
      peakPlayers: 6,
    }
    for (const report of [start, end, middle, end, start]) {
      expect(await record(report)).toBe(true)
    }
    expect(rows()).toHaveLength(1)
    expect((await usage('all')).totals).toMatchObject({
      rooms: 1,
      sessions: 1,
      completed: 1,
      activeSeconds: 640,
      players: 6,
      questions: 10,
    })
  })

  it('takes the game as it was chosen when it started', async () => {
    const lobby = session({
      game: 'debate',
      started: false,
      completed: false,
      activeSeconds: 0,
      peakPlayers: 0,
      questions: 0,
      quizMode: null,
    })
    const started = {
      ...lobby,
      game: 'quiz' as const,
      started: true,
      locale: 'en' as const,
      quizMode: 'classic' as const,
    }
    await record(lobby)
    await record(started)
    // The lobby's word again, late.
    await record({ ...lobby, contentPack: 'en' })
    expect(rows()[0]).toMatchObject({
      game_id: 'quiz',
      started: 1,
      locale: 'en',
      content_pack: 'hr',
      quiz_mode: 'classic',
    })
  })

  it('keeps no more than its limits', async () => {
    await record(
      session({
        activeSeconds: 9_999_999,
        peakPlayers: 9999,
        questions: 12.9,
        songs: 9_999_999,
      }),
    )
    expect(rows()[0]).toMatchObject({
      active_seconds: PARTY_SESSION_LIMITS.activeSeconds,
      peak_players: PARTY_SESSION_LIMITS.peakPlayers,
      questions: 12,
      songs: PARTY_SESSION_LIMITS.songs,
    })
  })

  it('names a pack only if it is one of ours, for that game', async () => {
    addPack('zagreb-trivia', 'quiz', 'Zagreb Trivia')
    await record(session({ packSlugs: ['petrin-rodendan', 'zagreb-trivia'] }))
    await record(session({ game: 'debate', packSlugs: ['zagreb-trivia'] }))
    expect(rows().map((row) => row.pack_slugs)).toEqual([
      '["zagreb-trivia"]',
      '[]',
    ])
  })

  it('adds the packs a mixed game gets to, whatever comes late', async () => {
    addPack('zagreb-trivia', 'quiz', 'Zagreb Trivia')
    addPack('film-i-tv', 'quiz', 'Film i TV')
    const early = session({ questions: 1, packSlugs: ['zagreb-trivia'] })
    const late = {
      ...early,
      questions: 2,
      packSlugs: ['zagreb-trivia', 'film-i-tv'],
    }
    for (const report of [early, late, early]) await record(report)
    expect(rows()).toHaveLength(1)
    expect((await usage('all')).packs).toMatchObject([
      { slug: 'film-i-tv', sessions: 1 },
      { slug: 'zagreb-trivia', sessions: 1 },
    ])
  })

  it.each([
    ['nothing', null],
    ['a list', []],
    ['no session', { ...session(), sessionId: undefined }],
    ['a room code for a session', { ...session(), sessionId: 'ABCD2345' }],
    ['a game we do not have', { ...session(), game: 'poker' }],
    ['a time that is none', { ...session(), openedHour: 'tonight' }],
    [
      'a time still to come',
      { ...session(), openedHour: '2027-01-02T00:00:00.000Z' },
    ],
    ['a count that is no number', { ...session(), questions: '10' }],
    ['a count below nothing', { ...session(), activeSeconds: -1 }],
    ['a count without an end', { ...session(), songs: Infinity }],
  ])('is refused when it says %s', async (_, report) => {
    expect(await record(report)).toBe(false)
    expect(rows()).toEqual([])
  })

  it('leaves nothing behind that says who played', async () => {
    await record({
      ...session(),
      openedHour: '2026-12-31T20:19:58.123Z',
      code: 'ABCD2345',
      hostToken: 'HOSTTOKENHOSTTOKEN22',
      players: ['Ivana', 'Marko'],
      ip: '192.0.2.7',
    })
    const [row] = rows()
    expect(Object.keys(row!)).toEqual([
      'id',
      'game_id',
      'opened_hour',
      'first_in_room',
      'started',
      'completed',
      'active_seconds',
      'peak_players',
      'rounds',
      'matches',
      'questions',
      'songs',
      'locale',
      'content_pack',
      'pack_slugs',
      'quiz_mode',
    ])
    expect(row!.opened_hour).toBe('2026-12-31T20:00:00.000Z')
    expect(JSON.stringify(row)).not.toMatch(/ABCD|TOKEN|Ivana|192\.0/)
  })
})

describe('GET /api/admin/game-analytics', () => {
  it('is for the admin alone, and nobody can post to it', async () => {
    expect((await get(ADMIN_GAME_ANALYTICS_PATH, {})).status).toBe(403)
    const wrongKey = { 'X-Admin-Key': 'not-the-key' }
    expect((await get(ADMIN_GAME_ANALYTICS_PATH, wrongKey)).status).toBe(403)
    // Somebody with an account of their own is no admin either.
    env.JWT_SECRET = 'party-game-analytics-integration-secret'
    const user = await signIn()
    expect((await get('/api/auth/me', user)).status).toBe(200)
    expect((await get(ADMIN_GAME_ANALYTICS_PATH, user)).status).toBe(403)
    const post = await get(ADMIN_GAME_ANALYTICS_PATH, ADMIN, 'POST')
    expect(post.status).toBe(405)
    expect(post.headers.get('Allow')).toBe('GET')
    // The table is on no generic route either, not even for the admin.
    for (const method of ['GET', 'POST']) {
      const response = await get('/api/party_game_sessions', ADMIN, method)
      expect(response.status).toBe(404)
    }
    expect(rows()).toEqual([])
  })

  it('refuses a range it does not have, and answers 7 days unasked', async () => {
    const odd = await get(`${ADMIN_GAME_ANALYTICS_PATH}?range=1y`)
    expect(odd.status).toBe(400)
    const plain = await get(ADMIN_GAME_ANALYTICS_PATH)
    expect(plain.headers.get('Cache-Control')).toBe('private, no-store')
    expect(await plain.json()).toMatchObject({
      range: '7d',
      since: '2026-12-25T00:00:00.000Z',
    })
  })

  it('answers zeros before anybody has played', async () => {
    const empty = await usage('all')
    expect(empty.totals).toMatchObject({ rooms: 0, sessions: 0, players: 0 })
    expect(empty.packs).toEqual([])
    expect(empty.trend).toEqual([
      {
        at: '2026-12',
        sessions: { debate: 0, quiz: 0, karaoke: 0 },
        activeSeconds: 0,
      },
    ])
  })

  it('adds up rooms, sessions, time and players, for each game and in all', async () => {
    await record(session({ peakPlayers: 4 }))
    await record(session({ firstInRoom: false, peakPlayers: 6 }))
    await record(
      session({
        game: 'debate',
        completed: false,
        activeSeconds: 1200,
        rounds: 5,
        matches: 1,
        questions: 0,
        locale: 'en',
        quizMode: null,
      }),
    )
    // Opened, and left as it was.
    await record(
      session({
        game: 'karaoke',
        started: false,
        activeSeconds: 0,
        peakPlayers: 0,
        questions: 0,
        locale: null,
        contentPack: null,
        quizMode: null,
      }),
    )
    const { totals, games, locales, contentPacks, quizModes } =
      await usage('24h')
    expect(totals).toEqual({
      rooms: 3,
      roomsPlayed: 2,
      sessions: 3,
      completed: 2,
      activeSeconds: 2400,
      players: 14,
      rounds: 5,
      matches: 1,
      questions: 20,
      songs: 0,
    })
    expect(games.quiz).toMatchObject({ rooms: 1, sessions: 2, players: 10 })
    expect(games.debate).toMatchObject({ sessions: 1, rounds: 5, matches: 1 })
    expect(games.karaoke).toMatchObject({ rooms: 1, roomsPlayed: 0 })
    expect(locales).toEqual([
      { key: 'hr', sessions: 2, activeSeconds: 1200 },
      { key: 'en', sessions: 1, activeSeconds: 1200 },
    ])
    expect(contentPacks).toEqual([
      { key: 'hr', sessions: 3, activeSeconds: 2400 },
    ])
    expect(quizModes).toEqual([
      { key: 'tactical', sessions: 2, activeSeconds: 1200 },
    ])
  })

  it('lists the official packs, most played first, a deleted one by its slug', async () => {
    addPack('zagreb-trivia', 'quiz', 'Zagreb Trivia')
    addPack('film-i-tv', 'quiz', 'Film i TV')
    await record(session({ packSlugs: ['film-i-tv', 'zagreb-trivia'] }))
    await record(session({ packSlugs: ['film-i-tv'] }))
    sqlite
      .prepare('DELETE FROM party_game_packs WHERE slug = ?')
      .run('zagreb-trivia')
    expect((await usage('30d')).packs).toEqual([
      {
        slug: 'film-i-tv',
        title: 'Film i TV',
        game: 'quiz',
        sessions: 2,
        activeSeconds: 1200,
      },
      {
        slug: 'zagreb-trivia',
        title: null,
        game: 'quiz',
        sessions: 1,
        activeSeconds: 600,
      },
    ])
  })

  it('counts each range from its first hour, and shows the days without play', async () => {
    const opened = [
      '2026-12-31T20:00:00.000Z',
      '2026-12-30T21:00:00.000Z', // the first hour of the last 24
      '2026-12-30T20:00:00.000Z', // an hour too old for them
      '2026-12-25T00:00:00.000Z', // the first hour of the last 7 days
      '2026-12-24T23:00:00.000Z',
      '2026-12-02T00:00:00.000Z', // the first hour of the last 30 days
      // A month on from here is no day at all: November must still show.
      '2026-10-31T18:00:00.000Z',
    ]
    for (const openedHour of opened) await record(session({ openedHour }))

    const day = await usage('24h')
    expect(day.totals.sessions).toBe(2)
    expect(day.trend).toHaveLength(24)
    expect(day.trend[0]).toMatchObject({
      at: '2026-12-30T21',
      sessions: { quiz: 1 },
    })
    expect(day.trend[23]).toMatchObject({ at: '2026-12-31T20' })

    const week = await usage('7d')
    expect(week.totals.sessions).toBe(4)
    expect(week.trend.map(({ at, sessions }) => [at, sessions.quiz])).toEqual([
      ['2026-12-25', 1],
      ['2026-12-26', 0],
      ['2026-12-27', 0],
      ['2026-12-28', 0],
      ['2026-12-29', 0],
      ['2026-12-30', 2],
      ['2026-12-31', 1],
    ])

    const month = await usage('30d')
    expect(month.totals.sessions).toBe(6)
    expect(month.trend).toHaveLength(30)

    const all = await usage('all')
    expect(all.since).toBeNull()
    expect(all.trend.map(({ at, sessions }) => [at, sessions.quiz])).toEqual([
      ['2026-10', 1],
      ['2026-11', 0],
      ['2026-12', 6],
    ])
  })

  it('sends sums only: no row, and no row’s id', async () => {
    const report = session()
    await record(report)
    const response = await get(`${ADMIN_GAME_ANALYTICS_PATH}?range=all`)
    expect(await response.text()).not.toContain(report.sessionId)
  })
})
