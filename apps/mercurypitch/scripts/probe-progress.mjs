// ============================================================
// Progress, with a record on it, walked against the built bundle
// ============================================================
//
// TestFlight build 451 (owner, 2 Oct 2026): "most images are not visible,
// like badges etc. in the progress page". Nothing failed loudly. Progress asks
// for its pictures by absolute URL into the web app's public/ tree — the
// medallions by icon (`/badges/<icon>.webp`, src/features/challenges/
// badge-art.ts), the league trophy by the rung's `trophyAsset`
// (`/leagues/l3.webp`, straight from the worker's `leagues` row), the Atlas
// plate in CSS and the share card's plate in a canvas — and the native bundle
// carries only what apps/mercurypitch/native-assets.mjs names. Every earlier
// walk opened Progress empty, signed out and offline, where none of those
// pictures is asked for, so none of them could be missed.
//
// So this walk opens it the way the owner sees it: an account on the phone,
// the worker answering with that account's record (every badge and
// achievement the seed defines, a few of each earned, a league standing, a
// voiceprint with a twin, a handful of scored runs), the page scrolled to its
// end and the share studio opened. Then two checks, both of which must come
// back empty:
//   - every picture request the page made that failed, answered with an
//     error status, or came back as something other than an image;
//   - every picture the page names (each `<img src>`, each CSS
//     `background-image`), fetched again from the bundle, because a lazy
//     image the scroll never brought near the viewport made no request at
//     all and would otherwise pass by saying nothing.
//
// The record is invented, all of it. The definitions are the real seed's
// (src/db/seed-data.json), because their icons are what decide which files
// are asked for. `probe-progress-0001` is nobody, the token is not signed and
// could not be, and nothing but this walk's own route ever answers for it.
//
// THE PHONE'S OWN PAGE. Progress on the phone is src/shell/progress
// (NATIVE_PROGRESS), not the web's page, so this walk opens that one, opens
// each of its sheets (What counts, a week, the cabinet with every badge's
// and achievement's art) and the share studio, and follows the voice card's
// row to the Voice Constellation, its matched singer's card and the
// portrait's details. The phone keeps a singer's voiceprints itself
// (voiceprint-service.ts), so the voiceprint is put on the phone as a take
// would save it. A walk the app has signed out measures the wrong picture:
// one that says "Your session has expired" at any point fails.
//
// THE LEAGUES, TOO (owner, same round: the league card's way on drew no
// trophies). On the phone the card opens the Leagues screen
// (src/shell/leagues), as the More sheet's Leagues row does, so the second
// walk follows both and checks the rung's trophy and the ladder's the same
// way. The web's Leaderboard is not in a store build (NATIVE_COMMUNITY).
//
// Wired into probe-bundle.mjs, which owns the browser and passes its helpers
// in. `--progress-only` walks these two alone.

import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { audit, EXEMPT, toEnd } from './probe-landscape.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const SEED = JSON.parse(
  readFileSync(resolve(HERE, '../../../src/db/seed-data.json'), 'utf8'),
)

const SINGER = { id: 'probe-progress-0001', provider: 'password' }

/** The worker, which this walk answers in place of. */
const WORKER = /^https:\/\/api(?:-dev)?\.mercurypitch\.com\/api\//u

/** Anything a picture can be asked for as. */
const PICTURE = /\.(?:webp|png|jpe?g|avif|gif|svg)(?:\?|$)/iu

/**
 * The take the phone keeps (voiceprint-service.ts, `mercurypitch.voiceprints.v1`),
 * made by the account, with its accuracy and steadiness in percent as a take
 * saves them. Its twin is a singer the constellation draws.
 */
function phoneVoiceprint() {
  return {
    id: 'probe-voiceprint-1',
    summary: {
      lowMidi: 45,
      highMidi: 69,
      semitones: 24,
      accuracy: 74,
      steadiness: 68,
    },
    twin: 'Adele',
    source: 'mirror',
    takenAt: daysAgo(9),
    madeBy: SINGER.id,
  }
}

