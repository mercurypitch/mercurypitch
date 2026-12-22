// progress-rows.mjs: made-up Progress records, and the dev worker's host
// answered from them inside the browser, as the repo's own store shots do
// (apps/mercurypitch/shots/stand-in-api.ts). No request leaves the machine:
// what is not answered here falls to the harness, which refuses it.
import { readFileSync } from 'node:fs'
const seed = JSON.parse(readFileSync('/home/user/wt/i18n-es-4/src/db/seed-data.json', 'utf8'))
const DEV_API = 'api-dev.mercurypitch.com'
/** Tuesday 11 August 2026, noon UTC. */
export const NOW = Date.UTC(2026, 7, 11, 12, 0, 0)
const SINGER = { id: 'progress-shots-singer', name: 'Mara', email: 'mara@example.com', provider: 'google' }
const stamp = (at) => ({ createdAt: at, updatedAt: at, userId: SINGER.id })
const on = (day, time = '10:00') => `2026-${day}T${time}:00.000Z`

function token() {
  const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const iat = Math.floor(NOW / 1000) - 3 * 86400
  return [part({ alg: 'none', typ: 'JWT' }), part({ sub: SINGER.id, provider: SINGER.provider, iat, exp: iat + 20 * 365 * 86400 }), 'progress-shots'].join('.')
}
/** What the phone holds before the app starts: signed in, onboarding done. */
export const SIGNED_IN = {
  'mp:native-onboarding': 'done',
  'mp:authToken': token(),
  'mp:userId': SINGER.id,
  'mp:account-card': JSON.stringify({ id: SINGER.id, name: SINGER.name, email: SINGER.email, provider: SINGER.provider, newsletter: false }),
}
export const SIGNED_OUT = { 'mp:native-onboarding': 'done' }

let made = 0
const run = (day, source, melodyName, score, more = {}) => ({
  ...stamp(on(day)), id: `run-${String((made += 1)).padStart(3, '0')}`, melodyName, source, score, accuracy: Math.max(0, score - 4),
  startedAt: on(day), endedAt: on(day, more.time ?? '10:05'), notesHit: 9, notesTotal: 10, streak: 1, results: [], durationMs: 75000, ...more,
})
const LN = { comparabilityKey: 'voice:exercise:long-note:v2' }
const LN_OLD = { comparabilityKey: 'voice:exercise:long-note:v1' }
const ST = { comparabilityKey: 'voice:challenge:perfect-fifths:v1' }
const RUNS = () => [
  run('05-20', 'practice', 'Morning warm-up', 71),
  run('06-02', 'exercise', 'Long Note', 58, LN_OLD),
  run('06-09', 'exercise', 'Long Note', 63, LN_OLD),
  run('07-21', 'exercise', 'Long Note', 61, LN),
  run('07-29', 'exercise', 'Long Note', 70, { ...LN, durationMs: 59000 }),
  run('08-03', 'exercise', 'Long Note', 74, { ...LN, durationMs: 60000 }),
  run('08-05', 'challenge', 'Perfect fifths', 80, ST),
  run('08-07', 'challenge', 'Perfect fifths', 78, ST),
  run('08-08', 'weekly', 'Bohemian Rhapsody', 84),
  run('08-09', 'practice', 'Morning warm-up', 77, { durationMs: undefined }),
  run('08-10', 'exercise', 'Long Note', 88, LN),
]
const voice = (day, more = {}) => ({
  ...stamp(on(day)), id: `voice-${day}`, takenAt: on(day), source: 'mirror', twin: 'Frank Sinatra',
  summary: { lowMidi: 48, highMidi: 69, semitones: 21, accuracy: 88, steadiness: 77 }, ...more,
})
const VOICES = () => [voice('08-09'), voice('07-02', { summary: { lowMidi: 50, highMidi: 67, semitones: 17, accuracy: 70, steadiness: 66 } })]
const ACTS = () => [['song_completed', '08-10'], ['song_completed', '08-02'], ['karaoke_scored', '08-10'], ['playlist_created', '08-01'], ['stems_separated', '07-30'], ['melody_created', '07-28'], ['ascent_week_completed', '07-26'], ['playlist_completed', '07-25']]
  .map(([kind, day], index) => ({ ...stamp(on(day)), id: `act-${index}`, kind, refId: `${kind}-${index}`, metaJson: null, at: on(day) }))
