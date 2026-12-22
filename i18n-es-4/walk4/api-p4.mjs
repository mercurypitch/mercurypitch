// api-p4.mjs: what the app's API would answer, made up here and given inside
// the browser by route.fulfill, so no request leaves this machine: a singer's
// session, a league with its ladder, a Legend with its board and its past
// ones. A page asks its API host and is answered from this file; every path
// it does not know is answered 404 and logged. Nothing here is a real person.
export const NOW = Date.UTC(2026, 9, 31, 12, 0, 0)
const DAY = 86_400_000
const HOST = /^https:\/\/api[a-z-]*\.mercurypitch\.com\//u
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/u, '')
/** A session the phone holds, for its own reading: signed by nobody. */
export const TOKEN = `${b64({ alg: 'none' })}.${b64({ sub: 'acc-1', provider: 'password', iat: NOW / 1000 - 3600, exp: NOW / 1000 + 25 * 86400 })}.x`
export const SESSION = { 'mp:userId': 'acc-1', 'mp:authToken': TOKEN }

const name = (midi) => ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][midi % 12]
const note = (midi, startBeat, duration = 1) => ({ id: startBeat + 1, note: { midi, name: name(midi), octave: Math.floor(midi / 12) - 1, freq: 440 * 2 ** ((midi - 69) / 12) }, duration, startBeat })
export const LEGEND = {
  id: 'legend-1', slug: 'the-evening-bell', title: 'The Evening Bell',
  description: 'The last line of the song, slow and held to the end.',
  featType: 'range', voiceTypeSplit: null, difficulty: 'medium',
  targetItems: [note(57, 0), note(59, 1), note(60, 2), note(64, 3, 2)],
  targetScore: 70, hearItUrl: 'https://example.test/evening-bell',
  startsAt: new Date(NOW - 10 * DAY).toISOString(), endsAt: new Date(NOW + 3 * DAY).toISOString(),
  rewardBadgeId: null, founderScore: 88, founderTrace: null, status: 'active',
}
const YOU = { best: 74.2, rank: 5, percentile: 28, beatFounder: false, completed: true, ranked: true }
export const board = (you = YOU, over = {}) => ({
  top: [
    { rank: 1, userId: 'u-ana', displayName: 'Ana', best: 95.4, isFounder: false },
    { rank: 2, displayName: 'The Founder', best: 88, isFounder: true },
    { rank: 3, userId: 'u-luka', displayName: 'Luka', best: 80, isFounder: false },
  ],
  attemptedCount: 23, rankedCount: 18, completedCount: 8, targetScore: 70, founderScore: 88, frozen: false, you, ...over,
})
const past = (id, title, daysAgo, results) => ({ ...LEGEND, id, title, startsAt: new Date(NOW - (daysAgo + 14) * DAY).toISOString(), endsAt: new Date(NOW - daysAgo * DAY).toISOString(), status: 'closed', results })
export const ARCHIVE = [
  past('legend-0', 'Paper Lanterns', 12, { version: 2, top3: [{ rank: 1, userId: 'u-iva', displayName: 'Iva', best: 91 }, { rank: 2, displayName: null, best: 84, redacted: true }, { rank: 3, userId: 'u-luka', displayName: 'Luka', best: 79 }], attemptedCount: 40, completedCount: 12, closedAt: new Date(NOW - 10 * DAY).toISOString() }),
  past('legend-00', 'Harbor Song', 40, { version: 2, top3: [], attemptedCount: 1, completedCount: 0, closedAt: 'no date' }),
]
const RUNGS = [['Mercling', 15, 0], ['Sparkwing', 10, 10], ['Skyvox', 10, 10], ['Highnova', 10, 10], ['Starcrest', 10, 10], ['Mercapex', 0, 10], ['???', 0, 0]]
export const LADDER = RUNGS.map(([rung, up, down], i) => ({ id: `l${i + 1}`, rank: i + 1, name: rung, trophyAsset: `/leagues/l${i + 1}.webp`, badgeAsset: null, isMystery: rung === '???', promoteCount: up, relegateCount: down }))
const SINGERS = ['Ana', 'Luka', 'Iva', 'Petar', 'Mira', 'Noa', 'Tomas', 'Lena', 'Marko', 'Vera', 'Olga', 'Ivan', 'Karla', 'Nikola']
/** Fourteen strong with three moving each way, the singer in the middle. */
export const league = (over = {}) => {
  const rung = { ...LADDER[1], promoteCount: 3, relegateCount: 3 }
  const standings = SINGERS.map((displayName, i) => (i === 6
    ? { userId: 'acc-1', displayName: 'Maya', points: 1, rank: i + 1, named: true }
    : { userId: `u-${displayName.toLowerCase()}`, displayName, points: Math.max(0, 1200 - i * 97), rank: i + 1, named: i % 2 === 0 }))
  return { eligible: true, weekStart: '2026-10-26T00:00:00.000Z', league: rung, points: 1, rank: 7, cohortSize: 14, standings, ...over }
}
const ME = { user: { id: 'acc-1', email: 'maya@example.test', provider: 'password', createdAt: '2026-01-01T00:00:00.000Z' }, profile: { id: 'acc-1', displayName: 'Maya', leaderboardOptIn: false } }