function seedAccount({ singer, voiceprint }) {
  const part = (value) =>
    btoa(JSON.stringify(value))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/u, '')
  const issued = Math.floor(Date.now() / 1000) - 86_400
  try {
    localStorage.setItem(
      'mp:authToken',
      [
        part({ alg: 'none', typ: 'JWT' }),
        part({
          sub: singer.id,
          provider: singer.provider,
          iat: issued,
          exp: issued + 30 * 86_400,
        }),
        'probe',
      ].join('.'),
    )
    localStorage.setItem('mp:userId', singer.id)
    localStorage.setItem('pitchperfect_native_welcome_seen', 'true')
    localStorage.setItem(
      'mercurypitch.voiceprints.v1',
      JSON.stringify([voiceprint]),
    )
  } catch {
    /* storage blocked: Progress opens signed out, and the walk says so */
  }
}

/** An ISO time `days` before now, at a fixed hour so runs sort predictably. */
function daysAgo(days, hour = 18) {
  const at = new Date()
  at.setUTCDate(at.getUTCDate() - days)
  at.setUTCHours(hour, 0, 0, 0)
  return at.toISOString()
}

/** The account's record, as the worker would hand it back. */
function record() {
  const stamp = daysAgo(60)
  const row = (id) => ({ id, createdAt: stamp, updatedAt: stamp })
  const badges = SEED.badgeDefinitions.map((badge, index) => ({
    ...row(`probe-badge-${index + 1}`),
    ...badge,
  }))
  const achievements = SEED.achievementDefinitions.map((achievement, i) => ({
    ...row(`probe-achievement-${i + 1}`),
    ...achievement,
  }))
  const userBadges = badges.slice(0, 6).map((badge, index) => ({
    ...row(`probe-user-badge-${index + 1}`),
    userId: SINGER.id,
    badgeId: badge.id,
    earnedAt: daysAgo(30 - index * 4),
  }))
  const userAchievements = achievements.slice(0, 14).map((achievement, i) => ({
    ...row(`probe-user-achievement-${i + 1}`),
    userId: SINGER.id,
    achievementId: achievement.id,
    progress: i < 8 ? 100 : 40,
    unlocked: i < 8,
    unlockedAt: i < 8 ? daysAgo(40 - i * 4) : null,
  }))
  const sessionRecords = Array.from({ length: 12 }, (_, index) => {
    const endedAt = daysAgo(index * 5, 19)
    const score = 58 + ((index * 7) % 35)
    return {
      ...row(`probe-session-${index + 1}`),
      userId: SINGER.id,
      melodyName: 'C major scale',
      startedAt: daysAgo(index * 5, 18),
      endedAt,
      score,
      accuracy: score,
      notesHit: 8 + (index % 5),
      notesTotal: 14,
      streak: 3,
      source: 'practice',
      instrument: 'voice',
      durationMs: 95_000,
      results: [],
    }
  })
  // The account's copy of the phone's take, as the worker keeps it.
  const { madeBy: _device, ...take } = phoneVoiceprint()
  const voiceprints = [{ ...row(take.id), ...take, userId: SINGER.id }]
  return {
    grantContext: {
      badgeDefinitions: badges,
      userBadges,
      achievements,
      userAchievements,
      sessionRecords,
      challengeDefinitions: [],
      challengeProgress: [],
      userActivity: [],
      profile: null,
      voiceprintCount: voiceprints.length,
      followingCount: 0,
      sharesPosted: 0,
    },
    league: {
      eligible: true,
      weekStart: daysAgo(3, 0).slice(0, 10),
      league: {
        id: 'l3',
        rank: 3,
        name: 'Skyvox',
        trophyAsset: '/leagues/l3.webp',
        badgeAsset: '/leagues/l3-badge.webp',
        isMystery: false,
        promoteCount: 10,
        relegateCount: 10,
      },
      points: 140,
      rank: 4,
      cohortSize: 20,
      standings: STANDINGS.map((name, index) => ({
        userId: index === 3 ? SINGER.id : `probe-rival-${index + 1}`,
        displayName: name,
        points: 220 - index * 20,
        rank: index + 1,
      })),
    },
    // The seven rungs as 0005_leagues.sql seeds them: the Leaderboard's
    // ladder draws every one, veiling the rungs above the singer's.
    ladder: LADDER.map(([rank, name], index) => ({
      id: `l${rank}`,
      rank,
      name,
      trophyAsset: `/leagues/l${rank}.webp`,
      badgeAsset: rank === 7 ? null : `/leagues/l${rank}-badge.webp`,
      isMystery: rank === 7,
      promoteCount: index === 0 ? 15 : rank >= 6 ? 0 : 10,
      relegateCount: rank === 1 || rank === 7 ? 0 : 10,
    })),
    board: {
      total: STANDINGS.length,
      entries: STANDINGS.map((name, index) => ({
        userId: index === 3 ? SINGER.id : `probe-rival-${index + 1}`,
        displayName: name,
        avatarUrl: null,
        score: 9_000 - index * 700,
        rank: index + 1,
        streak: 6 - index,
        longestStreak: 12 - index,
        totalSessions: 80 - index * 9,
        bestScore: 96 - index * 3,
        accuracy: 88 - index * 4,
      })),
    },
    archive: [
      {
        id: 'probe-weekly-1',
        slug: 'probe-weekly-1',
        title: 'The long note',
        description: 'Hold it, then land it.',
        featType: 'sustain',
        voiceTypeSplit: null,
        difficulty: 'intermediate',
        targetItems: [],
        targetScore: 70,
        hearItUrl: null,
        startsAt: daysAgo(14, 0),
        endsAt: daysAgo(7, 0),
        rewardBadgeId: null,
        founderScore: null,
        founderTrace: null,
        status: 'closed',
        results: {
          version: 1,
          top3: STANDINGS.slice(0, 3).map((name, index) => ({
            rank: index + 1,
            displayName: name,
            best: 94 - index * 4,
          })),
          attemptedCount: 41,
          completedCount: 23,
          closedAt: daysAgo(7, 0),
        },
      },
    ],
    tables: { sessionRecords, voiceprints, userActivity: [], follows: [] },
  }
}