const BADGES = seed.badgeDefinitions.map((row, index) => ({ ...stamp(on('01-01')), id: `badge-${index}`, ...row }))
const GOALS = seed.achievementDefinitions.map((row, index) => ({ ...stamp(on('01-01')), id: `goal-${index}`, ...row }))
const badgeNamed = (name) => BADGES.find((row) => row.name === name).id
const goalNamed = (name) => GOALS.find((row) => row.name === name).id
const badge = (name, day) => ({ ...stamp(on(day)), id: `earned-${name}`, badgeId: badgeNamed(name), earnedAt: on(day) })
const goal = (name, progress, day) => ({ ...stamp(on(day ?? '08-01')), id: `goal-of-${name}`, achievementId: goalNamed(name), progress, unlocked: day !== undefined, unlockedAt: day === undefined ? null : on(day) })
const PROFILE = { id: SINGER.id, displayName: SINGER.name, currentStreak: 3, longestStreak: 9, streakFreezes: 0, lastPracticeDate: '2026-08-10', previousStreak: 0 }
export const LEAGUE = {
  eligible: true, weekStart: '2026-08-10', points: 318, rank: 4, cohortSize: 23,
  league: { id: 'mercling', rank: 1, name: 'Mercling', trophyAsset: null, badgeAsset: null, isMystery: false, promoteCount: 5, relegateCount: 5 }, standings: [],
}
/** The records shown, each by what it brings out. */
export const RECORDS = {
  // A mark, a best, a voice that moved and a streak; every card filled.
  full: () => ({ runs: RUNS(), voices: VOICES(), acts: ACTS(), userBadges: [badge('First Victory', '08-10'), badge('High & Mighty', '08-07'), badge('Full Spectrum', '07-28')], userGoals: [goal('First Note', 100, '08-08'), goal('Summit', 100, '08-06'), goal('Thousand Notes', 50)], profile: PROFILE, league: LEAGUE }),
  // A streak, a Legend Attempt, and the latest practice; no mark, no voice, no league.
  legend: () => ({ runs: [run('08-10', 'weekly', 'Bohemian Rhapsody', 84), run('08-09', 'exercise', 'Long Note', 70, LN)], voices: [], acts: [], userBadges: [], userGoals: [], profile: PROFILE, league: { eligible: false } }),
  // Back after three weeks away.
  back: () => ({ runs: [run('08-10', 'practice', 'Morning warm-up', 71), run('07-15', 'practice', 'Morning warm-up', 74)], voices: [voice('08-09', { twin: null })], acts: ACTS().slice(0, 1), userBadges: [], userGoals: [], profile: { ...PROFILE, currentStreak: 1 }, league: { ...LEAGUE, rank: null } }),
  // A voiceprint and nothing else.
  voice: () => ({ runs: [], voices: [voice('08-09')], acts: [], userBadges: [], userGoals: [], profile: { ...PROFILE, currentStreak: 0, lastPracticeDate: null }, league: { eligible: false } }),
  // Nothing yet.
  none: () => ({ runs: [], voices: [], acts: [], userBadges: [], userGoals: [], profile: null, league: { eligible: false } }),
}

/** One record as the browser's own tables, for the web page's local database. */
export function tablesOf(record) {
  const mine = (rows) => rows.map((row) => ({ ...row, userId: SINGER.id }))
  return {
    sessionRecords: mine(record.runs), voiceprints: mine(record.voices), userActivity: mine(record.acts),
    badgeDefinitions: BADGES, achievements: GOALS, userBadges: mine(record.userBadges), userAchievements: mine(record.userGoals),
    userProfiles: record.profile === null ? [] : [{ ...stamp(on('08-10')), ...record.profile }],
  }
}

export const answered = new Map()
/** Answer the dev worker for `ctx` from one record. */
export async function standIn(ctx, record, { signedIn = true } = {}) {
  const newest = (rows, key) => [...rows].sort((a, b) => b[key].localeCompare(a[key]) || b.id.localeCompare(a.id))
  const tables = {
    sessionRecords: newest(record.runs, 'endedAt'), voiceprints: newest(record.voices, 'takenAt'), userActivity: newest(record.acts, 'at'),
    badgeDefinitions: BADGES, achievements: GOALS, userBadges: record.userBadges, userAchievements: record.userGoals,
  }
  const json = (route, status, body) => route.fulfill({
    status, contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS' },
    body: body === null ? '' : JSON.stringify(body),
  })
  await ctx.route(`https://${DEV_API}/**`, async (route, request) => {
    const url = new URL(request.url())
    const line = `${request.method()} ${url.pathname}`
    answered.set(line, (answered.get(line) ?? 0) + 1)
    if (request.method() === 'OPTIONS') return json(route, 204, null)
    if (url.pathname === '/api/auth/me') return signedIn ? json(route, 200, { user: { id: SINGER.id, email: SINGER.email, authProvider: SINGER.provider, newsletterOptIn: false }, profile: { displayName: SINGER.name } }) : json(route, 401, { error: 'unauthorized' })
    if (url.pathname === '/api/league/me') return json(route, 200, record.league)
    if (url.pathname === '/api/me/grant-context') {
      return json(route, 200, {
        badgeDefinitions: BADGES, userBadges: record.userBadges, achievements: GOALS, userAchievements: record.userGoals,
        sessionRecords: tables.sessionRecords, challengeDefinitions: [], challengeProgress: [], userActivity: record.acts.map(({ kind, refId }) => ({ kind, refId })),
        profile: record.profile, voiceprintCount: record.voices.length, followingCount: 0, sharesPosted: 0,
      })
    }
    const table = /^\/api\/([A-Za-z]+)(?:\/([^/]+))?$/u.exec(url.pathname)
    if (table === null) return json(route, 404, { error: 'not found' })
    const [, name, rest] = table
    if (request.method() !== 'GET') return json(route, 200, { ...stamp(new Date(NOW).toISOString()), id: rest ?? `row-${made++}` })
    const rows = tables[name] ?? []
    if (rest === 'count') return json(route, 200, { count: rows.length })
    if (rest !== undefined) return json(route, 404, { error: 'not found' })
    const offset = Number(url.searchParams.get('offset') ?? 0)
    const limit = Number(url.searchParams.get('limit') ?? rows.length)
    return json(route, 200, rows.slice(offset, offset + limit))
  })
}