/**
 * Answers for `ctx`'s pages, by `state`, which a script may change as it goes:
 * legend 'open' | null | 'fail' | 'slow'; board, archive: what they answer;
 * league: what /api/league/me answers, 'fail' or 'slow'; ladder: 'fail' for
 * no rungs; post: a ranked take's score, false or 'slow'; signedOut: the
 * session ended as that score is refused; consent: whether the
 * profile has it; grant: false refuses the write of it.
 */
export async function answerApi(ctx, state, asked = new Map()) {
  const pattern = (url) => HOST.test(url.href)
  await ctx.route(pattern, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const key = `${request.method()} ${url.pathname}`
    asked.set(key, (asked.get(key) ?? 0) + 1)
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' }
    const send = (body, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(body) })
    const never = () => undefined
    const profile = { ...ME.profile, leaderboardOptIn: state.consent === true }
    if (url.pathname === '/api/weekly/active') {
      if (state.legend === 'fail') return route.abort()
      if (state.legend === 'slow') return never()
      return send({ challenge: state.legend === 'open' ? { ...LEGEND, ...(state.legendOver ?? {}) } : null })
    }
    if (url.pathname === '/api/weekly/board') return state.board === null ? send({}, 500) : send(state.board ?? board())
    if (url.pathname === '/api/weekly/archive') return send({ archive: state.archive ?? ARCHIVE })
    if (url.pathname === '/api/leagues') return state.league === 'fail' || state.ladder === 'fail' ? route.abort() : send(LADDER)
    if (url.pathname === '/api/league/me') {
      if (state.league === 'fail') return route.abort()
      if (state.league === 'slow') return never()
      return send(state.league ?? league())
    }
    if (url.pathname === '/api/auth/me') return send({ ...ME, profile })
    if (url.pathname === '/api/userProfiles/acc-1') {
      if (request.method() === 'GET') return send(profile)
      if (state.grant === false) return send({ error: 'no' }, 500)
      state.consent = true
      return send({ ...profile, leaderboardOptIn: true })
    }
    if (url.pathname === '/api/blocks') return send({ blocks: [] })
    // A ranked take's score: kept, refused, or left waiting.
    if (url.pathname === '/api/sessionRecords' && request.method() === 'POST') {
      if (state.post === 'slow') return never()
      // The session is found ended as the score is refused, before the page
      // hears of it: the result then says to sign in.
      if (state.signedOut === true) await request.frame().page().evaluate(() => localStorage.setItem('mp:requiresLogin', '1'))
      if (state.post === false) return send({ error: 'no' }, 400)
      return send({ id: 'run-1', ...request.postDataJSON() }, 201)
    }
    asked.set(`404 ${key}`, (asked.get(`404 ${key}`) ?? 0) + 1)
    return send({ error: 'not here' }, 404)
  })
  return asked
}