/** Invented rivals; the fourth row is the probe's own singer. */
const STANDINGS = [
  'Probe Rival One',
  'Probe Rival Two',
  'Probe Rival Three',
  'Probe Singer',
  'Probe Rival Five',
]

/** The ladder's rungs and names, as the leagues migration seeds them. */
const LADDER = [
  [1, 'Mercling'],
  [2, 'Sparkwing'],
  [3, 'Skyvox'],
  [4, 'Highnova'],
  [5, 'Starcrest'],
  [6, 'Mercapex'],
  [7, '???'],
]

function answer(route, status, body) {
  return route.fulfill({
    status,
    contentType: 'application/json',
    headers: {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    },
    body: body === null ? '' : JSON.stringify(body),
  })
}

/**
 * The reads Progress and the Leagues screen make, answered with the record
 * above. Every other request to the worker (writes included: the grant
 * flush, a settings push) is answered 503, a server that is there and not
 * well. Not left unanswered: one request with no answer makes the app leave
 * the whole API alone for a while (src/db/api-reachability.ts), and the
 * reads Progress makes after it are then never sent, so the page drew its
 * error or its record by which came first.
 */
async function standIn(context, refused) {
  const data = record()
  await context.route(WORKER, async (route, request) => {
    const path = new URL(request.url()).pathname
    const method = request.method()
    if (method === 'OPTIONS') return answer(route, 204, null)
    const fallback = () => {
      refused.add(`${method} ${path}`)
      return answer(route, 503, {})
    }
    if (method !== 'GET') return fallback()
    if (path === '/api/auth/me') {
      return answer(route, 200, {
        user: { id: SINGER.id, authProvider: SINGER.provider },
        profile: { displayName: 'Probe Singer' },
      })
    }
    if (path === '/api/me/grant-context') {
      return answer(route, 200, data.grantContext)
    }
    if (path === '/api/league/me') return answer(route, 200, data.league)
    if (path === '/api/leagues') return answer(route, 200, data.ladder)
    if (path === '/api/leaderboard') return answer(route, 200, data.board)
    if (path === '/api/weekly/active') {
      return answer(route, 200, { challenge: null })
    }
    if (path === '/api/weekly/archive') {
      return answer(route, 200, { archive: data.archive })
    }
    const table = /^\/api\/(\w+)(\/count)?$/u.exec(path)
    if (table !== null && table[1] in data.tables) {
      const rows = data.tables[table[1]]
      return answer(route, 200, table[2] ? { count: rows.length } : rows)
    }
    return fallback()
  })
}

/** In the page: every scroller, walked to its end on both axes. */
const scrollEverything = async () => {
  const pause = () => new Promise((done) => setTimeout(done, 120))
  const scrollers = [
    document.scrollingElement,
    ...document.querySelectorAll('*'),
  ].filter((el) => {
    if (el === null) return false
    const style = getComputedStyle(el)
    const y =
      el.scrollHeight > el.clientHeight + 1 &&
      /(auto|scroll)/u.test(style.overflowY)
    const x =
      el.scrollWidth > el.clientWidth + 1 &&
      /(auto|scroll)/u.test(style.overflowX)
    return el === document.scrollingElement || x || y
  })
  for (const el of scrollers) {
    for (
      let top = 0;
      top <= el.scrollHeight;
      top += el.clientHeight / 2 || 200
    ) {
      el.scrollTop = top
      await pause()
    }
    for (
      let left = 0;
      left <= el.scrollWidth;
      left += el.clientWidth / 2 || 200
    ) {
      el.scrollLeft = left
      await pause()
    }
  }
  return scrollers.length
}

/**
 * In the page: every picture Progress names, and what the bundle answers for
 * each. A lazy `<img>` that was never scrolled near made no request, so the
 * walk asks for it itself rather than trusting silence.
 */
const readPictures = async (scope) => {
  const root = document.querySelector(scope) ?? document.body
  const named = new Set()
  for (const img of root.querySelectorAll('img')) {
    if (img.currentSrc || img.src) named.add(img.currentSrc || img.src)
  }
  for (const el of [root, ...root.querySelectorAll('*')]) {
    const bg = getComputedStyle(el).backgroundImage
    for (const match of bg.matchAll(/url\("?([^")]+)"?\)/gu)) {
      if (!match[1].startsWith('data:')) named.add(match[1])
    }
  }
  const broken = [...root.querySelectorAll('img')]
    .filter((img) => img.complete && img.naturalWidth === 0)
    .map((img) => img.currentSrc || img.src)
  const answers = []
  for (const url of named) {
    try {
      const res = await fetch(url, { cache: 'no-store' })
      const type = res.headers.get('content-type') ?? ''
      answers.push({
        url,
        status: res.status,
        type,
        ok: res.ok && type.startsWith('image/'),
      })
    } catch (error) {
      answers.push({
        url,
        status: 0,
        type: '',
        ok: false,
        error: String(error),
      })
    }
  }
  return { answers, broken }
}

/**
 * A phone signed in to the invented account, booted to the alley, with every
 * picture request that fails (or answers with something other than an
 * image) collected into `requests`.
 */
async function openWithRecord(browser, args, frame, kit, problems, requests) {
  const { isolate, seed, bootTimeoutMs, stepTimeoutMs } = kit
  const context = await isolate(
    await browser.newContext({
      viewport: { width: frame.width, height: frame.height },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      colorScheme: args.theme,
      permissions: ['microphone'],
    }),
  )
  const refused = new Set()
  await standIn(context, refused)
  const page = await context.newPage()
  page.on('pageerror', (error) => {
    problems.push(`page error: ${error.message}`)
  })
  const isPicture = (request) =>
    request.resourceType() === 'image' || PICTURE.test(request.url())
  page.on('requestfailed', (request) => {
    if (!isPicture(request)) return
    requests.push({
      url: request.url(),
      why: request.failure()?.errorText ?? 'failed',
    })
  })
  page.on('response', (response) => {
    const request = response.request()
    if (!isPicture(request)) return
    const type = response.headers()['content-type'] ?? ''
    if (response.status() >= 400 || !type.startsWith('image/')) {
      requests.push({
        url: request.url(),
        why: `${response.status()} ${type || 'no content-type'}`,
      })
    }
  })
  await page.addInitScript(seed, args.theme)
  await page.addInitScript(seedAccount, {
    singer: SINGER,
    voiceprint: phoneVoiceprint(),
  })
  await page.addInitScript(watchNotices)
  await page.goto(args.baseUrl, { waitUntil: 'domcontentloaded' })
  await page
    .locator('#root.loaded')
    .waitFor({ state: 'attached', timeout: bootTimeoutMs })
  await page
    .locator('[data-testid="rooms-alley"]')
    .waitFor({ state: 'visible', timeout: stepTimeoutMs })
  return { context, page, refused }
}

/** Progress, the phone's own page (src/shell/progress, NATIVE_PROGRESS). */
const PROGRESS = '[data-testid="shell-progress"]'

/**
 * What the app puts across the top of every screen once it has signed the
 * account out (auth-service.ts `handleCloudSessionRejected`). A walk under
 * it measures a signed-out page with a banner over it, so it fails.
 */
const SIGNED_OUT = /session has expired/iu

/**
 * In the page, from the first script on: every notice the shell shows.
 * The banner leaves after a few seconds, so reading the screen at one
 * moment could miss it.
 */
function watchNotices() {
  window.__mpProbeNotices = []
  const read = () => {
    for (const notice of document.querySelectorAll(
      '[data-testid="notice-line"], [data-testid="notice-pill"]',
    )) {
      const line = (notice.textContent ?? '').trim().replace(/\s+/gu, ' ')
      if (line !== '' && !window.__mpProbeNotices.includes(line)) {
        window.__mpProbeNotices.push(line)
      }
    }
  }
  new MutationObserver(read).observe(document, {
    childList: true,
    subtree: true,
    characterData: true,
  })
}

/**
 * The account is still on the phone: its token kept, and no line saying the
 * session ended shown at any point since the page opened.
 */
async function expectSignedIn(page, label, problems) {
  const state = await page.evaluate(() => ({
    token: localStorage.getItem('mp:authToken') !== null,
    said: [...(window.__mpProbeNotices ?? []), document.body.innerText],
  }))
  const line = state.said.find((text) => SIGNED_OUT.test(text))
  if (!state.token || line !== undefined) {
    problems.push(
      `${label}: the account was signed out${state.token ? '' : ' (its token is gone)'}${line === undefined ? '' : `: "${line.match(/[^\n]*session has expired[^\n]*/iu)?.[0] ?? line}"`}`,
    )
  }
}

async function openProgress(page, kit) {
  await page.locator('[data-rail-item="progress"]').click()
  await page
    .locator(PROGRESS)
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
  // The earned milestones are drawn once the record has been read.
  try {
    await page
      .locator(`${PROGRESS} [data-milestone]`)
      .first()
      .waitFor({ state: 'attached', timeout: kit.stepTimeoutMs })
  } catch {
    const seen = await page.evaluate(
      (scope) => ({
        state: document.querySelector(scope)?.getAttribute('data-state'),
        token: localStorage.getItem('mp:authToken') !== null,
        notices: window.__mpProbeNotices ?? [],
      }),
      PROGRESS,
    )
    throw new Error(
      `Progress drew no milestone in ${kit.stepTimeoutMs} ms: the page is '${seen.state}', the token ${seen.token ? 'kept' : 'gone'}, notices: ${seen.notices.length === 0 ? 'none' : seen.notices.map((line) => `"${line}"`).join(', ')}`,
    )
  }
  await page.waitForTimeout(800)
}

/**
 * Nothing lies over what `scope` draws and nothing runs off the side of the
 * screen, where it opens and again scrolled to its end: the rules the
 * sideways walk holds every surface to (probe-landscape.mjs `audit`), on the
 * surfaces only a record opens. Pushes a problem for each; returns the line
 * that describes what was measured.
 */
async function measureCover(page, scope, label, problems) {
  const rules = ['covered', 'off-screen']
  const rest = await page.evaluate(audit, { scope, exempt: EXEMPT, rules })
  problems.push(...rest.problems.map((line) => `${label}: ${line}`))
  let inks = rest.inks
  if ((await page.evaluate(toEnd, null)) > 0) {
    await page.waitForTimeout(300)
    const end = await page.evaluate(audit, { scope, exempt: EXEMPT, rules })
    problems.push(
      ...end.problems.map((line) => `${label}, at its end: ${line}`),
    )
    inks += end.inks
  }
  return `${label}: ${inks} runs of ink, none under anything, none off the screen, where it opens and at its end`
}

/**
 * Every picture under `scope`, asked of the bundle. Pushes a problem for each
 * one that is not served as an image or is drawn broken, and returns the
 * line that describes what was checked.
 */
async function checkPictures(page, scope, label, args, problems) {
  const scrollers = await page.evaluate(scrollEverything)
  await page.waitForTimeout(800)
  const pictures = await page.evaluate(readPictures, scope)
  const missing = pictures.answers.filter((answer) => !answer.ok)
  for (const answer of missing) {
    problems.push(
      `${label}: not in the bundle: ${new URL(answer.url).pathname} (${answer.status} ${answer.type || answer.error || ''})`.trim(),
    )
  }
  for (const url of pictures.broken) {
    problems.push(
      `${label}: drawn broken: ${new URL(url, args.baseUrl).pathname}`,
    )
  }
  const folders = new Map()
  for (const answer of pictures.answers) {
    const folder = new URL(answer.url).pathname.replace(/\/[^/]*$/u, '/')
    folders.set(folder, (folders.get(folder) ?? 0) + 1)
  }
  const where = [...folders].map(([folder, n]) => `${folder} ${n}`).join(', ')
  return `${label}: ${pictures.answers.length} pictures named after ${scrollers} scrollers walked (${where || 'none'}), ${pictures.answers.length - missing.length} served as images`
}

/** One problem per failed picture request, or a step saying there were none. */
function settleRequests(requests, label, steps, problems) {
  const failed = new Map()
  for (const request of requests) {
    failed.set(new URL(request.url).pathname, request.why)
  }
  for (const [path, why] of failed) {
    problems.push(`${label}: picture request failed: ${path} (${why})`)
  }
  if (failed.size === 0) steps.push(`${label}: no picture request failed`)
}

/** What the stand-in had no answer for, and refused. */
function offline(label, refused) {
  return `${label}: ${refused.size} worker request(s) answered 503${refused.size === 0 ? '' : ` (${[...refused].sort().join(', ')})`}`
}

function finish(where, name, steps, problems) {
  if (problems.length > 0) {
    throw new Error(
      `[${where}] ${name}: ${problems.length} problem(s)\n  ${[...new Set(problems)].join('\n  ')}`,
    )
  }
  return steps.map((line) => `[${where}] ${line}`)
}

/**
 * The page's sheets, each opened from where a singer opens it: What counts
 * from the header, a week from the rhythm card's bars, the cabinet from the
 * milestones card. The cabinet draws every badge's and achievement's art.
 */
const SHEETS = [
  {
    name: 'what-counts',
    open: '[data-testid="progress-what-counts"]',
    sheet: '[data-testid="progress-what-counts-sheet"]',
  },
  {
    name: 'week',
    open: `${PROGRESS} .mp-prog-week:not([data-empty])`,
    sheet: '[data-testid="progress-week-sheet"]',
  },
  {
    name: 'cabinet',
    open: '[data-testid="progress-cabinet"]',
    sheet: '[data-testid="progress-cabinet-sheet"]',
  },
]

/**
 * Progress with a record on it, scrolled through, each of its sheets opened,
 * shared from, and its voice followed to the Voice Constellation, the matched
 * singer's card and the portrait's details. Throws with every picture that
 * did not arrive; returns the lines that passed.
 */
export async function walkProgress(browser, args, frame, kit) {
  const where = `${frame.width}x${frame.height}`
  const ctx = { frame, theme: args.theme, shots: args.shots }
  const steps = []
  const problems = []
  const requests = []

  const { context, page, refused } = await openWithRecord(
    browser,
    args,
    frame,
    kit,
    problems,
    requests,
  )
  try {
    await openProgress(page, kit)
    await kit.shoot(page, ctx, 'progress-top')

    const counts = await page.evaluate((scope) => {
      const root = document.querySelector(scope)
      return {
        state: root.getAttribute('data-state'),
        milestones: root.querySelectorAll('[data-milestone]').length,
        images: root.querySelectorAll('img').length,
      }
    }, PROGRESS)
    if (counts.state !== 'ready') {
      problems.push(`progress: the page is '${counts.state}', not 'ready'`)
    }
    steps.push(
      `progress: opened with a record, ${counts.milestones} milestones and ${counts.images} pictures drawn`,
    )
    steps.push(await measureCover(page, PROGRESS, 'progress', problems))

    steps.push(await checkPictures(page, PROGRESS, 'progress', args, problems))
    for (const [name, selector] of [
      ['progress-milestones', '[data-testid="progress-milestones"]'],
      ['progress-voice', '[data-testid="progress-voice"]'],
      ['progress-league', '[data-testid="progress-league"]'],
    ]) {
      const target = page.locator(selector).first()
      if ((await target.count()) === 0) {
        problems.push(`${name}: nothing matched ${selector}`)
        continue
      }
      await target.scrollIntoViewIfNeeded()
      await page.waitForTimeout(500)
      await kit.shoot(page, ctx, name)
    }

    for (const sheet of SHEETS) {
      const open = page.locator(sheet.open).last()
      if ((await open.count()) === 0) {
        problems.push(`${sheet.name}: nothing matched ${sheet.open}`)
        continue
      }
      await open.scrollIntoViewIfNeeded()
      await open.click()
      const drawn = page.locator(sheet.sheet)
      await drawn.waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
      await page.waitForTimeout(700)
      await kit.shoot(page, ctx, `progress-sheet-${sheet.name}`)
      steps.push(
        await measureCover(
          page,
          sheet.sheet,
          `progress ${sheet.name} sheet`,
          problems,
        ),
      )
      steps.push(
        await checkPictures(
          page,
          sheet.sheet,
          `progress ${sheet.name} sheet`,
          args,
          problems,
        ),
      )
      await drawn.locator('[data-testid="progress-sheet-close"]').click()
      await drawn.waitFor({ state: 'hidden', timeout: kit.stepTimeoutMs })
    }

    // The share studio draws the Pressing plate into a canvas with `new
    // Image()`, outside the page tree: only its request can say it failed.
    const share = page.locator('[data-testid="progress-share"]')
    if ((await share.count()) === 0) {
      problems.push('share: no Share button on the page')
    } else {
      await share.click()
      const studio = page.locator('[data-testid="progress-share-studio"]')
      await studio.waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
      await page.waitForTimeout(1200)
      await kit.shoot(page, ctx, 'progress-share')
      steps.push(
        await measureCover(
          page,
          '[data-testid="progress-share-studio"]',
          'progress share studio',
          problems,
        ),
      )
      steps.push('progress: the share studio opened')
      await studio.getByRole('button', { name: 'Close share studio' }).click()
      await studio.waitFor({ state: 'hidden', timeout: kit.stepTimeoutMs })
    }

    // The voice card's row, to the phone's own Voice Constellation.
    const row = page.locator('[data-action="voice-constellation"]')
    if ((await row.count()) === 0) {
      problems.push('voice: no Voice Constellation row on the voice card')
    } else {
      await row.scrollIntoViewIfNeeded()
      await row.click()
      const map = page.locator('[data-testid="native-constellation"]')
      await map.waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
      const matched = map.locator('[data-legend-state="current"] button')
      await matched.waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
      await page.waitForTimeout(800)
      await kit.shoot(page, ctx, 'constellation')
      steps.push(
        await measureCover(
          page,
          '[data-testid="native-constellation"]',
          'constellation',
          problems,
        ),
      )
      steps.push(
        await checkPictures(
          page,
          '[data-testid="native-constellation"]',
          'constellation',
          args,
          problems,
        ),
      )
      await matched.scrollIntoViewIfNeeded()
      await page.waitForTimeout(500)
      await kit.shoot(page, ctx, 'constellation-match')
      await matched.click()
      const details = page.locator(
        '[role="dialog"][aria-labelledby="voice-legend-detail-name"]',
      )
      await details.waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
      await page.waitForTimeout(1000)
      await kit.shoot(page, ctx, 'constellation-details')
      steps.push(
        await measureCover(
          page,
          '[role="dialog"][aria-labelledby="voice-legend-detail-name"]',
          'constellation details',
          problems,
        ),
      )
      await kit.shoot(page, ctx, 'constellation-details-end')
      steps.push(
        await checkPictures(
          page,
          '[role="dialog"][aria-labelledby="voice-legend-detail-name"]',
          `constellation details (${(await details.locator('#voice-legend-detail-name').textContent())?.trim()})`,
          args,
          problems,
        ),
      )
      await details
        .getByRole('button', { name: 'Close portrait details' })
        .click()
      await details.waitFor({ state: 'hidden', timeout: kit.stepTimeoutMs })
    }

    await expectSignedIn(page, 'progress', problems)
    settleRequests(requests, 'progress', steps, problems)
    steps.push(offline('progress', refused))
  } catch (error) {
    // A step that never came: said with its frame, and photographed.
    problems.push(error.message.split('\n')[0])
    await kit.shoot(page, ctx, 'progress-failed').catch(() => {})
  } finally {
    await context.close()
  }
  return finish(where, 'progress', steps, problems)
}

/** The phone's Leagues screen (src/shell/leagues, NATIVE_LEAGUES). */
const LEAGUES = '[data-testid="shell-leagues"]'

/** The Leagues screen loaded: the singer's rung, the standings, the ladder. */
async function readLeagues(page, kit, how, problems) {
  await page
    .locator(`${LEAGUES} [data-testid="league-hero"]`)
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
  await page
    .locator(`${LEAGUES} [data-league-rung]`)
    .first()
    .waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
  await page.waitForTimeout(800)
  const drawn = await page.evaluate((scope) => {
    const root = document.querySelector(scope)
    return {
      rows: root.querySelectorAll('[data-league-row]').length,
      you: root
        .querySelector('[data-league-row][data-you="on"]')
        ?.getAttribute('data-league-row'),
      rungs: root.querySelectorAll('[data-league-rung]').length,
      name: root.querySelector('.mp-league-hero__name')?.textContent?.trim(),
    }
  }, LEAGUES)
  if (drawn.rows !== STANDINGS.length || drawn.you !== '4') {
    problems.push(
      `leagues (${how}): ${drawn.rows} standings with the singer at ${drawn.you ?? 'no place'}, not ${STANDINGS.length} with the singer 4th`,
    )
  }
  if (drawn.rungs !== LADDER.length) {
    problems.push(
      `leagues (${how}): ${drawn.rungs} rungs on the ladder, not ${LADDER.length}`,
    )
  }
  return `leagues: opened ${how}, ${drawn.name}, ${drawn.rows} standings with the singer 4th, ${drawn.rungs} rungs`
}

/**
 * The Leagues screen, reached both ways the phone offers: Progress's league
 * card, and the More sheet's Leagues row. Every picture it names (the
 * singer's trophy, the ladder's, the rungs above the singer's veiled) is
 * asked of the bundle.
 */
export async function walkLeagues(browser, args, frame, kit) {
  const where = `${frame.width}x${frame.height}`
  const ctx = { frame, theme: args.theme, shots: args.shots }
  const steps = []
  const problems = []
  const requests = []

  const { context, page, refused } = await openWithRecord(
    browser,
    args,
    frame,
    kit,
    problems,
    requests,
  )
  try {
    await openProgress(page, kit)
    const card = page.locator('[data-testid="progress-league"]')
    await card.scrollIntoViewIfNeeded()
    await card.click()
    steps.push(await readLeagues(page, kit, 'from the league card', problems))
    await kit.shoot(page, ctx, 'leagues')
    steps.push(await measureCover(page, LEAGUES, 'leagues', problems))
    steps.push(await checkPictures(page, LEAGUES, 'leagues', args, problems))
    await kit.shoot(page, ctx, 'leagues-ladder')

    await page.locator('[data-testid="shell-pushed-back"]').click()
    await page
      .locator(LEAGUES)
      .waitFor({ state: 'hidden', timeout: kit.stepTimeoutMs })
    await page.locator('[data-rail-item="more"]').click()
    const row = page.locator('[data-more-item="leagues"]')
    await row.waitFor({ state: 'visible', timeout: kit.stepTimeoutMs })
    await page.waitForTimeout(300)
    await kit.shoot(page, ctx, 'more-leagues-row')
    await row.click()
    steps.push(await readLeagues(page, kit, 'from the More sheet', problems))

    await expectSignedIn(page, 'leagues', problems)
    settleRequests(requests, 'leagues', steps, problems)
    steps.push(offline('leagues', refused))
  } catch (error) {
    // A step that never came: said with its frame, and photographed.
    problems.push(error.message.split('\n')[0])
    await kit.shoot(page, ctx, 'leagues-failed').catch(() => {})
  } finally {
    await context.close()
  }
  return finish(where, 'leagues', steps, problems)
}
